"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import type { PublicBranch } from '@/data/branches';
import { AnnouncementBar } from './AnnouncementBar';
import { Navigation } from './Navigation';
import { MobileDrawer } from './MobileDrawer';
import { ContactModal } from './ContactModal';
import { EnquireModal } from './EnquireModal';
import { BrandMark } from './BrandMark';

export function Header({ branches, announcement }: { branches: PublicBranch[]; announcement: string }) {
  const [overlay, setOverlay] = useState<'menu' | 'contact' | 'enquiry' | null>(null);
  const close = () => setOverlay(null);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-rose-soft/50 bg-cream/95 shadow-sm backdrop-blur-md">
        <AnnouncementBar text={announcement} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between gap-3">
            <Link href="/" className="inline-flex min-w-0 items-center gap-3 rounded-sm font-serif font-bold text-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
              <BrandMark />
              <span>Raaji Ladies Fashion</span>
            </Link>
            <Navigation />
            <div className="hidden shrink-0 items-center gap-3 xl:flex">
              <ContactModal branches={branches} />
              <EnquireModal branches={branches} />
            </div>
            <button type="button" onClick={() => setOverlay('menu')} aria-label="Open navigation menu"
              aria-expanded={overlay === 'menu'} className="rounded-md p-2 text-charcoal hover:bg-blush xl:hidden">
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </header>
      <MobileDrawer isOpen={overlay === 'menu'} onClose={close}
        onContact={() => setOverlay('contact')} onEnquire={() => setOverlay('enquiry')} />
      <ContactModal branches={branches} isOpen={overlay === 'contact'} onClose={close} />
      <EnquireModal branches={branches} isOpen={overlay === 'enquiry'} onClose={close} />
    </>
  );
}
