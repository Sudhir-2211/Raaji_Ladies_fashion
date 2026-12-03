"use client";

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { adminCollections, type AdminCollection, type AdminField, type AdminRecord } from '@/lib/admin-content';
import { deleteCollection, deleteUnusedImage, saveCollection } from '@/app/admin/actions/content';
import { Button } from '@/components/ui/Button';

const inputClass = 'w-full rounded-lg border border-rose-soft bg-white p-2.5 text-base';

function EditorField({ field, record, options }: {
  field: AdminField;
  record: AdminRecord | null;
  options: { value: string; label: string }[];
}) {
  const value = record?.[field.key];
  const text = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  const props = { name: field.key, required: field.required && field.kind !== 'image', className: inputClass };

  if (field.kind === 'checkbox') {
    return <label className="flex items-center gap-2">
      <input name={field.key} type="checkbox" defaultChecked={Boolean(value ?? (field.key === 'is_active'))} /> {field.label}
    </label>;
  }
  return (
    <div>
      <label className="block space-y-1 text-sm font-semibold">
        <span>{field.label}</span>
        {field.kind === 'select' ? (
          <select {...props} defaultValue={text}>
            <option value="">Select</option>
            {text && !options.some(({ value }) => value === text) && <option value={text}>{text}</option>}
            {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        ) : field.kind === 'long' || field.kind === 'list' ? (
          <textarea {...props} rows={4} maxLength={8000} defaultValue={Array.isArray(value) ? value.join('\n') : text} />
        ) : (
          <input {...props} type={field.kind === 'number' ? 'number' : 'text'} defaultValue={text} maxLength={8000} />
        )}
      </label>
      {field.kind === 'image' && (
        <label className="mt-2 block space-y-1 text-sm">
          <span>{field.label.startsWith('Service thumbnail') ? 'Replace service thumbnail' : 'Upload image'} (JPEG, PNG or WebP, up to 4 MB)</span>
          <input name="upload" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full border border-rose-soft p-2" />
        </label>
      )}
    </div>
  );
}

export function CollectionEditor({ collection, records, options }: {
  collection: AdminCollection;
  records: AdminRecord[];
  options: Record<string, { value: string; label: string }[]>;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminRecord | null>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [unusedImage, setUnusedImage] = useState('');
  const { primary, fields } = adminCollections[collection];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      const result = await saveCollection(collection, form);
      if (result.error) setMessage(result.error);
      else {
        const oldImage = editing?.image_url;
        const file = form.get('upload');
        if (typeof oldImage === 'string' && oldImage.includes('/website-images/') &&
          ((file instanceof File && file.size > 0) || oldImage !== form.get('image_url'))) setUnusedImage(oldImage);
        setEditing(undefined);
        setMessage('Saved.');
        router.refresh();
      }
    } catch {
      setMessage('The record could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(record: AdminRecord) {
    if (!window.confirm('Delete this record?')) return;
    setBusy(true);
    try {
      const result = await deleteCollection(collection, record.id, record.updated_at);
      setMessage(result.error ?? 'Deleted.');
      if (!result.error) {
        if (typeof record.image_url === 'string' && record.image_url.includes('/website-images/')) setUnusedImage(record.image_url);
        router.refresh();
      }
    } catch {
      setMessage('The record could not be deleted.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <Button type="button" disabled={busy} onClick={() => { setEditing(null); setMessage(''); }}>Add record</Button>
        <label className="space-y-1 text-sm">
          <span>Filter records on this page</span>
          <input className={inputClass} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      {message && <p role="status" className="rounded-lg bg-blush p-3">{message}</p>}
      {unusedImage && (
        <Button type="button" variant="secondary" disabled={busy} onClick={async () => {
          if (!window.confirm('Delete the unused image from Supabase Storage?')) return;
          setBusy(true);
          try {
            const result = await deleteUnusedImage(unusedImage);
            setMessage(result.error ?? 'Image removed from storage.');
            if (!result.error) setUnusedImage('');
          } catch {
            setMessage('The image could not be removed.');
          } finally {
            setBusy(false);
          }
        }}>Remove unused upload</Button>
      )}
      {editing !== undefined && (
        <form key={editing?.id ?? 'new'} onSubmit={save} className="space-y-4 rounded-xl border border-rose-soft bg-white p-5">
          <h2 className="font-serif text-xl font-bold">{editing ? 'Edit record' : 'New record'}</h2>
          <input type="hidden" name="id" value={editing?.id ?? ''} />
          <input type="hidden" name="updated_at" value={editing?.updated_at ?? ''} />
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => <EditorField key={field.key} field={field} record={editing}
              options={('options' in field ? field.options : undefined) ?? options[field.key] ?? []} />)}
          </fieldset>
          <div className="flex gap-3">
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => setEditing(undefined)}>Cancel</Button>
          </div>
        </form>
      )}
      <ul className="space-y-2">
        {records.filter((record) => String(record[primary] ?? '').toLowerCase().includes(query.toLowerCase())).map((record) => (
          <li key={record.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-soft bg-white px-4 py-3">
            <div className="min-w-0">
              <p className="break-words font-semibold">{String(record[primary] ?? 'Untitled')}</p>
              <p className="text-xs text-charcoal-muted">{record.is_active ? 'Visible' : 'Hidden'} · Order {String(record.display_order ?? 0)}</p>
            </div>
            <div className="flex gap-3 text-sm text-wine">
              <button type="button" disabled={busy} onClick={() => { setEditing(record); setMessage(''); }}>Edit</button>
              <button type="button" disabled={busy} onClick={() => remove(record)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
