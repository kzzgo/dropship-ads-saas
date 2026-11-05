-- 0011: perfil público (business card) + bucket de avatares. Idempotente.

-- citext vive en el schema extensions (ver 0012 para instalaciones que ya lo tenían en public).
create schema if not exists extensions;
create extension if not exists citext with schema extensions;

alter table public.profiles add column if not exists username extensions.citext;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists website text;
alter table public.profiles add column if not exists store_url text;
alter table public.profiles add column if not exists socials jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists avatar_path text;

alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles
  add constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,30}$');

alter table public.profiles drop constraint if exists profiles_bio_len;
alter table public.profiles
  add constraint profiles_bio_len check (char_length(bio) <= 280);

alter table public.profiles drop constraint if exists profiles_socials_object;
alter table public.profiles
  add constraint profiles_socials_object check (jsonb_typeof(socials) = 'object');

create unique index if not exists profiles_username_key
  on public.profiles (username) where username is not null;

-- Policies de profiles (recreadas con (select auth.uid()), como en 0010).
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  as permissive for select
  using (((select auth.uid()) = id));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  as permissive for update
  using (((select auth.uid()) = id))
  with check (((select auth.uid()) = id));

-- Storage: bucket público de avatares.
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types'
  ) then
    update storage.buckets
      set file_size_limit = 2097152,
          allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp']
      where id = 'avatars';
  end if;
end $$;

drop policy if exists "avatars_select_public" on storage.objects;
create policy "avatars_select_public" on storage.objects
  as permissive for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own" on storage.objects
  as permissive for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own" on storage.objects
  as permissive for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own" on storage.objects
  as permissive for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
