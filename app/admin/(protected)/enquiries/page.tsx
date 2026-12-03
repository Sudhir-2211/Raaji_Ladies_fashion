import Link from 'next/link';
import { requireAdmin } from '@/utils/supabase/admin';
import { EnquiriesClient, type EnquiryRecord } from './EnquiriesClient';

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  const client = await requireAdmin();
  const params = await searchParams;
  const status = ['new', 'contacted', 'completed'].includes(params.status ?? '') ? params.status : undefined;
  const page = Math.min(10000, Math.max(1, Number.parseInt(params.page ?? '', 10) || 1));
  const offset = (page - 1) * 30;
  const query = client.from('enquiries').select('id,name,mobile,description,status,branch_name,created_at', { count: 'exact' })
    .order('created_at', { ascending: false }).order('id').range(offset, offset + 29);
  const { data, error, count } = await (status ? query.eq('status', status) : query);
  const href = (next: number) => '?page=' + next + (status ? '&status=' + status : '');
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <h1 className="font-serif text-3xl font-bold">Enquiries</h1>
      <nav aria-label="Enquiry status" className="flex flex-wrap gap-3 text-sm text-wine">
        <Link href="/admin/enquiries" aria-current={!status ? 'page' : undefined}>All</Link>
        {['new', 'contacted', 'completed'].map((value) =>
          <Link key={value} href={'?status=' + value} className="capitalize" aria-current={status === value ? 'page' : undefined}>{value}</Link>)}
      </nav>
      {error ? <p role="alert">Enquiries could not be loaded.</p> :
        <EnquiriesClient key={page + ':' + status} initialData={data as EnquiryRecord[]} />}
      <nav aria-label="Enquiry pages" className="flex items-center gap-4 text-sm text-wine">
        {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
        <span>Page {page}</span>
        {(count ?? 0) > offset + 30 && <Link href={href(page + 1)}>Next</Link>}
      </nav>
    </section>
  );
}
