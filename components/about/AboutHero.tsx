import Image from 'next/image';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { contentDefaults } from '@/data/editorial';
import { SectionContainer } from '@/components/layout/SectionContainer';

export function AboutHero({ about, year, hasBranches }: {
  about: typeof contentDefaults.about;
  year: string;
  hasBranches: boolean;
}) {
  return (
    <SectionContainer padding="none" className="border-b border-rose-soft bg-linear-to-br from-cream via-cream to-blush py-10 sm:py-14 lg:py-20">
      <div className="grid items-center gap-9 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div className="max-w-xl">
          <p className="mb-5 flex items-center gap-3 text-xs font-bold tracking-[0.16em] text-rose uppercase">
            <span aria-hidden="true" className="h-px w-8 shrink-0 bg-rose" />
            {about.heroEyebrow}
          </p>
          <h1 className="text-4xl leading-[1.12] font-medium tracking-tight text-charcoal sm:text-5xl xl:text-6xl">
            {about.heroTitle}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-charcoal-light sm:text-lg">
            {about.heroDescription}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
            {hasBranches && (
              <a href="#branches" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-5 py-2 text-white transition-colors hover:bg-wine-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
                Visit the shop <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            )}
            <a href="#our-story" className="inline-flex min-h-11 items-center gap-2 text-wine underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-wine">
              Our story <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        <figure className="relative isolate flex aspect-4/3 min-h-64 items-end overflow-hidden rounded-t-[2.5rem] rounded-br-[2.5rem] bg-charcoal shadow-card sm:rounded-t-[3.25rem] lg:aspect-5/4">
          <Image src={about.heroImage} alt={about.heroImageAlt} fill priority sizes="(max-width: 1023px) 96vw, (max-width: 1279px) 50vw, 610px" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-charcoal via-charcoal/25 to-transparent" />
          <figcaption className="relative w-full px-5 pt-12 pb-5 text-cream sm:px-7 sm:pb-6">
            <p className="text-base font-semibold leading-snug sm:text-lg">{about.imageLabel}</p>
            <p className="mt-1 text-sm text-cream/90">Korattur, Chennai · Established {year}</p>
          </figcaption>
        </figure>
      </div>
    </SectionContainer>
  );
}
