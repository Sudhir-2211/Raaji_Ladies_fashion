import type { MetadataRoute } from 'next';
import { publicPages, siteOrigin } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  if (!origin || process.env.VERCEL_ENV === 'preview') return [];
  return Object.keys(publicPages).map((path) => ({ url: origin + path }));
}
