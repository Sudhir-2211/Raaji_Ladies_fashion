const production = process.env.NODE_ENV === 'production';
const analyticsEnabled = production && process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production'
  && /^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '');
const analyticsPages = ['/', '/gallery', '/services', '/price-guide', '/faq', '/about'];

let imageHost;
try {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
  if (url.protocol === 'https:') {
    imageHost = { protocol: 'https', hostname: url.hostname, port: url.port, pathname: '/storage/v1/object/public/website-images/**', search: '' };
  }
} catch {
  // A site without Supabase settings can render its local image assets.
}

const analyticsEndpoints = ' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com';
const contentSecurityPolicy = (allowAnalytics = false) => [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline'" + (production ? '' : " 'unsafe-eval'") +
    (allowAnalytics ? ' https://www.googletagmanager.com' : ''),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:" + (allowAnalytics ? analyticsEndpoints : ''),
  "font-src 'self'",
  "connect-src 'self'" + (production ? '' : ' ws:') + (allowAnalytics ? analyticsEndpoints : ''),
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/webp'],
    dangerouslyAllowSVG: false,
    remotePatterns: imageHost ? [imageHost] : [],
  },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy() },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(process.env.VERCEL_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : []),
          ...(process.env.VERCEL_ENV === 'preview' ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
        ],
      },
      ...(analyticsEnabled ? analyticsPages.map((source) => ({
        source,
        has: [{ type: 'host', value: 'www\\.raajifashion\\.studio' }],
        headers: [{ key: 'Content-Security-Policy', value: contentSecurityPolicy(true) }],
      })) : []),
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'private, no-store' },
        ],
      },
    ];
  },
};

export default nextConfig;
