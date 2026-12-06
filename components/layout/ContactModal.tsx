"use client";

import { useState } from 'react';
import { ArrowUpRight, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import type { PublicBranch } from '@/data/branches';
import { callLink, whatsappLink } from '@/lib/branch-links';
import { Modal } from '@/components/ui/Modal';
import { contactTracking, trackAnalytics } from '@/lib/analytics';

export function ContactModal({ branches, isOpen, onClose }: {
  branches: PublicBranch[];
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const [internalOpen, setOpen] = useState(false);
  const [branchId, setBranchId] = useState('');
  const selected = branches.find((branch) => branch.id === branchId);
  const whatsapp = selected?.whatsapp ? whatsappLink(selected.whatsapp) : undefined;

  function close() {
    setBranchId('');
    if (onClose) onClose();
    else setOpen(false);
  }

  return (
    <>
      {isOpen === undefined && (
        <button type="button" onClick={() => setOpen(true)}
          className="px-4 py-2 text-sm font-semibold text-charcoal border border-charcoal/20 rounded-full hover:bg-charcoal hover:text-white">
          Contact Now
        </button>
      )}
      <Modal open={isOpen ?? internalOpen} onClose={close} label="Contact Now"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm max-h-[calc(100dvh-2rem)] overflow-auto rounded-2xl bg-white text-charcoal shadow-2xl">
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold">Choose a branch</h2>
            <button type="button" aria-label="Close contact" className="rounded-full p-2" onClick={close}><X className="size-5" /></button>
          </div>
          {branches.length === 0 && <p>There are currently no branches available.</p>}
          <div className="space-y-2">
            {branches.map((branch) => (
              <button type="button" key={branch.id} aria-pressed={branch.id === branchId}
                onClick={() => {
                  if (branch.id === branchId) return;
                  setBranchId(branch.id);
                  trackAnalytics({ name: 'branch_select', branchId: branch.id, source: 'contact_modal' });
                }}
                className="flex w-full items-center gap-2 rounded-lg border border-rose-soft px-3 py-2.5 text-left text-sm aria-pressed:bg-blush aria-pressed:text-wine">
                <MapPin className="size-4 shrink-0" /> {branch.name}
              </button>
            ))}
          </div>
          {selected && (
            <div className="space-y-2 border-t border-rose-soft pt-3">
              <a href={callLink(selected.phone)} {...contactTracking('phone_click', selected.id, 'contact_modal')} className="flex items-center justify-center gap-2 rounded-lg bg-cream p-3 text-sm font-medium">
                <Phone className="size-4" /> Call {selected.phone}
              </a>
              {whatsapp && <a href={whatsapp} {...contactTracking('whatsapp_click', selected.id, 'contact_modal')} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-green/10 p-3 text-sm font-medium text-green-dark">
                <MessageCircle className="size-4" /> WhatsApp
              </a>}
              {selected.google_maps_url && (
                <a href={selected.google_maps_url} {...contactTracking('directions_click', selected.id, 'contact_modal')} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-wine p-3 text-sm font-semibold text-white transition-colors hover:bg-wine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine">
                  <MapPin aria-hidden="true" className="size-4" /> Directions <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
