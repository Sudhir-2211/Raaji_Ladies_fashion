-- Forward-only authorization and enquiry submission for existing installations.
create table if not exists public.website_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table public.website_admins enable row level security;
revoke all on public.website_admins from public, anon, authenticated;
grant select, insert, delete on public.website_admins to service_role;

create or replace function public.is_website_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.website_admins where user_id = (select auth.uid()))
$$;
revoke all on function public.is_website_admin() from public, anon;
grant execute on function public.is_website_admin() to authenticated;

do $$
declare
  content_table text;
  policy_name text;
begin
  foreach content_table in array array['categories', 'services', 'prices', 'gallery_items', 'faqs', 'branches', 'site_content', 'enquiries']
  loop
    policy_name := 'Admin has full access to ' || replace(content_table, '_', ' ');
    execute format('drop policy if exists %I on public.%I', policy_name, content_table);
    execute format('drop policy if exists %I on public.%I', 'Admin has full access to ' || content_table, content_table);
    execute format('drop policy if exists "Website administrators" on public.%I', content_table);
    execute format('create policy "Website administrators" on public.%I for all to authenticated using ((select public.is_website_admin())) with check ((select public.is_website_admin()))', content_table);
  end loop;
end;
$$;

drop policy if exists "Public can view site content" on public.site_content;
alter table public.site_content add column if not exists is_active boolean not null default true;
alter table public.gallery_items add column if not exists alt_text text;
create policy "Public can view site content" on public.site_content
  for select to anon, authenticated using (is_active and id in ('site_config', 'home', 'about', 'editorial'));

-- Gallery items attached to hidden categories must not leak into the unfiltered gallery.
drop policy if exists "Public can view active gallery items" on public.gallery_items;
create policy "Public can view active gallery items" on public.gallery_items
  for select to anon, authenticated using (
    is_active is true and
    (category_id is null or exists (select 1 from public.categories where id = category_id and is_active is true))
  );

drop policy if exists "Admin has full access to website images" on storage.objects;
drop policy if exists "Website administrators manage gallery images" on storage.objects;
create policy "Website administrators manage gallery images" on storage.objects
  for all to authenticated
  using (bucket_id = 'website-images' and (select public.is_website_admin()))
  with check (
    bucket_id = 'website-images' and (select public.is_website_admin())
    and name ~ '^gallery/[a-f0-9-]{36}\.(jpg|png|webp)$'
  );
update storage.buckets
set file_size_limit = least(coalesce(file_size_limit, 5242880), 5242880),
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'website-images';

drop policy if exists "Public can insert enquiries" on public.enquiries;
revoke all on public.enquiries from public, anon;
revoke insert on public.enquiries from authenticated;

alter table public.enquiries add column if not exists validated_submission boolean not null default false;
alter table public.enquiries alter column validated_submission set default true;
alter table public.enquiries drop constraint if exists valid_enquiry_payload;
alter table public.enquiries add constraint valid_enquiry_payload check (
  not validated_submission or (
    char_length(trim(name)) between 2 and 100 and mobile ~ '^[6-9][0-9]{9}$'
    and char_length(trim(description)) between 10 and 1500 and branch_name is not null
  )
);

create table if not exists public.enquiry_limits (
  fingerprint text primary key,
  window_started_at timestamptz not null,
  submissions integer not null check (submissions > 0)
);
alter table public.enquiry_limits enable row level security;
revoke all on public.enquiry_limits from public, anon, authenticated;
grant select, insert, update, delete on public.enquiry_limits to service_role;

create or replace function public.submit_website_enquiry(
  p_name text, p_mobile text, p_description text, p_branch_id uuid,
  p_mobile_fingerprint text, p_ip_fingerprint text
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  branch_label text;
  rate_key text;
  request_time timestamptz := clock_timestamp();
  accepted integer;
begin
  if p_mobile_fingerprint is null or p_mobile_fingerprint !~ '^mobile:[a-f0-9]{64}$'
    or (p_ip_fingerprint is not null and p_ip_fingerprint !~ '^ip:[a-f0-9]{64}$') then
    raise exception 'Invalid rate key' using errcode = '22023';
  end if;

  select name into branch_label from public.branches
    where id = p_branch_id and is_active is true
      and name !~* 'anna nagar'
      and regexp_replace(phone, '[ ()-]', '', 'g') ~ '^(\+?91)?[6-9][0-9]{9}$'
    for share;
  if not found then
    raise exception 'Invalid branch' using errcode = '22023';
  end if;

  foreach rate_key in array array[p_mobile_fingerprint, p_ip_fingerprint] loop
    if rate_key is null then continue; end if;
    insert into public.enquiry_limits as limits (fingerprint, window_started_at, submissions)
      values (rate_key, request_time, 1)
    on conflict (fingerprint) do update set
      submissions = case when limits.window_started_at <= request_time - interval '1 hour'
                          then 1 else limits.submissions + 1 end,
      window_started_at = case when limits.window_started_at <= request_time - interval '1 hour'
                               then request_time else limits.window_started_at end
    returning submissions into accepted;
    if accepted > (case when rate_key like 'mobile:%' then 3 else 10 end) then
      raise exception 'Submission limit reached' using errcode = 'P0001';
    end if;
  end loop;

  insert into public.enquiries (name, mobile, description, branch_id, branch_name)
    values (p_name, p_mobile, p_description, p_branch_id, branch_label);
end;
$$;
revoke all on function public.submit_website_enquiry(text,text,text,uuid,text,text) from public, anon, authenticated;
grant execute on function public.submit_website_enquiry(text,text,text,uuid,text,text) to service_role;

create index if not exists gallery_public_order_idx on public.gallery_items (display_order, id) where is_active is true;
create index if not exists gallery_category_idx on public.gallery_items (category_id);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
