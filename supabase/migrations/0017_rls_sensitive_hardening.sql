-- 0017: endurecer privilegios de las tablas sensibles. Idempotente (se puede aplicar N veces).
--
-- Los writes de estas tablas van todos por service_role (createServiceClient / upsert_shopify_store);
-- el cliente PostgREST (authenticated/anon) ya no necesita escribir, así que se revoca en vez de
-- confiar en policies o en GRANTs por columna (que dejarían un agujero residual).
--   generations      : authenticated solo SELECT (propias). INSERT/UPDATE/DELETE → service_role.
--   shopify_stores   : authenticated solo SELECT por columnas (sin token). Writes → service_role.
--   user_api_keys    : ningún privilegio para anon/authenticated (todo por service_role).
--   subscriptions    : sin writes para anon/authenticated (ya los bloqueaba RLS; ahora también el GRANT).
--   storage          : bucket `generations` privado (50 MB, solo png/jpeg/webp/mp4/webm) con UNA policy:
--                      SELECT own por prefijo <uid>/ (si existe storage). La app sube/firma con service_role,
--                      así que NO hay policies INSERT/UPDATE/DELETE para authenticated (se eliminan si existían).
-- ORDEN: desplegar PRIMERO el código de la app y DESPUÉS aplicar esta migración
-- (INSERT/UPDATE de generations por service client; si va antes, POST /api/generator/runs da 500).

-- ---------------------------------------------------------------------------
-- generations
-- ---------------------------------------------------------------------------
revoke all on table public.generations from anon, authenticated;
-- Tabla completa: no hay ciphertext/secretos y GET runs/[id] hace select('*').
grant select on table public.generations to authenticated;
grant select, insert, update, delete on table public.generations to service_role;

drop policy if exists "generations_insert_own" on public.generations;
drop policy if exists "generations_update_own" on public.generations;
drop policy if exists "generations_delete_own" on public.generations;
-- generations_select_own (0003/0010) se mantiene.

-- ---------------------------------------------------------------------------
-- shopify_stores (el SELECT por columnas de 0004 se re-afirma; ciphertext/iv NO legibles)
-- ---------------------------------------------------------------------------
revoke insert, update, delete on table public.shopify_stores from anon, authenticated;
revoke select on table public.shopify_stores from anon;
grant select (
  id, user_id, shop_domain, scopes, key_version,
  installed_at, uninstalled_at, created_at, updated_at
) on table public.shopify_stores to authenticated;
grant select, insert, update, delete on table public.shopify_stores to service_role;

drop policy if exists "shopify_stores_insert_own" on public.shopify_stores;
drop policy if exists "shopify_stores_update_own" on public.shopify_stores;
drop policy if exists "shopify_stores_delete_own" on public.shopify_stores;
-- shopify_stores_select_own se mantiene.

-- ---------------------------------------------------------------------------
-- user_api_keys: solo service_role (ciphertext/iv/last4 nunca por PostgREST)
-- ---------------------------------------------------------------------------
revoke all on table public.user_api_keys from anon, authenticated;
grant select, insert, update, delete on table public.user_api_keys to service_role;

drop policy if exists "user_api_keys_select_own" on public.user_api_keys;
drop policy if exists "user_api_keys_insert_own" on public.user_api_keys;
drop policy if exists "user_api_keys_update_own" on public.user_api_keys;
drop policy if exists "user_api_keys_delete_own" on public.user_api_keys;

-- ---------------------------------------------------------------------------
-- subscriptions: Supabase concede ALL por defecto; la policy solo permite SELECT own.
-- Se revoca la escritura también a nivel de GRANT (los cambios de plan van por service_role).
-- ---------------------------------------------------------------------------
revoke insert, update, delete on table public.subscriptions from anon, authenticated;
grant select, insert, update, delete on table public.subscriptions to service_role;

-- ---------------------------------------------------------------------------
-- Storage: bucket privado `generations` + policy SELECT limitada a <uid>/...
-- Protegido: no hace nada si no existe el schema/tablas/función de storage (Postgres plano).
-- service_role bypassa RLS (la app sube y firma con el service client).
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is null
     or to_regclass('storage.objects') is null
     or to_regprocedure('storage.foldername(text)') is null then
    raise notice '0017: storage no disponible; se omite el bucket generations';
    return;
  end if;

  insert into storage.buckets (id, name, public)
  values ('generations', 'generations', false)
  on conflict (id) do nothing;
  -- Si el bucket ya existía (p.ej. creado a mano en el dashboard) fuerza privado.
  update storage.buckets set public = false where id = 'generations' and public is distinct from false;

  -- Límites (como 0011 con avatars): 50 MB para cubrir vídeo; solo los tipos que guarda storage.ts.
  -- Se aplican tanto si el bucket es nuevo como si ya existía.
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types'
  ) then
    update storage.buckets
      set file_size_limit = 52428800,
          allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm']
      where id = 'generations';
  end if;

  -- Solo SELECT own. Escritura: service_role (bypassa RLS).
  drop policy if exists "generations_objects_select_own" on storage.objects;
  create policy "generations_objects_select_own" on storage.objects
    for select to authenticated
    using (bucket_id = 'generations' and (storage.foldername(name))[1] = (select auth.uid())::text);

  drop policy if exists "generations_objects_insert_own" on storage.objects;
  drop policy if exists "generations_objects_update_own" on storage.objects;
  drop policy if exists "generations_objects_delete_own" on storage.objects;
end $$;
