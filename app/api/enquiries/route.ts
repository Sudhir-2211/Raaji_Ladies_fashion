import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { createClient } from '@supabase/supabase-js';
import { validateEnquiry } from '@/lib/enquiries';

export const runtime = 'nodejs';

function reply(message: string, status: number) {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return reply('Please submit from our website.', 403);
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return reply('Please use the enquiry form.', 415);
  }

  const reader = request.body?.getReader();
  if (!reader) return reply('Please complete each enquiry field.', 400);
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  let input: unknown;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel().catch(() => undefined);
        return reply('Your enquiry is too long.', 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    input = JSON.parse(body + decoder.decode());
  } catch {
    return reply('Please check the enquiry form.', 400);
  }

  if (input && typeof input === 'object' && 'website' in input && input.website) {
    return reply('Please check the enquiry form.', 400);
  }

  const enquiry = validateEnquiry(input);
  if (!enquiry) return reply('Enter your name, a valid Indian mobile number, an enquiry of at least 10 characters and your preferred branch.', 400);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const rateSecret = process.env.ENQUIRY_RATE_LIMIT_SECRET;
  const unavailable = () => reply('The enquiry form is temporarily unavailable. Please call or WhatsApp your branch.', 503);
  if (!url || !secret || !rateSecret) return unavailable();

  try {
    const client = createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(6000) }) },
    });
    const ip = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')?.trim() : undefined;
    const fingerprint = ip && isIP(ip) ? 'ip:' + createHmac('sha256', rateSecret).update(ip).digest('hex') : null;
    const mobileFingerprint = 'mobile:' + createHmac('sha256', rateSecret).update(enquiry.mobile).digest('hex');
    const { error } = await client.rpc('submit_website_enquiry', {
      p_name: enquiry.name,
      p_mobile: enquiry.mobile,
      p_description: enquiry.description,
      p_branch_id: enquiry.branchId,
      p_mobile_fingerprint: mobileFingerprint,
      p_ip_fingerprint: fingerprint,
    });
    if (error?.code === 'P0001') return reply('Too many enquiries. Please try again in an hour or contact your branch.', 429);
    if (error?.code === '22023') return reply('Please choose a currently available branch.', 400);
    if (error) return unavailable();
    return reply('Your enquiry has been received.', 201);
  } catch {
    return unavailable();
  }
}
