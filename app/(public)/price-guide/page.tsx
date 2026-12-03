import { PricingHero } from '@/components/pricing/PricingHero';
import { PricingDisclaimerBanner } from '@/components/pricing/PricingDisclaimerBanner';
import { PricingCatalogue } from '@/components/pricing/PricingCatalogue';
import { PricingFactors } from '@/components/pricing/PricingFactors';
import { PricingPreparationChecklist } from '@/components/pricing/PricingPreparationChecklist';
import { PricingInquiryCallout } from '@/components/pricing/PricingInquiryCallout';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { contentDefaults, mergeContent } from '@/data/editorial';
import { getPricingCards } from '@/lib/public-catalogue';
import { getContent } from '@/utils/supabase/public-content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/price-guide');

export default async function PriceGuidePage() {
  const [content, cards] = await Promise.all([getContent(), getPricingCards()]);
  const editorial = mergeContent(contentDefaults.editorial, content.get('editorial'));
  return (
    <>
      <Breadcrumbs path="/price-guide" />
      <PricingHero title={editorial.pricingTitle} introduction={editorial.pricingIntroduction} jumpLinks={cards.map(({ id, title }) => ({ label: title, href: '#' + id }))} />
      <PricingDisclaimerBanner />
      <PricingCatalogue items={cards} />
      <PricingFactors factors={editorial.pricingFactors} />
      <PricingPreparationChecklist steps={editorial.pricingPreparation} />
      <PricingInquiryCallout />
    </>
  );
}
