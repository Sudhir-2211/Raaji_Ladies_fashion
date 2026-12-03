"use client";

import Image from 'next/image';
import { Bookmark, X } from 'lucide-react';
import type { GalleryItem } from '@/data/galleryData';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export function StitchingDetailsModal({ item, onClose }: { item: GalleryItem | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(item)} onClose={onClose} label={item?.title ?? 'Design details'}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-auto rounded-2xl bg-white text-charcoal shadow-2xl">
      {item && <div className="space-y-4 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-serif text-2xl font-bold">{item.title}</h2>
          <button type="button" aria-label="Close stitching details" onClick={onClose} className="shrink-0 rounded-full p-2 hover:bg-blush"><X className="size-5" /></button>
        </div>
        {item.imageUrl && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-cream">
            <Image src={item.imageUrl} alt={item.imagePlaceholderAlt} fill sizes="(max-width: 640px) 90vw, 480px" className="object-contain" />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Badge variant="wine" size="sm">{item.sampleCode}</Badge>
          <Badge variant="blush" size="sm">{item.categoryLabel}</Badge>
          {item.fabric && <Badge variant="gold" size="sm">{item.fabric}</Badge>}
        </div>
        {item.description && <p className="text-sm leading-relaxed text-charcoal-light">{item.description}</p>}
        <div className="flex gap-2 rounded-xl bg-blush p-4 text-sm">
          <Bookmark className="size-4 shrink-0 text-wine" />
          <p>Save reference <strong>{item.sampleCode}</strong> to discuss this design with your fabric.</p>
        </div>
      </div>}
    </Modal>
  );
}
