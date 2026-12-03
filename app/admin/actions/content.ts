'use server';

import { randomUUID } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/utils/supabase/admin';
import { publicContentTag } from '@/utils/supabase/public-content';
import { adminCollections, type AdminCollection } from '@/lib/admin-content';
import { indianMobile, mapsLink } from '@/lib/branch-links';
import { uuidPattern } from '@/lib/enquiries';

const bucket = 'website-images';

function imagePath(value: string) {
  if (/^\/images\/(?!\/)/.test(value) && !value.includes('..') && !value.includes('\\')) return true;
  try {
    const url = new URL(value);
    return url.origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').origin &&
      url.pathname.startsWith('/storage/v1/object/public/website-images/') &&
      !url.username && !url.password;
  } catch {
    return false;
  }
}

function managedFile(value: unknown) {
  if (typeof value !== 'string' || !imagePath(value) || value.startsWith('/')) return null;
  return decodeURIComponent(new URL(value).pathname.split('/website-images/')[1] ?? '');
}

async function uploadImage(client: Awaited<ReturnType<typeof requireAdmin>>, image: File) {
  const bytes = new Uint8Array(await image.arrayBuffer());
  const signature = (offset: number, expected: number[]) => expected.every((byte, index) => byte === bytes[offset + index]);
  const type = signature(0, [255, 216, 255]) ? { ext: 'jpg', mime: 'image/jpeg' }
    : signature(0, [137, 80, 78, 71, 13, 10, 26, 10]) ? { ext: 'png', mime: 'image/png' }
    : signature(0, [82, 73, 70, 70]) && signature(8, [87, 69, 66, 80]) ? { ext: 'webp', mime: 'image/webp' }
    : null;
  if (!type || type.mime !== image.type) return null;
  const path = 'gallery/' + randomUUID() + '.' + type.ext;
  const { error } = await client.storage.from(bucket).upload(path, bytes, { contentType: type.mime, upsert: false, cacheControl: '31536000' });
  return error ? null : { path, url: client.storage.from(bucket).getPublicUrl(path).data.publicUrl };
}

export async function saveCollection(table: AdminCollection, form: FormData) {
  const client = await requireAdmin();
  if (!Object.hasOwn(adminCollections, table)) return { error: 'Unknown content collection.' };

  const id = form.get('id');
  const updated = form.get('updated_at');
  if (typeof id !== 'string' || (id && (!uuidPattern.test(id) || typeof updated !== 'string' || !Number.isFinite(Date.parse(updated))))) {
    return { error: 'Invalid record.' };
  }

  const values: Record<string, unknown> = {};
  const fields = adminCollections[table].fields;
  for (const field of fields) {
    const { key, kind, label, required } = field;
    const input = form.get(key);
    const value = typeof input === 'string' ? input.trim() : '';
    const file = form.get('upload');
    if (required && !value && !(kind === 'image' && file instanceof File && file.size)) return { error: label + ' is required.' };
    if (value.length > 8000) return { error: label + ' is too long.' };

    if (kind === 'checkbox') values[key] = value === 'on';
    else if (kind === 'number') {
      const number = value ? Number(value) : key === 'home_position' ? null : 0;
      if (number !== null && (!Number.isInteger(number) || number < 0 || number > 100000 ||
        (key === 'home_position' && (number < 1 || number > 4)))) return { error: label + ' is invalid.' };
      values[key] = number;
    } else if (kind === 'list') values[key] = value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    else if (kind === 'select') {
      const options = 'options' in field ? field.options : undefined;
      if (value && (options ? !options.some((item) => item.value === value) : !uuidPattern.test(value))) {
        return { error: 'Choose a valid ' + label.toLowerCase() + '.' };
      }
      values[key] = value || null;
    } else {
      if (key === 'slug' && value && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return { error: 'Use lowercase letters, numbers and hyphens in the slug.' };
      if (key === 'gallery_link' && value && !/^\/gallery(?:\?category=[a-z0-9-]+)?$/.test(value)) return { error: 'Enter a valid gallery link.' };
      if (kind === 'image' && value && !imagePath(value)) return { error: 'Use a local image path or an image from the website storage bucket.' };
      if ((key === 'phone' || key === 'whatsapp') && value && !indianMobile(value)) return { error: 'Enter a valid Indian mobile number.' };
      if (key === 'google_maps_url' && value && !mapsLink(value)) return { error: 'Enter a valid Google Maps link.' };
      values[key] = (key === 'phone' || key === 'whatsapp') && value ? '+91' + indianMobile(value) : value || null;
    }
  }

  if (values.show_on_home && values.home_position === null) return { error: 'Choose a homepage position between 1 and 4.' };
  const image = form.get('upload');
  let uploaded: { path: string; url: string } | null = null;
  if (image instanceof File && image.size) {
    if (!fields.some((field) => field.kind === 'image') || image.size > 4 * 1024 * 1024) {
      return { error: 'Choose a JPEG, PNG or WebP image of 4 MB or less.' };
    }
    uploaded = await uploadImage(client, image);
    if (!uploaded) return { error: 'Image upload failed. Check that the file is a JPEG, PNG or WebP image.' };
    values.image_url = uploaded.url;
  }

  const query = client.from(table);
  const result = id
    ? await query.update(values).eq('id', id).eq('updated_at', updated as string).select('id').maybeSingle()
    : await query.insert(values).select('id').single();

  if (!result.data || result.error) {
    if (uploaded) await client.storage.from(bucket).remove([uploaded.path]);
    return { error: result.error ? 'The record could not be saved. Check for a duplicate slug or conflicting homepage position.' : 'This record changed. Reload and try again.' };
  }

  revalidateTag(publicContentTag);
  return { error: null };
}

export async function deleteCollection(table: AdminCollection, id: string, updated: string) {
  const client = await requireAdmin();
  if (!Object.hasOwn(adminCollections, table) || !uuidPattern.test(id) || !Number.isFinite(Date.parse(updated))) return { error: 'Invalid record.' };
  const { data, error } = await client.from(table).delete().eq('id', id).eq('updated_at', updated).select('id').maybeSingle();
  if (error || !data) return { error: 'The record changed or could not be deleted. Reload and try again.' };
  revalidateTag(publicContentTag);
  return { error: null };
}

export async function deleteUnusedImage(value: string) {
  const client = await requireAdmin();
  const path = managedFile(value);
  if (!path?.startsWith('gallery/')) return { error: 'This image cannot be removed from storage here.' };
  const results = await Promise.all(['gallery_items', 'categories', 'services'].map((table) =>
    client.from(table).select('id', { count: 'exact', head: true }).eq('image_url', value)));
  if (results.some(({ error, count }) => error || count !== 0)) return { error: 'This image is still in use or could not be checked.' };
  const { error } = await client.storage.from(bucket).remove([path]);
  return { error: error ? 'The image could not be removed from storage.' : null };
}

export async function reviewEnquiry(id: string, status: 'new' | 'contacted' | 'completed' | 'delete') {
  const client = await requireAdmin();
  if (!uuidPattern.test(id) || !['new', 'contacted', 'completed', 'delete'].includes(status)) return false;
  const table = client.from('enquiries');
  const query = status === 'delete' ? table.delete() : table.update({ status });
  const { data, error } = await query.eq('id', id).select('id').maybeSingle();
  return !error && Boolean(data);
}
