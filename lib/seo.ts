import type { Metadata } from 'next';

export const brand = 'Raaji Ladies Fashion';
export const productionSiteOrigin = 'https://www.raajifashion.studio';

export function siteOrigin() {
  if (process.env.VERCEL_ENV === 'production') return productionSiteOrigin;

  const configured = process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined);
  if (!configured) return undefined;

  try {
    const url = new URL(configured);
    if (url.protocol === 'https:' && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash) {
      return url.origin;
    }
  } catch {
    return undefined;
  }
}

export const publicPages = {
  '/': { title: 'Ladies Tailor in Korattur, Chennai', label: 'Home', description: 'Bring your own fabric to Raaji Ladies Fashion, a ladies tailor in Korattur, Chennai, for blouse stitching and custom dress tailoring. Visit either of our two shops.' },
  '/gallery': { title: 'Tailoring Designs and Blouse Gallery', label: 'Gallery', description: 'Browse bridal blouse, Aari work, embroidery, cutwork and designer blouse references for your tailoring consultation in Korattur, Chennai.' },
  '/services': { title: 'Custom Ladies Tailoring Services in Chennai', label: 'Services', description: 'Explore blouse stitching, Aari work, salwar and kurti tailoring, festive wear and saree finishing. Bring your fabric to our tailoring shops in Korattur, Chennai.' },
  '/price-guide': { title: 'Tailoring Price Guide in Korattur', label: 'Price Guide', description: 'See approximate charges for blouse stitching and other tailoring in Korattur, Chennai. Your fabric, cut and detailing help determine the final quote at consultation.' },
  '/faq': { title: 'Tailoring Questions and Fabric Guidance', label: 'FAQ', description: 'Find answers about bringing your own fabric, using design references, getting measurements and discussing tailoring prices in Korattur.' },
  '/about': { title: 'About Our Korattur Tailoring Shop and Branches', label: 'About Us', description: 'Meet the Raaji Ladies Fashion team and find phone, WhatsApp and Maps links for both branches in Korattur, Chennai. Established in 2005.' },
};

export type PublicPage = keyof typeof publicPages;

export function pageMetadata(path: PublicPage): Metadata {
  const origin = siteOrigin();
  const page = publicPages[path];
  const title = page.title + ' | ' + brand;
  const image = origin ? origin + '/images/hero/sewing-fabric.webp' : undefined;
  return {
    title: { absolute: title },
    description: page.description,
    alternates: origin ? { canonical: origin + path } : undefined,
    robots: { index: Boolean(origin) && process.env.VERCEL_ENV !== 'preview', follow: true },
    openGraph: {
      type: 'website', title, description: page.description, siteName: brand, locale: 'en_IN',
      url: origin ? origin + path : undefined,
      images: image ? [{ url: image, width: 1200, height: 806, alt: 'Hands guiding fabric through a sewing machine' }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description: page.description, images: image ? [image] : undefined },
  };
}
