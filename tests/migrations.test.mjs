import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';

test('migration chain preserves content and limits database access to the intended roles', async (t) => {
  const db = await PGlite.create({ extensions: { uuid_ossp } });
  t.after(() => db.close());

  await db.exec(
    "CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;" +
    "CREATE SCHEMA auth; CREATE SCHEMA storage;" +
    "CREATE TABLE auth.users (id uuid PRIMARY KEY);" +
    "CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;" +
    "CREATE TABLE storage.buckets (id text PRIMARY KEY, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);" +
    "CREATE TABLE storage.objects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text);" +
    "ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;" +
    "GRANT USAGE ON SCHEMA public, auth, storage TO anon, authenticated, service_role;" +
    "GRANT ALL ON storage.objects TO anon, authenticated, service_role;" +
    "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;"
  );

  const directory = new URL('../supabase/migrations/', import.meta.url);
  const names = (await readdir(directory)).sort();
  const migrations = await Promise.all(names.map((name) => readFile(new URL(name, directory), 'utf8')));
  for (const [index, migration] of migrations.entries()) {
    try {
      await db.exec(migration);
    } catch (error) {
      throw new Error('Failed migration ' + names[index] + ': ' + error.message, { cause: error });
    }
  }

  const owner = 'a1111111-1111-1111-1111-111111111111';
  const visitor = 'b2222222-2222-2222-2222-222222222222';
  const mobileKey = 'mobile:' + 'a'.repeat(64);
  const branch = '99999999-9999-9999-9999-999999999991';
  const rowCount = async (sql, values = []) => (await db.query(sql, values)).rows.length;
  const query = (sql, values = []) => db.query(sql, values);
  const role = async (name, user = '') => {
    await db.exec('RESET ROLE; SET ROLE ' + name);
    await db.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [user]);
  };

  assert.equal(await rowCount('SELECT id FROM categories WHERE show_on_home AND is_active'), 4);
  assert.equal(await rowCount("SELECT id FROM gallery_items WHERE is_active AND fabric IS NULL AND occasion IS NULL"), 173);
  assert.equal(await rowCount("SELECT id FROM gallery_items WHERE is_active AND image_url NOT LIKE '/images/%'"), 0);
  assert.equal(await rowCount('SELECT id FROM site_content'), 4);
  assert.equal(await rowCount("SELECT id FROM prices WHERE price_text LIKE '%₹%'"), 10);
  assert.equal(await rowCount('SELECT id FROM services s WHERE is_active AND NOT EXISTS (SELECT 1 FROM prices p WHERE p.service_id = s.id)'), 0);

  await query('INSERT INTO auth.users VALUES ($1), ($2)', [owner, visitor]);
  await query('INSERT INTO website_admins (user_id) VALUES ($1)', [owner]);
  await query("UPDATE site_content SET content = content || '{\"tagline\":\"Administrator edit\"}' WHERE id = 'site_config'");
  await query("UPDATE categories SET description = 'Administrator edit' WHERE slug = 'bridal'");
  await query("UPDATE gallery_items SET fabric = 'Linen' WHERE sample_code = 'BR-101'");
  await query('INSERT INTO enquiries (name, mobile, description, validated_submission) VALUES ($1,$2,$3,false)',
    ['Legacy enquiry', 'old number', 'Old format']);
  for (const migration of migrations.slice(-3)) await db.exec(migration);
  assert.equal(await rowCount("SELECT id FROM categories WHERE description = 'Administrator edit'"), 1);
  assert.equal(await rowCount("SELECT id FROM gallery_items WHERE sample_code = 'BR-101' AND fabric = 'Linen'"), 1);
  assert.equal(await rowCount("SELECT id FROM site_content WHERE content->>'tagline' = 'Administrator edit'"), 1);

  await role('anon');
  assert.equal(await rowCount('SELECT id FROM branches WHERE is_active'), 2);
  await assert.rejects(query('SELECT name FROM enquiries'), { code: '42501' });
  await assert.rejects(query("INSERT INTO enquiries(name,mobile,description) VALUES('Test','9000000000','Automated enquiry')"),
    { code: '42501' });
  await assert.rejects(query('SELECT submit_website_enquiry($1,$2,$3,$4,$5,$6)',
    ['Enquiry Test', '9000000000', 'Please share stitching guidance.', branch, mobileKey, null]), { code: '42501' });

  await role('authenticated', visitor);
  assert.equal(await rowCount('SELECT id FROM enquiries'), 0);
  assert.equal(await rowCount("UPDATE categories SET name = 'Visitor edit' WHERE slug = 'bridal' RETURNING id"), 0);
  await assert.rejects(query('INSERT INTO website_admins (user_id) VALUES ($1)', [visitor]), { code: '42501' });
  await assert.rejects(query("INSERT INTO storage.objects(bucket_id,name) VALUES('website-images','gallery/a.jpg')"), { code: '42501' });

  await role('service_role');
  const input = ['Enquiry Test', '9000000000', 'Please share stitching guidance.', branch, mobileKey, null];
  await assert.rejects(query('SELECT submit_website_enquiry($1,$2,$3,$4,$5,$6)', [...input.slice(0,3), visitor, mobileKey, null]), { code: '22023' });
  await assert.rejects(query('SELECT submit_website_enquiry($1,$2,$3,$4,$5,$6)', [input[0], input[1], 'short', branch, mobileKey, null]), { code: '23514' });
  for (let index = 0; index < 3; index++) await query('SELECT submit_website_enquiry($1,$2,$3,$4,$5,$6)', input);
  await assert.rejects(query('SELECT submit_website_enquiry($1,$2,$3,$4,$5,$6)', input), { code: 'P0001' });
  assert.equal(await rowCount("SELECT id FROM enquiries WHERE branch_id = $1 AND status = 'new'", [branch]), 3);

  await role('authenticated', owner);
  assert.equal(await rowCount("UPDATE prices SET price_text = '₹400–₹900' WHERE name = 'Shirt stitching (example)' RETURNING id"), 1);
  assert.equal(await rowCount('SELECT id FROM enquiries'), 4);
  assert.equal(await rowCount("UPDATE enquiries SET status = 'contacted' WHERE name = 'Legacy enquiry' RETURNING id"), 1);
  assert.equal(await rowCount("DELETE FROM enquiries WHERE name = 'Enquiry Test' RETURNING id"), 3);
  assert.equal(await rowCount("UPDATE categories SET is_active = false WHERE slug = 'bridal' RETURNING id"), 1);
  const imagePath = 'gallery/a1111111-1111-1111-1111-111111111111.jpg';
  await query("INSERT INTO storage.objects (bucket_id,name) VALUES ('website-images',$1)", [imagePath]);
  await assert.rejects(query("INSERT INTO storage.objects(bucket_id,name) VALUES('website-images','gallery/example.svg')"), { code: '42501' });
  assert.equal(await rowCount("DELETE FROM storage.objects WHERE name = $1 RETURNING id", [imagePath]), 1);

  await role('anon');
  assert.equal(await rowCount("SELECT id FROM gallery_items WHERE sample_code = 'BR-101'"), 0);
});
