import { SectionContainer } from '@/components/layout/SectionContainer';
import { ServiceCard } from './ServiceCard';
import { Reveal } from '@/components/ui/Reveal';
import type { ServiceCategory } from '@/data/servicesData';

export function ServicesCatalogue({ services }: { services: ServiceCategory[] }) {
  return (
    <SectionContainer bg="cream" padding="lg" className="border-b border-rose-soft/40">
      <div className="mx-auto max-w-5xl space-y-10">
        <h2 className="sr-only">Tailoring services</h2>
        {services.length === 0 && <p>No services are currently listed.</p>}
        {services.map((service, index) => (
          <Reveal key={service.id} delay={Math.min(index * 100, 300)}>
            <ServiceCard category={service} />
          </Reveal>
        ))}
      </div>
    </SectionContainer>
  );
}
