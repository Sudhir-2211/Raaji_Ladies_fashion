import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { indianMobile, mapsLink } from '@/lib/branch-links';
import { fallbackBranches } from '@/data/branches';

export const publicContentTag = 'public-content';

export function publicDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  try {
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: (input, init) => fetch(input, {
          ...init,
          signal: AbortSignal.timeout(2500),
          next: { revalidate: 60, tags: [publicContentTag] },
        }),
      },
    });
  } catch {
    return null;
  }
}

export const getPublicBranches = cache(async () => {
  const result = await publicDatabase()?.from('branches')
    .select('id,name,phone,whatsapp,google_maps_url,address')
    .eq('is_active', true).order('display_order').order('id');
  return (result?.data ?? fallbackBranches)
    .filter((branch) => !/anna nagar/i.test(branch.name) && indianMobile(branch.phone))
    .map((branch) => ({ ...branch, google_maps_url: mapsLink(branch.google_maps_url) ?? null }));
});

export const getContent = cache(async () => {
  const result = await publicDatabase()?.from('site_content')
    .select('id,content').in('id', ['site_config', 'home', 'about', 'editorial']);
  return new Map(result?.data?.map(({ id, content }) => [id, content]));
});
