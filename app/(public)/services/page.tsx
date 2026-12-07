import { ServicesHero } from '@/components/services/ServicesHero';
import { FabricMeterageGuide } from '@/components/services/FabricMeterageGuide';
import { ServicesCatalogue } from '@/components/services/ServicesCatalogue';
import { ServiceJourneyStrip } from '@/components/services/ServiceJourneyStrip';
import { EstimateCallout } from '@/components/layout/EstimateCallout';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { contentDefaults, mergeContent } from '@/data/editorial';
import { getContent } from '@/utils/supabase/public-content';
import { getServices } from '@/lib/public-catalogue';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/services');

export default async function ServicesPage() {
  const [content, services] = await Promise.all([getContent(), getServices()]);
  const editorial = mergeContent(contentDefaults.editorial, content.get('editorial'));
  return (
    <>
      <Breadcrumbs path="/services" />
      <ServicesHero title={editorial.servicesTitle} introduction={editorial.servicesIntroduction}
        jumpLinks={services.map(({ id, title, analyticsId }) => ({ label: title, href: '#' + id, serviceCategoryId: analyticsId ?? id }))} />
      <FabricMeterageGuide guidance={editorial.fabricGuidance} />
      <ServicesCatalogue services={services} />
      <ServiceJourneyStrip stages={mergeContent(contentDefaults.home, content.get('home')).dressMakingStages} />
      <EstimateCallout page="services" />
    </>
  );
}
