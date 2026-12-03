import type { PublicBranch } from '@/data/branches';
import { callLink, whatsappLink } from '@/lib/branch-links';
import { SectionContainer } from '@/components/layout/SectionContainer';
import { MapPin, MessageCircle, Phone } from 'lucide-react';

export function AboutVisit({ branches }: { branches: PublicBranch[] }) {
  if (!branches.length) return null;
  return (
    <SectionContainer id="branches" bg="blush" padding="md" className="scroll-mt-28 border-b border-rose-soft/40">
      <h2 className="mb-8 text-center font-serif text-3xl font-bold sm:text-4xl">Visit Our Korattur Branches</h2>
      <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        {branches.map((branch) => {
          const whatsapp = branch.whatsapp ? whatsappLink(branch.whatsapp) : undefined;
          return (
            <article key={branch.id} id={'branch-' + branch.id} className="scroll-mt-28 space-y-3 rounded-2xl border border-rose-soft bg-white p-6">
              <h3 className="font-serif text-xl font-bold">{branch.name}</h3>
              {branch.address && <p className="break-words text-sm">{branch.address}</p>}
              <a href={callLink(branch.phone)} className="flex items-center gap-2 py-1 text-sm text-wine"><Phone className="size-4" />{branch.phone}</a>
              {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-1 text-sm text-wine"><MessageCircle className="size-4" />WhatsApp</a>}
              {branch.google_maps_url && <a href={branch.google_maps_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-1 text-sm text-wine"><MapPin className="size-4" />Directions</a>}
            </article>
          );
        })}
      </div>
    </SectionContainer>
  );
}
