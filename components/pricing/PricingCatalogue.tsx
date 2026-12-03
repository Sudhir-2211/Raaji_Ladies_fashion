import { SectionContainer } from '@/components/layout/SectionContainer';
import type { PricingCategoryItem } from '@/data/pricingData';
import { PricingCard } from './PricingCard';
import { Reveal } from '@/components/ui/Reveal';

export function PricingCatalogue({ items }: { items: PricingCategoryItem[] }) {
  return (
    <SectionContainer bg="cream" padding="md" className="border-b border-rose-soft/40">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h2 className="mb-4 font-serif text-3xl font-bold sm:text-4xl">Service Categories & Tailoring Guidance</h2>
          <p className="text-sm text-charcoal-light sm:text-base">We confirm your stitching charges after reviewing your fabric and design at consultation.</p>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {items.length === 0 && <p>Contact a branch to discuss pricing.</p>}
          {items.map((item, index) => (
            <Reveal key={item.id} delay={Math.min(index * 100, 300)}><PricingCard item={item} /></Reveal>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
}
