-- 0004_shopify_stores.sql (origen: Integrations, /workspace/trendtrack)
-- Fase 1: tiendas Shopify conectadas.
-- Token cifrado con apps/web/lib/crypto.ts (AES-256-GCM + key_version),
-- mismo contrato que user_api_keys del Backend Engineer.
-- Clientes autenticados NUNCA leen ciphertext/iv: columnas revocadas + vista pública.

create extension if not exists "pgcrypto";

create table if not exists public.shopify_stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  shop_domain text not null,
  access_token_ciphertext bytea, -- body||tag; null tras uninstall
  access_token_iv bytea,         -- 12-byte GCM nonce
  key_version int not null default 1,
  scopes text not null default '',
  installed_at timestamptz not null default now(),
  uninstalled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shopify_stores_shop_domain_unique unique (shop_domain),
  constraint shopify_stores_shop_domain_format
    check (shop_domain ~* '^[a-z0-9][a-z0-9-]*\.myshopify\.com$')
);

create index if not exists shopify_stores_user_id_idx
  on public.shopify_stores (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists shopify_stores_set_updated_at on public.shopify_stores;
create trigger shopify_stores_set_updated_at
  before update on public.shopify_stores
  for each row execute function public.set_updated_at();

alter table public.shopify_stores enable row level security;

drop policy if exists shopify_stores_select_own on public.shopify_stores;
create policy shopify_stores_select_own
  on public.shopify_stores
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists shopify_stores_insert_own on public.shopify_stores;
create policy shopify_stores_insert_own
  on public.shopify_stores
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists shopify_stores_update_own on public.shopify_stores;
create policy shopify_stores_update_own
  on public.shopify_stores
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists shopify_stores_delete_own on public.shopify_stores;
create policy shopify_stores_delete_own
  on public.shopify_stores
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Ciphertext/iv solo service_role (servidor).
revoke all on table public.shopify_stores from anon, authenticated;
grant select (
  id, user_id, shop_domain, scopes, key_version,
  installed_at, uninstalled_at, created_at, updated_at
) on table public.shopify_stores to authenticated;
grant insert (
  user_id, shop_domain, scopes, installed_at, uninstalled_at
) on table public.shopify_stores to authenticated;
grant update (
  shop_domain, scopes, installed_at, uninstalled_at
) on table public.shopify_stores to authenticated;
grant delete on table public.shopify_stores to authenticated;

create or replace view public.shopify_stores_public
with (security_invoker = true)
as
select
  id,
  user_id,
  shop_domain,
  scopes,
  installed_at,
  uninstalled_at,
  created_at,
  updated_at
from public.shopify_stores;

grant select on public.shopify_stores_public to authenticated;

comment on table public.shopify_stores is
  'Tiendas Shopify. Token AES-256-GCM (ciphertext/iv/key_version); solo service_role.';
comment on column public.shopify_stores.access_token_ciphertext is
  'AES-GCM body||tag. Nunca expuesto a clientes.';
comment on column public.shopify_stores.access_token_iv is
  'Nonce 12 bytes. Nunca expuesto a clientes.';
comment on column public.shopify_stores.key_version is
  'Versión de ENCRYPTION_KEY / ENCRYPTION_KEY_V{n}.';
