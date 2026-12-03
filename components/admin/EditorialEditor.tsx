"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { contentDefaults, type ContentKey, type EditableValue } from '@/data/editorial';
import { saveEditorial } from '@/app/admin/actions/editorial';

const titles = {
  site_config: 'Business information and statistics',
  home: 'Homepage',
  about: 'About page and team',
  editorial: 'Supporting page content',
};
const labels: Record<string, string> = {
  since: 'Established year', customerCount: 'Verified happy customers',
  announcement_active: 'Show announcement', heroImageAlt: 'Hero image alt text',
  photoUrl: 'Photo path', faqPreparation: 'FAQ preparation checklist',
};

function fieldLabel(key: string) {
  if (labels[key]) return labels[key];
  const text = key.replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_', ' ');
  return text.slice(0, 1).toUpperCase() + text.slice(1).toLowerCase();
}

function blank(value: EditableValue): EditableValue {
  if (typeof value === 'string') return '';
  if (typeof value === 'boolean') return false;
  if (Array.isArray(value)) return [];
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, blank(child)]));
}

function Fields({ name, value, template, change }: {
  name: string;
  value: EditableValue;
  template: EditableValue;
  change: (value: EditableValue) => void;
}) {
  const label = fieldLabel(name);
  if (typeof value === 'string') return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{label}</span>
      <textarea rows={value.length > 100 ? 3 : 1} maxLength={2500} value={value}
        onChange={(event) => change(event.target.value)} className="block w-full rounded-md border border-rose-soft p-2 text-base" />
    </label>
  );
  if (typeof value === 'boolean') return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={value} onChange={(event) => change(event.target.checked)} />{label}
    </label>
  );
  if (Array.isArray(value) && Array.isArray(template)) {
    const prototype = template[0];
    return (
      <fieldset className="space-y-3 rounded-lg border border-rose-soft p-3">
        <legend className="px-1 text-sm font-semibold">{label}</legend>
        {value.map((item, index) => (
          <div key={index} className="space-y-3 rounded-md border border-rose-soft bg-cream/30 p-3">
            <Fields name={'Item ' + (index + 1)} value={item} template={prototype} change={(child) =>
              change(value.map((entry, i) => i === index ? child : entry))} />
            <div className="flex flex-wrap gap-3 text-sm text-wine">
              {index > 0 && <button type="button" onClick={() => {
                const next = [...value];
                [next[index], next[index - 1]] = [next[index - 1], next[index]];
                change(next);
              }}>Move up</button>}
              <button type="button" onClick={() => change(value.filter((_, i) => i !== index))}>Remove</button>
            </div>
          </div>
        ))}
        <button type="button" disabled={value.length >= 25} className="text-sm text-wine" onClick={() =>
          change([...value, blank(prototype)])}>Add item</button>
      </fieldset>
    );
  }
  if (typeof value === 'object' && !Array.isArray(value) && typeof template === 'object' && !Array.isArray(template)) {
    return <div className="space-y-3">
      {Object.entries(value).map(([key, child]) => <Fields key={key} name={key} value={child} template={template[key]}
        change={(next) => change({ ...value, [key]: next })} />)}
    </div>;
  }
  return null;
}

export function EditorialEditor({ id, initial, initialUpdated }: {
  id: ContentKey;
  initial: EditableValue;
  initialUpdated: string | null;
}) {
  const [value, setValue] = useState(initial);
  const [updatedAt, setUpdatedAt] = useState(initialUpdated);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <details className="rounded-xl border border-rose-soft bg-white p-4 sm:p-6">
      <summary className="cursor-pointer font-serif text-lg font-semibold">{titles[id]}</summary>
      <form className="mt-5 space-y-4" onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        try {
          const result = await saveEditorial(id, value, updatedAt);
          setStatus(result.error ?? 'Saved and published.');
          setUpdatedAt(result.updatedAt);
        } catch {
          setStatus('This section could not be saved.');
        } finally {
          setBusy(false);
        }
      }}>
        <fieldset disabled={busy}>
          <Fields name={titles[id]} value={value} template={contentDefaults[id] as EditableValue} change={setValue} />
        </fieldset>
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
        {status && <p role="status">{status}</p>}
      </form>
    </details>
  );
}
