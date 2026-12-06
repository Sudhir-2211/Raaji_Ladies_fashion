import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import { SectionContainer } from './SectionContainer';

export type JumpLink = { label: string; href: string; serviceCategoryId?: string };

export function EditorialPageHero({ eyebrow, title, introduction, jumpLinks, children }: {
  eyebrow: string;
  title: string;
  introduction: string;
  jumpLinks?: JumpLink[];
  children?: ReactNode;
}) {
  const hasJumpLinks = Boolean(jumpLinks?.length);

  return (
    <SectionContainer padding="none" className="border-b border-rose-soft bg-linear-to-br from-cream via-cream to-blush py-10 sm:py-14 lg:py-16">
      <div className={hasJumpLinks ? 'grid items-end gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,0.42fr)] md:gap-10' : 'max-w-4xl'}>
        <div>
          <p className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.16em] text-rose uppercase">
            <span aria-hidden="true" className="h-px w-8 shrink-0 bg-rose" />
            {eyebrow}
          </p>
          <h1 className="max-w-4xl text-4xl leading-[1.12] font-medium tracking-tight text-charcoal sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-light sm:text-lg">{introduction}</p>
          {children && <div className="mt-6 text-sm leading-relaxed text-charcoal-muted">{children}</div>}
        </div>
        {hasJumpLinks && (
          <nav aria-label="On this page" className="grid grid-cols-2 gap-x-4 border-y border-rose-soft sm:flex sm:flex-wrap md:flex-col md:border-l md:pl-5">
            {jumpLinks?.map((link) => (
              <Link key={link.href} href={link.href} data-service-category={link.serviceCategoryId}
                data-service-action={link.serviceCategoryId ? 'jump_to_category' : undefined}
                className="group flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-semibold text-wine underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-wine sm:pr-4 md:border-b md:border-rose-soft/70 md:last:border-b-0">
                {link.label}
                <ArrowDown aria-hidden="true" className="size-4 shrink-0 opacity-65 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </nav>
        )}
      </div>
    </SectionContainer>
  );
}
