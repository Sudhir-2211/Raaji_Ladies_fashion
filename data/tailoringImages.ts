const imageDescriptions: Readonly<Partial<Record<string, string>>> = {
  '/images/Bridal/IMG-20210619-WA0032.jpg': 'Red bridal blouse with gold lattice embroidery and a wide gold sleeve border',
  '/images/aari work/IMG-20260925-WA0058.jpg': 'Green blouse with gold and red Aari detailing around the neckline',
  '/images/emdroiadry designs/IMG-20260925-WA0127.jpg': 'Slate-blue blouse with colourful floral embroidery around a teardrop back opening',
  '/images/scalab/IMG-20260819-WA0014.jpg': 'Copper-brown blouse with a scalloped back opening and embroidered sleeves',
  '/images/top blouse/IMG-20211008-WA0030.jpg': 'Magenta top with short sleeves and a beaded round neckline',
  '/images/services/blouse-tailoring.webp': 'Wine-coloured blouse with a deep curved neckline and short sleeves',
  '/images/services/salwar-anarkali.webp': 'Pale green embroidered Anarkali with a matching draped dupatta',
  '/images/services/saree-finishing.webp': 'Hands arranging pleats along the gold border of a maroon saree',
  '/images/hero/sewing-fabric.webp': 'Hands guiding fabric through a sewing machine',
  '/images/about/cutting-fabric.webp': 'Hands cutting fabric with dressmaking shears',
};

export function tailoringImageAlt(source: string | null | undefined) {
  return source && Object.hasOwn(imageDescriptions, source) ? imageDescriptions[source] : undefined;
}
