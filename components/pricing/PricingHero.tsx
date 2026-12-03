import { EditorialPageHero } from '@/components/layout/EditorialPageHero';

export function PricingHero({ title, introduction, jumpLinks }: { title: string; introduction: string; jumpLinks: { label: string; href: string }[] }) {
  return (
    <EditorialPageHero eyebrow="Tailoring price guide" title={title} introduction={introduction} jumpLinks={jumpLinks}>
      Customer-supplied fabrics · In-shop consultations
    </EditorialPageHero>
  );
}
