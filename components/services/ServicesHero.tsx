import { EditorialPageHero, type JumpLink } from '@/components/layout/EditorialPageHero';

export function ServicesHero({ title, introduction, jumpLinks }: { title: string; introduction: string; jumpLinks: JumpLink[] }) {
  return (
    <EditorialPageHero eyebrow="Tailoring services in Korattur" title={title} introduction={introduction} jumpLinks={jumpLinks}>
      Bring your own fabric · Paper pattern drafting
    </EditorialPageHero>
  );
}
