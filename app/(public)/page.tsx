import { HeroSection } from '@/components/home/HeroSection';
import { WhyChooseSection } from '@/components/home/WhyChooseSection';
import { DressMakingJourney } from '@/components/home/DressMakingJourney';
import { FourCategoriesSection } from '@/components/home/FourCategoriesSection';
import { StructuredData } from '@/components/layout/StructuredData';
import { tailoringCategories } from '@/data/homeData';
import { contentDefaults, mergeContent } from '@/data/editorial';
import { tailoringImageAlt } from '@/data/tailoringImages';
import { brand, pageMetadata, siteOrigin } from '@/lib/seo';
import { getContent, publicDatabase } from '@/utils/supabase/public-content';

export const metadata = pageMetadata('/');

export default async function Home() {
  const [content, categoryResult] = await Promise.all([
    getContent(),
    publicDatabase()?.from('categories').select('id,slug,name,description,image_url')
      .eq('is_active', true).eq('show_on_home', true).order('home_position').order('id').limit(4),
  ]);
  const home = mergeContent(contentDefaults.home, content.get('home'));
  const business = mergeContent(contentDefaults.site_config, content.get('site_config'));
  const origin = siteOrigin();
  const categories = categoryResult?.data?.map((row, index) => ({
    id: row.slug,
    analyticsId: row.id,
    categoryNum: 'CATEGORY 0' + (index + 1),
    title: row.name,
    label: row.name,
    description: row.description ?? '',
    linkText: 'Explore Collection',
    href: '/gallery?category=' + encodeURIComponent(row.slug),
    imageUrl: row.image_url ?? undefined,
    imagePlaceholderAlt: tailoringImageAlt(row.image_url) ?? row.name,
  })) ?? tailoringCategories;

  return (
    <>
      {origin && <StructuredData data={{
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: brand, publisher: { '@id': origin + '/#organization' } },
          { '@type': 'Organization', '@id': origin + '/#organization', url: origin + '/', name: brand, logo: origin + '/images/logo/raaji-emblem.webp' },
        ],
      }} />}
      <HeroSection home={home} business={business} />
      <WhyChooseSection home={home} />
      <DressMakingJourney home={home} />
      <FourCategoriesSection categoriesToUse={categories} heading={home.categoriesHeading} description={home.categoriesDescription} />
    </>
  );
}
