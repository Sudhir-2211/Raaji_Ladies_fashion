import { CollectionPage } from '@/components/admin/CollectionPage';

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  return <CollectionPage collection="services" page={page} />;
}
