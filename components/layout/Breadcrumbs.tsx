import Link from 'next/link';
import { publicPages, siteOrigin, type PublicPage } from '@/lib/seo';
import { StructuredData } from './StructuredData';

export function Breadcrumbs({ path }: { path: Exclude<PublicPage, '/'> }) {
  const label = publicPages[path].label;
  const origin = siteOrigin();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-charcoal-muted">
        <ol className="flex items-center gap-2">
          <li><Link href="/" className="text-wine hover:underline">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{label}</li>
        </ol>
      </nav>
      {origin && <StructuredData data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
          { '@type': 'ListItem', position: 2, name: label, item: origin + path },
        ],
      }} />}
    </div>
  );
}
