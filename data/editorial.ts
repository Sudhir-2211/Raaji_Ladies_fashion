import { aboutHighlights, developerCredit, proprietorsList } from './aboutData';
import { dressMakingStages, whyChooseCards } from './homeData';
import { pricingFactors, preparationSteps } from './pricingData';
import { siteConfig } from './siteConfig';

export const contentDefaults = {
  site_config: siteConfig,
  home: {
    heroEyebrow: "LADIES TAILORING IN KORATTUR, CHENNAI",
    heroIntroduction: "Bring your own fabric for blouse stitching, salwar suits, festive lehengas and everyday tailoring.",
    servicesButton: "EXPLORE OUR SERVICES",
    galleryButton: "VIEW OUR DESIGNS",
    fabricLabel: "Bring Your Own Fabric",
    measurementLabel: "Individual Measurements",
    patternLabel: "Paper Pattern Drafting",
    heroImage: "/images/hero/sewing-fabric.webp",
    heroImageAlt: "Hands guiding fabric through a sewing machine",
    imageLabel: "Tailoring illustration",
    cardTitle: "Raaji Tailoring Shop",
    cardDescription: "Ladies tailoring in Korattur, from individual paper-pattern drafting to final finishing.",
    cardCaption: "Standard 2-inch side seam allowance where applicable.",
    benefitsHeading: "Why Women Across Korattur Trust Us",
    benefitsDescription: "Tailoring around your fabric, measurements and design preferences.",
    whyChooseCards,
    journeyHeading: "The Bespoke Dress-Making Journey",
    journeyDescription: "From the fabric you bring to the finished garment.",
    dressMakingStages,
    categoriesHeading: "Explore Tailoring Categories",
    categoriesDescription: "Browse designs and bring your preferred fabric and references.",
  },
  about: {
    heroEyebrow: "ABOUT RAAJI LADIES FASHION",
    heroTitle: "Tailoring Built Around Your Fabric, Your Design & Your Measurements",
    heroDescription: "Raaji Ladies Fashion is a ladies tailoring shop in Korattur, Chennai. We stitch garments from customer-supplied fabrics and draft individual paper patterns.",
    heroImage: "/images/about/cutting-fabric.webp",
    heroImageAlt: "Hands cutting fabric with dressmaking shears",
    imageLabel: "Fabric cutting · illustrative photograph",
    storyTitle: "A Ladies Tailoring Shop in Korattur",
    storyParagraphs: [
      "Raaji Ladies Fashion provides ladies tailoring services in Korattur, Chennai, based on the fabrics customers bring and their individual measurements and design preferences.",
      "R. Jayaprakash founded the business. He and proprietor J. Muthulakshmi work with customers through fabric consultation, measurement, paper-pattern drafting, stitching and finishing.",
    ],
    highlights: aboutHighlights.slice(2),
    teamHeading: "The People Behind Raaji Ladies Fashion",
    proprietors: proprietorsList.map((item) => ({ ...item, description: item.description ?? '' })),
    developer: { ...developerCredit, linkedin: '', instagram: '', photoUrl: developerCredit.photoUrl ?? '' },
    ctaTitle: "Ready to Create Your Custom Garment?",
    ctaDescription: "Explore our tailoring services or browse the gallery before visiting our Korattur shop.",
    servicesButton: "Explore Our Services",
    galleryButton: "View Design Samples",
  },
  editorial: {
    footerDescription: "Ladies tailoring in Korattur, Chennai. Bring your fabric and discuss your garment with us.",
    galleryTitle: "Tailoring Design Gallery",
    galleryIntroduction: "Browse design references for bridal blouses, Aari work, embroidery, cutwork and designer tops. Save a sample to discuss it with us.",
    servicesTitle: "Ladies Tailoring Services in Korattur",
    servicesIntroduction: "Bring your fabric to discuss blouse stitching, salwar and kurti tailoring, festive wear or saree finishing.",
    pricingTitle: "Tailoring Price & Craftsmanship Guide",
    pricingIntroduction: "We confirm stitching charges at consultation after reviewing your fabric, design and measurements.",
    faqTitle: "Questions About Ladies Tailoring?",
    faqIntroduction: "Find answers about bringing your own fabric, sharing design references, measurements and pricing consultations in Korattur.",
    pricingFactors,
    pricingPreparation: preparationSteps,
    fabricGuidance: [
      { garmentType: "Blouses", notes: "Fabric needs depend on neckline, sleeve and lining choices." },
      { garmentType: "Salwar suits and kurtis", notes: "Bring the fabric or unstitched set you plan to use." },
      { garmentType: "Lehengas and festive wear", notes: "Share your design reference so we can discuss the fabric and fit." },
      { garmentType: "Saree finishing", notes: "Bring the saree so we can review its fabric and the finish you want." },
    ],
    faqPreparation: [
      { title: "Bring your unstitched fabric", description: "Bring the fabric you intend to use so we can confirm what your chosen design requires." },
      { title: "Bring a reference garment", description: "An existing garment can help explain your preferred neckline or fit." },
      { title: "Discuss lining material", description: "Bring lining if you already have it or discuss your options in the shop." },
      { title: "Bring any design details", description: "Bring the borders, laces or other materials you want included." },
      { title: "Save a design reference", description: "Bring reference photos or note a sample code from the gallery." },
    ],
  },
};

export type ContentKey = keyof typeof contentDefaults;
export type EditableValue = string | boolean | EditableValue[] | { [key: string]: EditableValue };

export function mergeContent<T>(defaults: T, stored: unknown): T {
  if (typeof defaults === 'string' || typeof defaults === 'boolean') {
    return (typeof stored === typeof defaults ? stored : defaults) as T;
  }
  if (Array.isArray(defaults)) {
    return (Array.isArray(stored) ? stored.map((value) => mergeContent(defaults[0], value)) : defaults) as T;
  }
  if (defaults && typeof defaults === 'object' && stored && typeof stored === 'object' && !Array.isArray(stored)) {
    const partial = stored as Record<string, unknown>;
    return Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, mergeContent(value, partial[key])])) as T;
  }
  return defaults;
}
