"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu } from 'lucide-react';
import type { PublicBranch } from '@/data/branches';
import { AnnouncementBar } from './AnnouncementBar';
import { Navigation } from './Navigation';
import { MobileDrawer } from './MobileDrawer';
import { ContactModal } from './ContactModal';
import { EnquireModal } from './EnquireModal';

export function Header({ branches, announcement }: { branches: PublicBranch[]; announcement: string }) {
  const [overlay, setOverlay] = useState<'menu' | 'contact' | 'enquiry' | null>(null);
  const close = () => setOverlay(null);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-rose-soft/50 bg-cream/95 shadow-sm backdrop-blur-md">
        <AnnouncementBar text={announcement} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between gap-3">
            <Link href="/" aria-label="Raaji Ladies Fashion" className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
              <Image src="/images/logo/raaji-wordmark.webp" alt="" width={840} height={365} priority
                sizes="(min-width: 640px) 168px, 144px" className="h-auto w-36 sm:w-42" />
            </Link>
            <Navigation />
            <div className="hidden shrink-0 items-center gap-3 xl:flex">
              <ContactModal branches={branches} />
              <EnquireModal branches={branches} />
            </div>
            <button type="button" onClick={() => setOverlay('menu')} aria-label="Open navigation menu"
              aria-expanded={overlay === 'menu'} className="grid size-11 place-items-center rounded-md text-charcoal transition-colors hover:bg-blush xl:hidden">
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
