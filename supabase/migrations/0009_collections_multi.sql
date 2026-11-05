-- 0009_collections_multi.sql — colecciones reales (apps/web/src/lib/data/collections.ts).
--  * Un ad puede estar en varias colecciones del mismo usuario (antes unique(user_id, ad_id)).
--  * Nombre único por usuario (sin distinguir mayúsculas) y updated_at.
--  * RLS: saved_ads solo puede apuntar a colecciones propias.

alter table public.saved_ads drop constraint if exists saved_ads_user_id_ad_id_key;
create unique index if not exists saved_ads_user_collection_ad_key
  on public.saved_ads (user_id, collection_id, ad_id);
create index if not exists saved_ads_collection_idx on public.saved_ads (collection_id);

alter table public.collections add column if not exists updated_at timestamptz not null default now();
create unique index if not exists collections_user_name_key
  on public.collections (user_id, lower(name));
alter table public.collections drop constraint if exists collections_name_len;
alter table public.collections add constraint collections_name_len
  check (char_length(btrim(name)) between 1 and 60);

drop trigger if exists collections_set_updated_at on public.collections;
create trigger collections_set_updated_at
  before update on public.collections
  for each row execute function public.handle_updated_at();

drop policy if exists saved_ads_own on public.saved_ads;
create policy saved_ads_own on public.saved_ads for all
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      collection_id is null
      or exists (
        select 1 from public.collections c
        where c.id = collection_id and c.user_id = auth.uid()
      )
    )
  );
