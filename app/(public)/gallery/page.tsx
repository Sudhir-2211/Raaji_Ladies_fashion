import { GalleryHero } from '@/components/gallery/GalleryHero';
import { StudioInspectionBar } from '@/components/gallery/StudioInspectionBar';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { EstimateCallout } from '@/components/layout/EstimateCallout';
import { galleryItems, type GalleryItem } from '@/data/galleryData';
import { tailoringImageAlt } from '@/data/tailoringImages';
import { pageMetadata } from '@/lib/seo';
import { contentDefaults, mergeContent } from '@/data/editorial';
import { getContent, publicDatabase } from '@/utils/supabase/public-content';

export const metadata = pageMetadata('/gallery');

async function getGallery(): Promise<GalleryItem[]> {
  const database = publicDatabase();
  if (!database) return galleryItems;

  const gallery: GalleryItem[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await database.from('gallery_items')
      .select('id,sample_code,title,description,image_url,alt_text,fabric,occasion,categories(id,slug,name)')
      .eq('is_active', true).order('display_order').order('id').range(offset, offset + pageSize - 1);
    if (error || !data) return galleryItems;
    for (const row of data) {
      const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
      const title = row.title?.trim() || category?.name || 'Tailoring design reference';
      gallery.push({
        id: row.id, sampleCode: row.sample_code ?? 'REF-' + row.id.slice(0, 8).toUpperCase(),
        title, description: row.description ?? '', imageUrl: row.image_url,
        category: category?.slug ?? '', categoryId: category?.id, categoryLabel: category?.name ?? 'Tailoring designs',
        fabric: row.fabric ?? '', fabricBadge: row.fabric ?? '', occasion: row.occasion ?? '',
        featureTag: category?.name ?? 'Design reference',
        imagePlaceholderAlt: row.alt_text?.trim() || tailoringImageAlt(row.image_url) || title,
        structuralHighlights: [],
      });
    }
    if (data.length < pageSize) return gallery;
  }
}

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const [items, content, { category }] = await Promise.all([getGallery(), getContent(), searchParams]);
  const categoryParam = (Array.isArray(category) ? category[0] : category) ?? null;
  const editorial = mergeContent(contentDefaults.editorial, content.get('editorial'));
  return (
    <>
      <Breadcrumbs path="/gallery" />
      <GalleryHero title={editorial.galleryTitle} introduction={editorial.galleryIntroduction} />
      <StudioInspectionBar />
      <GalleryGrid dbItems={items} categoryParam={categoryParam} />
      <EstimateCallout page="gallery" />
    </>
  );
}
