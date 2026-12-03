import { faqCategories } from '@/data/faqData';

export type AdminField = {
  key: string;
  label: string;
  kind?: 'text' | 'long' | 'list' | 'number' | 'checkbox' | 'select' | 'image';
  required?: boolean;
  options?: { value: string; label: string }[];
};
const name: AdminField = { key: 'name', label: 'Name', required: true };
const description: AdminField = { key: 'description', label: 'Description', kind: 'long' };
const order: AdminField = { key: 'display_order', label: 'Display order', kind: 'number' };
const active: AdminField = { key: 'is_active', label: 'Visible on the website', kind: 'checkbox' };
const image: AdminField = { key: 'image_url', label: 'Image', kind: 'image' };
const category: AdminField = { key: 'category_id', label: 'Gallery category', kind: 'select' };
const slug: AdminField = { key: 'slug', label: 'URL slug' };

export const adminCollections = {
  categories: { label: 'Categories', primary: 'name', fields: [
    name, { ...slug, required: true }, description, image, order, active,
    { key: 'show_on_home', label: 'Show on the homepage', kind: 'checkbox' },
    { key: 'home_position', label: 'Homepage position (1–4)', kind: 'number' },
  ] },
  services: { label: 'Services', primary: 'name', fields: [
    name, slug, { key: 'subtitle', label: 'Subtitle' }, description,
    { key: 'key_aspects', label: 'Tailoring details (one per line)', kind: 'list' },
    { key: 'gallery_link', label: 'Related gallery link' }, image, order, active,
  ] },
  gallery_items: { label: 'Gallery', primary: 'title', fields: [
    { key: 'title', label: 'Title', required: true },
    { key: 'sample_code', label: 'Sample reference' }, description,
    { ...image, required: true }, { key: 'alt_text', label: 'Image alt text' },
    category, { key: 'fabric', label: 'Fabric' },
    { key: 'occasion', label: 'Occasion' }, order, active,
  ] },
  prices: { label: 'Price Guide', primary: 'name', fields: [
    name, { key: 'price_text', label: 'Consultation or verified approximate price', required: true }, description,
    { key: 'specifications', label: 'Design considerations (one per line)', kind: 'list' },
    { key: 'recommendations', label: 'Recommendations (one per line)', kind: 'list' },
    category, { key: 'service_id', label: 'Related service', kind: 'select' }, order, active,
  ] },
  faqs: { label: 'FAQs', primary: 'question', fields: [
    { key: 'question', label: 'Question', required: true },
    { key: 'answer', label: 'Answer', kind: 'long', required: true },
    { key: 'category', label: 'Topic', kind: 'select', required: true,
      options: faqCategories.filter((item) => item.id !== 'all').map(({ id, label }) => ({ value: id, label })) },
    order, active,
  ] },
  branches: { label: 'Branches', primary: 'name', fields: [
    name, { key: 'address', label: 'Verified address' },
    { key: 'phone', label: 'Phone', required: true }, { key: 'whatsapp', label: 'WhatsApp' },
    { key: 'google_maps_url', label: 'Google Maps URL' }, order, active,
  ] },
} satisfies Record<string, { label: string; primary: string; fields: AdminField[] }>;

export type AdminCollection = keyof typeof adminCollections;
export type AdminRecord = { id: string; updated_at: string } & Record<string, unknown>;
