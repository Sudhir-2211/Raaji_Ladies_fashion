'use server';

import { revalidateTag } from 'next/cache';
import { contentDefaults, mergeContent, type ContentKey } from '@/data/editorial';
import { requireAdmin } from '@/utils/supabase/admin';
import { publicContentTag } from '@/utils/supabase/public-content';

function validValue(template: unknown, value: unknown, key = ''): boolean {
  if (typeof template === 'boolean') return typeof value === 'boolean';
  if (typeof template === 'string') {
    if (typeof value !== 'string' || value.length > 2500 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) return false;
    if (key === 'since') return /^(19|20)\d{2}$/.test(value);
    if (key === 'customerCount') return /^[\d,.]+\+?$/.test(value);
    if (key === 'heroImage' || key === 'photoUrl') {
      return (!value && key === 'photoUrl') || (/^\/images\/[a-z0-9 _/.-]+\.(jpg|jpeg|png|webp|avif)$/i.test(value) && !value.includes('..'));
    }
    if (['linkedin', 'instagram'].includes(key)) {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password &&
          (url.hostname === key + '.com' || url.hostname === 'www.' + key + '.com');
      } catch {
        return false;
      }
    }
    return true;
  }
  if (Array.isArray(template)) {
    return Array.isArray(value) && value.length <= 25 && value.every((item) => validValue(template[0], item));
  }
  if (!template || typeof template !== 'object' || !value || typeof value !== 'object' || Array.isArray(value)) return false;
  const fields = Object.entries(template);
  const record = value as Record<string, unknown>;
  return Object.keys(record).length === fields.length && fields.every(([name, child]) => validValue(child, record[name], name));
}

export async function saveEditorial(key: ContentKey, content: unknown, updatedAt: string | null) {
  const client = await requireAdmin();
  if (!Object.hasOwn(contentDefaults, key) || !validValue(contentDefaults[key], content)) {
    return { error: 'Check the fields and image or profile URLs before saving.', updatedAt };
  }

  const records = client.from('site_content');
  const current = await records.select('content,updated_at').eq('id', key).maybeSingle();
  if (current.error || (current.data?.updated_at ?? null) !== updatedAt) {
    return { error: 'This section changed. Reload before editing it.', updatedAt };
  }
  const values = { content: { ...current.data?.content, ...mergeContent(contentDefaults[key], content) } };
  const result = updatedAt
    ? await records.update(values).eq('id', key).eq('updated_at', updatedAt).select('updated_at').maybeSingle()
    : await records.insert({ id: key, title: key, ...values }).select('updated_at').maybeSingle();
  if (result.error || !result.data) return { error: 'This section could not be saved. Reload and try again.', updatedAt };
  revalidateTag(publicContentTag);
  return { error: null, updatedAt: result.data.updated_at as string };
}
