import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from './server';

export const requireAdmin = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect('/admin/login?unavailable=1');
  }

  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data, error } = await client.rpc('is_website_admin');
  if (error || data !== true) redirect('/admin/login?denied=1');
  return client;
});
