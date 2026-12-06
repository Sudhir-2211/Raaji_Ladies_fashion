import 'server-only';
import { cache } from 'react';
import { publicDatabase } from '@/utils/supabase/public-content';
import { serviceCategories, type ServiceCategory } from '@/data/servicesData';

export const getPrices = cache(async () => {
  const result = await publicDatabase()?.from('prices')
    .select('id,name,price_text,service_id')
    .eq('is_active', true).order('display_order').order('id');
  return result?.data ?? null;
});

export const getPriceGuide = cache(async () => {
  const prices = await getPrices();
  if (prices !== null) {
    return prices.map(({ id, name, price_text }) => ({ id, title: name, amount: price_text }));
  }
  return [
    ...serviceCategories.map(({ id, title, priceText }) => ({ id, title, amount: priceText ?? 'Ask for an estimate' })),
    { id: 'shirt-example', title: 'Shirt stitching (example)', amount: '₹350–₹8,000' },
  ];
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
      analyticsId: service.id,
      categoryNum: 'CATEGORY ' + String(index + 1).padStart(2, '0'),
      title: service.name, subtitle: service.subtitle ?? '', description: service.description ?? '',
      keyAspects: service.key_aspects ?? [],
      imageUrl: service.image_url || serviceCategories.find(({ id, title }) => id === service.slug || title === service.name)?.imageUrl,
      galleryLink: /^\/gallery(?:\?category=[a-z0-9-]+)?$/.test(service.gallery_link ?? '') ? service.gallery_link : '/gallery',
      galleryLinkText: 'View Designs',
      priceText: prices?.find((price) => price.service_id === service.id)?.price_text,
    };
  }) ?? serviceCategories;
});
