import Link from 'next/link';
import { MapPin, Phone, MessageSquare } from 'lucide-react';
import { navItems } from '@/data/navigation';
import type { PublicBranch } from '@/data/branches';
import { callLink, whatsappLink } from '@/lib/branch-links';
import { EnquireModal } from './EnquireModal';
import { BrandMark } from './BrandMark';
import { AnalyticsPrivacy } from './AnalyticsPrivacy';
import { contactTracking } from '@/lib/analytics';

export function Footer({ branches, description, name, credit, analyticsId }: {
  branches: PublicBranch[];
  description: string;
  name: string;
  credit: string;
  analyticsId?: string;
}) {
  return (
    <footer id="contact" className="border-t border-rose-soft/60 bg-blush pb-8 pt-16 text-charcoal">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-rose-soft/60 pb-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 rounded-sm font-serif text-lg font-bold text-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
              <BrandMark className="size-14 sm:size-16" />
              <span>{name}</span>
            </Link>
            <p className="text-sm leading-relaxed text-charcoal-light">{description}</p>
          </div>
          <nav aria-label="Footer navigation">
            <h2 className="mb-4 font-serif font-semibold">Quick Links</h2>
            <ul className="space-y-2.5 text-sm">
              {navItems.map(({ href, label }) => <li key={href}><Link href={href} className="hover:text-wine">{label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <h2 className="mb-4 font-serif font-semibold">Tailoring</h2>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/services">Explore services</Link></li>
              <li><Link href="/gallery">Browse design references</Link></li>
              <li><Link href="/price-guide">View tailoring price estimates</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-serif font-semibold">Visit & Contact</h2>
            <div className="space-y-4 text-sm">
              {branches.map((branch) => {
                const whatsapp = branch.whatsapp ? whatsappLink(branch.whatsapp) : undefined;
                return (
                  <div key={branch.id} className="space-y-1.5">
                    <Link href={'/about#branch-' + branch.id} className="inline-block font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-wine">{branch.name}</Link>
                    <a href={callLink(branch.phone)} {...contactTracking('phone_click', branch.id, 'footer')} className="flex items-center gap-2 hover:text-wine"><Phone className="size-3 text-wine" /> {branch.phone}</a>
                    {whatsapp && <a href={whatsapp} {...contactTracking('whatsapp_click', branch.id, 'footer')} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-wine"><MessageSquare className="size-3 text-wine" /> WhatsApp</a>}
                    {branch.google_maps_url && <a href={branch.google_maps_url} {...contactTracking('directions_click', branch.id, 'footer')} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-wine"><MapPin className="size-3 text-wine" /> View on Maps</a>}
                  </div>
                );
              })}
              <EnquireModal branches={branches} />
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 pt-8 text-xs text-charcoal-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
          {analyticsId && <AnalyticsPrivacy measurementId={analyticsId} />}
          <p className="font-medium text-wine">{credit}</p>
        </div>
      </div>
    </footer>
  );
}
