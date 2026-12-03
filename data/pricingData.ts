export interface PricingCategoryItem {
  id: string;
  categoryNum: string;
  title: string;
  subtitle: string;
  description: string;
  designConsiderations: string[];
  fabricSuitability: string;
  pricingStatus: string;
  galleryDeepLink: string;
  galleryButtonText: string;
}

const guidance = [
  ['blouses', 'Blouse Tailoring', 'Bring your fabric and share your neckline and sleeve preferences.', '/gallery?category=designer-blouses'],
  ['salwar-kurtis', 'Salwar, Anarkali & Kurti Tailoring', 'Discuss your preferred cut and fit when you bring your fabric.', '/gallery'],
  ['lehengas-festive', 'Lehengas & Festive Wear', 'Bring your fabric and design references to discuss the skirt and blouse.', '/gallery?category=bridal'],
  ['saree-care', 'Saree Care & Finishing', 'Bring your saree to discuss the finishing it needs.', '/gallery'],
] as const;

export const pricingCategories: PricingCategoryItem[] = guidance.map(([id, title, description, galleryDeepLink], index) => ({
  id, title, description, galleryDeepLink, categoryNum: 'CATEGORY 0' + (index + 1),
  subtitle: '', designConsiderations: [], fabricSuitability: '',
  pricingStatus: 'Confirmed at consultation', galleryButtonText: 'Browse Gallery',
}));

export interface PricingFactor {
  title: string;
  description: string;
}

export const pricingFactors: PricingFactor[] = [
  {
    title: "Silhouette & Cut Complexity",
    description:
      "Basic straight cuts, multi-panel flares, and specialized pattern contours each require distinct cutting layout and drafting attention.",
  },
  {
    title: "Neckline & Design Details",
    description:
      "Classic necklines and customized front or back design styling influence assembly time and drafting precision.",
  },
  {
    title: "Lining Requirements",
    description:
      "Garments requiring inner lining involve additional pattern cutting, alignment, and internal finishing steps.",
  },
  {
    title: "Fabric Characteristics",
    description:
      "Textiles vary in weight, weave, slippage, and delicacy—delicate sheers, pure silks, and heavy brocades require dedicated handling.",
  },
  {
    title: "Embellishment & Border Detailing",
    description:
      "Placement of customer-supplied borders, laces, contrast patches, or other design materials where applicable adds finishing steps.",
  },
  {
    title: "Overall Construction Requirements",
    description:
      "Specific skirt flare sweep, waistband drafting, closure specifications, and overall garment dimensions determine construction work.",
  },
];

export interface PreparationStep {
  stepNum: string;
  title: string;
  description: string;
}

export const preparationSteps: PreparationStep[] = [
  {
    stepNum: "01",
    title: "Bring Adequate Fabric Meterage",
    description:
      "Ensure sufficient fabric length and width for your desired silhouette, sleeve style, and design requirements.",
  },
  {
    stepNum: "02",
    title: "Bring Reference Garments",
    description:
      "Bring reference blouses or sample garments if you want to discuss a particular design, neckline shape, or fit preference.",
  },
  {
    stepNum: "03",
    title: "Bring or Discuss Lining Material",
    description:
      "Bring lining material if your garment requires lining, or discuss the lining requirement directly in-store with our team.",
  },
  {
    stepNum: "04",
    title: "Bring Design Detailing Materials",
    description:
      "Bring borders, laces, contrast patches, or other design materials if they are part of your intended garment styling.",
  },
];
