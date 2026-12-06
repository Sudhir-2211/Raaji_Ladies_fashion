export interface ServiceCategory {
  id: string;
  analyticsId?: string;
  categoryNum: string;
  title: string;
  subtitle: string;
  description: string;
  keyAspects: string[];
  galleryLink: string;
  galleryLinkText: string;
  imageUrl?: string;
  priceText?: string;
}

const descriptions = [
  ['bridal', 'Bridal Wear & Lehengas', 'Bring your fabric and bridal design references to discuss stitching and fit.', '/images/Bridal/IMG-20210619-WA0032.jpg'],
  ['aari-work', 'Aari Work Blouses', 'Discuss blouse necklines, sleeves and the placement of Aari details.', '/images/aari work/IMG-20260925-WA0058.jpg'],
  ['embroidery', 'Custom Embroidery Designs', 'Bring your desired motifs and fabric to discuss embroidery placement.', '/images/emdroiadry designs/IMG-20260925-WA0127.jpg'],
  ['scallop', 'Scallop & Cutwork Blouses', 'Discuss scalloped edges and cutwork details for your blouse design.', '/images/scalab/IMG-20260819-WA0014.jpg'],
  ['designer-blouses', 'Designer Tops & Blouses', 'Explore neckline and sleeve options for a blouse tailored to your measurements.', '/images/top blouse/IMG-20211008-WA0030.jpg'],
  ['blouses', 'Blouse Tailoring', 'Discuss blouse stitching around your fabric and measurements.', '/images/services/blouse-tailoring.webp'],
  ['salwar-kurtis', 'Salwar, Anarkali & Kurti Tailoring', 'Bring your unstitched fabric to discuss the cut and fit of your garment.', '/images/services/salwar-anarkali.webp'],
  ['lehengas-festive', 'Lehengas & Festive Wear', 'Bring your fabric and reference design to discuss festive tailoring.', '/images/Bridal/IMG-20210619-WA0032.jpg'],
  ['saree-care', 'Saree Care & Finishing', 'Bring your saree to discuss the finishing it needs.', '/images/services/saree-finishing.webp'],
] as const;

export const serviceCategories: ServiceCategory[] = descriptions.map(([id, title, description, imageUrl], index) => ({
  id, title, description, imageUrl: imageUrl ?? serviceProcessImage(title), categoryNum: 'CATEGORY 0' + (index + 1),
  subtitle: '', keyAspects: [], galleryLink: index < 5 ? '/gallery?category=' + id : '/gallery',
  galleryLinkText: 'View Designs',
}));

export function serviceProcessImage(title: string) {
  return /saree|finishing/i.test(title) ? '/images/hero/sewing-fabric.webp' : '/images/about/cutting-fabric.webp';
}
