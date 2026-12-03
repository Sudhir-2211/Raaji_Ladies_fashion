import { EditorialPageHero } from '@/components/layout/EditorialPageHero';

export function FAQHero({ title, introduction }: { title: string; introduction: string }) {
  return (
    <EditorialPageHero eyebrow="Frequently asked questions" title={title} introduction={introduction} />
  );
}
