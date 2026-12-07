import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin$', '/admin/', '/api$', '/api/'] },
    sitemap: origin && process.env.VERCEL_ENV !== 'preview' ? origin + '/sitemap.xml' : undefined,
  };
}
