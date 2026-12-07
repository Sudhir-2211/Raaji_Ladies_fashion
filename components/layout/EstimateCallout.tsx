import { ArrowUpRight, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { getPublicBranches } from '@/utils/supabase/public-content';
import { whatsappLink } from '@/lib/branch-links';
import { contactTracking } from '@/lib/analytics';
import { SectionContainer } from './SectionContainer';

export async function EstimateCallout({ page }: { page: 'gallery' | 'services' }) {
  const branches = await getPublicBranches();
  const message = 'Hi Raaji Ladies Fashion, I have a design in mind and would like a tailoring estimate.';

  return (
    <SectionContainer bg="wine" padding="sm">
      <div className="mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl font-medium sm:text-4xl">Have a design in mind?</h2>
          <p className="mt-3 max-w-md leading-relaxed text-cream">
            Send us your reference photo on WhatsApp, or bring it to the shop with your fabric. We’ll look at the cut, fit and finishing with you and give you an estimate.
            {' '}{page === 'services' ? (
              <Link href="/price-guide" className="font-semibold underline underline-offset-4">See approximate tailoring prices.</Link>
            ) : (
              <Link href="/services" className="font-semibold underline underline-offset-4">Explore our custom tailoring services.</Link>
            )}
          </p>
        </div>
        <div className="grid gap-3 md:justify-self-end">
          {branches.map((branch) => {
            const chat = branch.whatsapp && whatsappLink(branch.whatsapp);
            return chat ? (
              <a key={branch.id} href={chat + '?text=' + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer"
                {...contactTracking('whatsapp_click', branch.id, 'estimate_callout')}
                className="flex min-h-12 items-center gap-3 rounded-full bg-cream px-4 py-2 text-sm font-semibold text-wine hover:bg-blush focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream">
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                <span>WhatsApp · {branch.name}</span>
                <ArrowUpRight aria-hidden="true" className="ml-auto size-4 shrink-0" />
              </a>
            ) : null;
          })}
        </div>
      </div>
    </SectionContainer>
  );
}
