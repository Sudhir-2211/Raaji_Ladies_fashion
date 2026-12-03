import { EditorialPageHero } from '@/components/layout/EditorialPageHero';

export function GalleryHero({ title, introduction }: { title: string; introduction: string }) {
  return (
    <EditorialPageHero eyebrow="Tailoring portfolio" title={title} introduction={introduction} />
  );
}
