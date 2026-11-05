-- 0007_shopify_stores_align.sql
-- Alinea shopify_stores con el resto del monorepo (sin editar 0004, que pudo aplicarse):
--  * user_id -> public.profiles(id) en vez de auth.users(id)
--  * trigger updated_at con public.handle_updated_at() (en vez de set_updated_at)

alter table public.shopify_stores
  drop constraint if exists shopify_stores_user_id_fkey;
alter table public.shopify_stores
  add constraint shopify_stores_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

drop trigger if exists shopify_stores_set_updated_at on public.shopify_stores;
create trigger shopify_stores_set_updated_at
  before update on public.shopify_stores
  for each row execute function public.handle_updated_at();

-- Upsert atómico de instalación: no reasigna una tienda activa de otro usuario.
-- Devuelve el id de la fila, o NULL si la tienda pertenece a otro usuario activo (→ 409).
create or replace function public.upsert_shopify_store(
  p_user_id uuid,
  p_shop_domain text,
  p_ciphertext bytea,
  p_iv bytea,
  p_key_version int,
  p_scopes text
) returns uuid
language sql
security definer
set search_path = public
as $$
  insert into public.shopify_stores as s
    (user_id, shop_domain, access_token_ciphertext, access_token_iv, key_version, scopes, installed_at, uninstalled_at)
  values
    (p_user_id, p_shop_domain, p_ciphertext, p_iv, p_key_version, p_scopes, now(), null)
  on conflict (shop_domain) do update set
    user_id = excluded.user_id,
    access_token_ciphertext = excluded.access_token_ciphertext,
    access_token_iv = excluded.access_token_iv,
    key_version = excluded.key_version,
    scopes = excluded.scopes,
    installed_at = excluded.installed_at,
    uninstalled_at = null
  where s.user_id = excluded.user_id or s.uninstalled_at is not null
  returning s.id;
$$;

revoke execute on function public.upsert_shopify_store(uuid, text, bytea, bytea, int, text)
  from public, anon, authenticated;
grant execute on function public.upsert_shopify_store(uuid, text, bytea, bytea, int, text)
  to service_role;
