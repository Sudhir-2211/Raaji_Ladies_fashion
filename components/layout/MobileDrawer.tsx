"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { navItems } from '@/data/navigation';
import { Modal } from '@/components/ui/Modal';
import { BrandMark } from './BrandMark';

export function MobileDrawer({ isOpen, onClose, onContact, onEnquire }: {
  isOpen: boolean;
  onClose: () => void;
  onContact: () => void;
  onEnquire: () => void;
}) {
  const pathname = usePathname();
  return (
    <Modal open={isOpen} onClose={onClose} label="Navigation menu"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-xs bg-white text-charcoal shadow-2xl">
      <div className="flex min-h-full flex-col p-6">
        <div className="flex items-center justify-between border-b border-rose-soft pb-6">
          <span className="flex items-center gap-3 font-serif font-bold text-wine">
            <BrandMark />
            <span>Raaji Ladies Fashion</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-md p-2" aria-label="Close menu"><X className="size-5" /></button>
        </div>
        <nav aria-label="Mobile primary" className="flex flex-1 flex-col gap-1 py-6">
          {navItems.map(({ href, label }) => (
            <Link key={href} href={href} onClick={onClose} aria-current={pathname === href ? 'page' : undefined}
              className="rounded-lg px-4 py-3 font-medium hover:bg-blush aria-[current=page]:bg-blush aria-[current=page]:text-wine">
              {label}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 border-t border-rose-soft pt-6">
          <button type="button" onClick={onContact} className="w-full rounded-md border border-wine py-3 text-sm font-semibold text-wine">Contact Now</button>
          <button type="button" onClick={onEnquire} className="w-full rounded-md bg-wine py-3 text-sm font-semibold text-white">Enquire Now</button>
        </div>
      </div>
    </Modal>
  );
}
