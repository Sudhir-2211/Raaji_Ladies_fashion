import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getContent, getPublicBranches } from '@/utils/supabase/public-content';
import { contentDefaults, mergeContent } from '@/data/editorial';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [branches, content] = await Promise.all([getPublicBranches(), getContent()]);
  const business = mergeContent(contentDefaults.site_config, content.get('site_config'));
  const editorial = mergeContent(contentDefaults.editorial, content.get('editorial'));
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '';
  const analyticsEnabled = process.env.NODE_ENV === 'production' && process.env.VERCEL === '1'
    && process.env.VERCEL_ENV === 'production' && /^G-[A-Z0-9]+$/.test(measurementId);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:m-2 focus:rounded focus:bg-white focus:p-3">
        Skip to main content
      </a>
      <Header branches={branches} announcement={business.announcement_active ? business.announcement : ''} />
      <main id="main" className="flex-1">{children}</main>
      <Footer branches={branches} description={editorial.footerDescription} name={business.name} credit={business.developerCredit}
        analyticsId={analyticsEnabled ? measurementId : undefined} />
    </>
  );
}
