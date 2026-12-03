import 'server-only';
import { cache } from 'react';
import { publicDatabase } from '@/utils/supabase/public-content';
import { serviceCategories, type ServiceCategory } from '@/data/servicesData';
import { pricingCategories, type PricingCategoryItem } from '@/data/pricingData';

export const getPrices = cache(async () => {
  const result = await publicDatabase()?.from('prices')
    .select('id,name,description,price_text,specifications,recommendations,service_id,categories(slug)')
    .eq('is_active', true).order('display_order').order('id');
  return result?.data ?? null;
});

export const getPricingCards = cache(async (): Promise<PricingCategoryItem[]> => {
  const prices = await getPrices();
  if (!prices) return pricingCategories;
  return prices.map((price, index) => {
    const category = Array.isArray(price.categories) ? price.categories[0] : price.categories;
    const aliases: Record<string, string> = { blouses: 'designer-blouses', 'lehengas-festive': 'bridal' };
    const slug = category?.slug;
    const gallerySlug = slug ? aliases[slug] ?? slug : '';
    return {
      id: price.id, categoryNum: 'CATEGORY ' + String(index + 1).padStart(2, '0'),
      title: price.name, description: price.description ?? '', subtitle: '',
      designConsiderations: price.specifications ?? [], fabricSuitability: (price.recommendations ?? []).join(' '),
      pricingStatus: price.price_text,
      galleryDeepLink: gallerySlug ? '/gallery?category=' + encodeURIComponent(gallerySlug) : '/gallery',
      galleryButtonText: 'Browse Gallery',
    };
  });
});

export const getServices = cache(async (): Promise<ServiceCategory[]> => {
  const [result, prices] = await Promise.all([
    publicDatabase()?.from('services').select('id,slug,name,subtitle,description,key_aspects,gallery_link,image_url')
      .eq('is_active', true).order('display_order').order('id'),
    getPrices(),
  ]);
  return result?.data?.map((service, index) => {
    return {
      id: service.slug && !result.data.some((other) => other.id !== service.id && other.slug === service.slug) ? service.slug : service.id,
      categoryNum: 'CATEGORY ' + String(index + 1).padStart(2, '0'),
      title: service.name, subtitle: service.subtitle ?? '', description: service.description ?? '',
      keyAspects: service.key_aspects ?? [], imageUrl: service.image_url ?? undefined,
      galleryLink: /^\/gallery(?:\?category=[a-z0-9-]+)?$/.test(service.gallery_link ?? '') ? service.gallery_link : '/gallery',
      galleryLinkText: 'View Designs',
      priceText: prices?.find((price) => price.service_id === service.id)?.price_text,
    };
  }) ?? serviceCategories;
});
