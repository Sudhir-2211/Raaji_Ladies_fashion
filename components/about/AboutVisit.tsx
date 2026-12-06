import type { PublicBranch } from '@/data/branches';
import { callLink, whatsappLink } from '@/lib/branch-links';
import { SectionContainer } from '@/components/layout/SectionContainer';
import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { contactTracking } from '@/lib/analytics';

export function AboutVisit({ branches }: { branches: PublicBranch[] }) {
  if (!branches.length) return null;
  return (
    <SectionContainer id="branches" bg="blush" padding="md" className="scroll-mt-32 border-b border-rose-soft/60">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-7 font-serif text-3xl font-medium tracking-tight sm:mb-9 sm:text-5xl">Visit Our Korattur Branches</h2>
        <div className="grid gap-x-12 sm:grid-cols-2">
        {branches.map((branch) => {
          const whatsapp = branch.whatsapp ? whatsappLink(branch.whatsapp) : undefined;
          return (
            <article key={branch.id} id={'branch-' + branch.id} className="relative flex scroll-mt-32 flex-col items-start border-t border-rose/35 pt-5 pb-7 sm:pt-7">
              <div className="flex items-start gap-3">
                <MapPin aria-hidden="true" className="mt-1.5 size-5 shrink-0 text-wine" />
                <div>
                  <h3 className="text-2xl leading-snug font-medium sm:text-3xl">{branch.name}</h3>
                  {branch.address && <p className="mt-2 text-sm leading-relaxed wrap-break-word text-charcoal-light">{branch.address}</p>}
                </div>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-sm font-semibold">
                {branch.google_maps_url && (
                  <a href={branch.google_maps_url} {...contactTracking('directions_click', branch.id, 'about_branches')} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-4 text-white transition-colors hover:bg-wine-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
                    Directions <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                )}
                <a href={callLink(branch.phone)} {...contactTracking('phone_click', branch.id, 'about_branches')} className="inline-flex min-h-11 items-center gap-1.5 text-wine underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine"><Phone aria-hidden="true" className="size-4" />{branch.phone}</a>
                {whatsapp && <a href={whatsapp} {...contactTracking('whatsapp_click', branch.id, 'about_branches')} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-green-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-dark"><MessageCircle aria-hidden="true" className="size-4" />WhatsApp</a>}
              </div>
            </article>
          );
        })}
        </div>
      </div>
    </SectionContainer>
  );
}
