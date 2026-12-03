import { requireAdmin } from '@/utils/supabase/admin';
import { adminCollections, type AdminCollection, type AdminRecord } from '@/lib/admin-content';
import { CollectionEditor } from './CollectionEditor';

export async function CollectionPage({ collection, page }: { collection: AdminCollection; page?: string }) {
  const client = await requireAdmin();
  const pageNumber = Math.min(10000, Math.max(1, Number.parseInt(page ?? '', 10) || 1));
  const offset = (pageNumber - 1) * 50;
  const { fields, label } = adminCollections[collection];
  const needsCategories = fields.some(({ key }) => key === 'category_id');
  const needsServices = fields.some(({ key }) => key === 'service_id');

  const [records, categories, services] = await Promise.all([
    client.from(collection).select('*', { count: 'exact' }).order('display_order').order('id').range(offset, offset + 49),
    needsCategories ? client.from('categories').select('id,name').order('name') : null,
    needsServices ? client.from('services').select('id,name').order('name') : null,
  ]);

  if (records.error || categories?.error || services?.error) {
    return <p role="alert">The {label.toLowerCase()} could not be loaded. Refresh to try again.</p>;
  }

  const options = {
    category_id: categories?.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [],
    service_id: services?.data?.map(({ id, name }) => ({ value: id, label: name })) ?? [],
  };
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <h1 className="font-serif text-3xl font-bold">{label}</h1>
      <CollectionEditor collection={collection} records={records.data as AdminRecord[]} options={options} key={pageNumber} />
      <nav className="flex items-center gap-5 text-sm text-wine" aria-label="Record pages">
        {pageNumber > 1 && <a href={'?page=' + (pageNumber - 1)}>Previous</a>}
        <span>Page {pageNumber}</span>
        {(records.count ?? 0) > offset + 50 && <a href={'?page=' + (pageNumber + 1)}>Next</a>}
      </nav>
    </section>
  );
}
