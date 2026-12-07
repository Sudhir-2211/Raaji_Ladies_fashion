import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SectionContainer } from '@/components/layout/SectionContainer';
import { getPriceGuide } from '@/lib/public-catalogue';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/price-guide');

export default async function PriceGuidePage() {
  const prices = await getPriceGuide();
  return (
    <>
      <Breadcrumbs path="/price-guide" />
      <SectionContainer padding="sm">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-4xl tracking-tight text-charcoal sm:text-6xl">Price Guide</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-charcoal-light">
            These are estimates for <Link href="/services" prefetch={false} className="text-wine underline underline-offset-4">stitching and finishing</Link> fabric you bring. The final quote can vary from the listed range depending on the design, fabric, lining and detailing. We confirm the price at consultation.
          </p>
          <ul aria-label="Tailoring prices" className="mt-8 divide-y divide-rose-soft border-y border-rose-soft">
            {prices.map(({ id, title, amount }) => (
              <li key={id} id={id} className="grid scroll-mt-28 gap-1.5 py-4 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-5">
                <span className="font-serif text-lg">{title}</span>
                <span className="font-semibold text-wine">{amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </SectionContainer>
    </>
  );
}
