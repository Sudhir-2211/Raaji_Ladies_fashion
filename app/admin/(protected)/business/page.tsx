import { EditorialEditor } from '@/components/admin/EditorialEditor';
import { contentDefaults, mergeContent, type ContentKey, type EditableValue } from '@/data/editorial';
import { requireAdmin } from '@/utils/supabase/admin';

export default async function BusinessPage() {
  const client = await requireAdmin();
  const keys = Object.keys(contentDefaults) as ContentKey[];
  const { data, error } = await client.from('site_content').select('id,content,updated_at').in('id', keys);
  if (error) return <p role="alert">Business content could not be loaded. Refresh to try again.</p>;
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <h1 className="font-serif text-3xl font-bold">Website Content</h1>
      {keys.map((id) => {
        const row = data?.find((entry) => entry.id === id);
        const initial = mergeContent(contentDefaults[id], row?.content) as EditableValue;
        return <EditorialEditor key={id} id={id} initial={initial} initialUpdated={row?.updated_at ?? null} />;
      })}
    </section>
  );
}
