import { AboutHero } from '@/components/about/AboutHero';
import { AboutHighlights } from '@/components/about/AboutHighlights';
import { AboutStory } from '@/components/about/AboutStory';
import { AboutPeople } from '@/components/about/AboutPeople';
import { AboutVisit } from '@/components/about/AboutVisit';
import { AboutCTA } from '@/components/about/AboutCTA';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { StructuredData } from '@/components/layout/StructuredData';
import { contentDefaults, mergeContent } from '@/data/editorial';
import { getContent, getPublicBranches } from '@/utils/supabase/public-content';
import { callLink } from '@/lib/branch-links';
import { brand, pageMetadata, siteOrigin } from '@/lib/seo';

export const metadata = pageMetadata('/about');

export default async function AboutPage() {
  const [content, branches] = await Promise.all([getContent(), getPublicBranches()]);
  const about = mergeContent(contentDefaults.about, content.get('about'));
  const proprietors = about.proprietors.map((person) => ({
    ...person,
    photoUrl: person.photoUrl || contentDefaults.about.proprietors.find(({ initials }) => initials === person.initials)?.photoUrl,
  }));
  const business = mergeContent(contentDefaults.site_config, content.get('site_config'));
  const origin = siteOrigin();
  const highlights = [
    { num: '01', metric: 'SINCE ' + business.since, label: 'Established in Korattur, Chennai' },
    { num: '02', metric: business.customerCount, label: 'Happy Customers' },
    ...about.highlights,
  ];

  return (
    <>
      <Breadcrumbs path="/about" />
      {origin && branches.length > 0 && <StructuredData data={{
        '@context': 'https://schema.org',
        '@graph': branches.map((branch) => {
          const url = origin + '/about#branch-' + branch.id;
          const address = branch.address?.trim();
          return {
            '@type': 'LocalBusiness', '@id': url, url,
            name: brand,
            alternateName: brand + ' — ' + branch.name,
            parentOrganization: { '@id': origin + '/#organization' },
            telephone: callLink(branch.phone)?.slice(4),
            ...(branch.google_maps_url && { hasMap: branch.google_maps_url }),
            ...(address && { address: {
              '@type': 'PostalAddress', addressLocality: 'Chennai', addressRegion: 'Tamil Nadu', addressCountry: 'IN',
              streetAddress: address,
            } }),
            areaServed: { '@type': 'Place', name: 'Korattur, Chennai' },
          };
        }),
      }} />}
      <AboutHero about={about} year={business.since} hasBranches={branches.length > 0} />
      <AboutHighlights highlights={highlights} />
      <AboutStory about={about} year={business.since} />
      <AboutVisit branches={branches} />
      <AboutPeople proprietors={proprietors} developerCredit={about.developer} heading={about.teamHeading} />
      <AboutCTA about={about} />
    </>
  );
}
