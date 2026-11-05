-- schema.sql — GENERADO: concatenación de supabase/migrations/0001..0015 (fuente de verdad = migrations).

-- ===== supabase/migrations/0001_auth_keys.sql =====
-- Fase 1: auth profiles + encrypted user API keys (AES-256-GCM app-level).
-- Encryption happens in Next.js Route Handlers (apps/web/lib/crypto.ts).
-- DB stores only ciphertext/iv/key_version/last4 — never plaintext.
-- Inserts/updates of keys: prefer service role in Route Handlers; RLS still
-- allows authenticated users to manage their own rows (ciphertext opaque).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  plan text not null default 'free',
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Inserts come from the security-definer trigger (service role / definer),
-- not from the authenticated client.

-- ---------------------------------------------------------------------------
-- user_api_keys (opaque ciphertext; decrypt only server-side)
-- ---------------------------------------------------------------------------
create table if not exists public.user_api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null check (provider in ('claude', 'kie')),
  ciphertext bytea not null,
  iv bytea not null,
  key_version int not null default 1,
  last4 text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider)
);

drop trigger if exists user_api_keys_updated_at on public.user_api_keys;
create trigger user_api_keys_updated_at
  before update on public.user_api_keys
  for each row execute function public.handle_updated_at();

alter table public.user_api_keys enable row level security;

-- Clients may list/update/delete their opaque rows (last4 only is useful).
-- Preferred write path: Route Handlers with SUPABASE_SERVICE_ROLE_KEY so
-- encryption stays server-only and clients never touch ciphertext blobs.

drop policy if exists "user_api_keys_select_own" on public.user_api_keys;
create policy "user_api_keys_select_own"
  on public.user_api_keys for select
  using (auth.uid() = user_id);

drop policy if exists "user_api_keys_insert_own" on public.user_api_keys;
create policy "user_api_keys_insert_own"
  on public.user_api_keys for insert
  with check (auth.uid() = user_id);

drop policy if exists "user_api_keys_update_own" on public.user_api_keys;
create policy "user_api_keys_update_own"
  on public.user_api_keys for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_api_keys_delete_own" on public.user_api_keys;
create policy "user_api_keys_delete_own"
  on public.user_api_keys for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Fase 2 stubs (Stripe / job queue) — schema only, no app code yet
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text not null default 'inactive',
  plan text not null default 'free',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.subscriptions enable row level security;

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- Postgres SKIP LOCKED job queue stub (workers/ later)
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'done', 'failed')),
  attempts int not null default 0,
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_pending_idx
  on public.jobs (available_at)
  where status = 'pending';

alter table public.jobs enable row level security;
-- No authenticated policies: only service role / workers touch jobs.

-- ===== supabase/migrations/0002_data_ads.sql =====
-- 0002_data_ads.sql — módulo Data (origen: /workspace/workers/sql 001+002)
-- 001_data_mvp.sql — módulo Data (Supabase Postgres). Sin Redis: cola = scrape_jobs.
-- platform es text con CHECK (meta ahora; tiktok/google fase 2).

create table if not exists ads (
  id bigserial primary key,
  platform text not null default 'meta' check (platform in ('meta','tiktok','google')),
  ad_archive_id text not null,
  page_id text not null,
  advertiser text,
  start_date date,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  is_active boolean not null default true,
  days_active int not null default 0,
  body text, title text, cta text,
  media_urls text[] not null default '{}',
  landing_url text, landing_domain text,
  countries text[] not null default '{}',
  variants_count int not null default 1,
  raw jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (platform, ad_archive_id)
);
create index if not exists ads_page_idx on ads (platform, page_id);
create index if not exists ads_domain_idx on ads (landing_domain);
create index if not exists ads_active_idx on ads (is_active, days_active desc);
create index if not exists ads_countries_gin on ads using gin (countries);
create index if not exists ads_text_fts on ads using gin (to_tsvector('simple', coalesce(body,'')||' '||coalesce(title,'')));

create table if not exists ad_snapshots (
  id bigserial primary key,
  ad_id bigint not null references ads(id) on delete cascade,
  captured_at timestamptz not null default now(),
  is_active boolean not null,
  days_active int not null,
  variants_count int not null default 1,
  likes int, comments int, shares int,
  metrics jsonb not null default '{}'
);
create index if not exists ad_snapshots_ad_time_idx on ad_snapshots (ad_id, captured_at desc);

create table if not exists ad_scores (
  ad_id bigint not null references ads(id) on delete cascade,
  version text not null default 'v1',
  conversion_est real not null,   -- longevidad (proxy)
  sales_est real not null,        -- duplicados + países (proxy)
  engagement real,                -- null si no hay dato (peso redistribuido)
  score_total real not null,
  weights_used jsonb not null,
  explanation jsonb not null default '{}',
  computed_at timestamptz not null default now(),
  primary key (ad_id, version)
);
create index if not exists ad_scores_rank_idx on ad_scores (version, score_total desc);

create table if not exists scrape_jobs (
  id bigserial primary key,
  platform text not null default 'meta',
  query text not null,
  country text, niche text,
  limit_ads int not null default 200,
  status text not null default 'pending' check (status in ('pending','running','done','failed')),
  priority int not null default 0,
  attempts int not null default 0,
  last_error text,
  ads_found int,
  run_after timestamptz not null default now(),
  locked_at timestamptz, locked_by text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
-- índice parcial para claim con FOR UPDATE SKIP LOCKED
create index if not exists scrape_jobs_claim_idx on scrape_jobs (priority desc, created_at) where status = 'pending';
-- jobs 'running' con locked_at viejo (worker muerto) → reencolar con un cron/pg_cron:
-- update scrape_jobs set status='pending' where status='running' and locked_at < now() - interval '15 min';

create table if not exists proxies (  -- opcional; por defecto se usan PROXY_URL del env
  id bigserial primary key, url text unique not null,
  fail_count int not null default 0, last_used timestamptz, healthy boolean not null default true
);

-- ===== RLS =====
-- Workers usan service role (bypassa RLS) o DATABASE_URL directo. Nunca exponer service role al frontend.
alter table ads enable row level security;
alter table ad_snapshots enable row level security;
alter table ad_scores enable row level security;
alter table scrape_jobs enable row level security;
alter table proxies enable row level security;
-- Placeholder: lectura para usuarios autenticados (afinar con CTO: planes/tenants).
drop policy if exists ads_read on ads;
create policy ads_read on ads for select to authenticated using (true);
drop policy if exists snapshots_read on ad_snapshots;
create policy snapshots_read on ad_snapshots for select to authenticated using (true);
drop policy if exists scores_read on ad_scores;
create policy scores_read on ad_scores for select to authenticated using (true);
-- scrape_jobs y proxies: sin policies → solo service role.

-- 002: variantes por creative_hash, eu_total_reach, multi-país en scrape_jobs
alter table ads add column if not exists creative_hash text;
alter table ads add column if not exists eu_total_reach bigint;
create index if not exists ads_creative_hash_idx on ads (platform, creative_hash);
alter table ad_snapshots add column if not exists eu_total_reach bigint;

alter table scrape_jobs add column if not exists countries text[] not null default '{}';
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = current_schema() and table_name = 'scrape_jobs' and column_name = 'country') then
    update scrape_jobs set countries = array[country] where country is not null and countries = '{}';
  end if;
end $$;
alter table scrape_jobs drop column if exists country;
-- countries vacío ⇒ el worker usa DEFAULT_COUNTRIES (ES,GB,FR,DE,IT)

-- RLS (añadido en consolidación): catálogo global legible por autenticados; cola/proxies solo service_role.
alter table ads enable row level security;
alter table ad_snapshots enable row level security;
alter table ad_scores enable row level security;
alter table scrape_jobs enable row level security;
alter table proxies enable row level security;
drop policy if exists ads_read on ads;
create policy ads_read on ads for select to authenticated using (true);
drop policy if exists ad_snapshots_read on ad_snapshots;
create policy ad_snapshots_read on ad_snapshots for select to authenticated using (true);
drop policy if exists ad_scores_read on ad_scores;
create policy ad_scores_read on ad_scores for select to authenticated using (true);

-- ===== supabase/migrations/0003_generator.sql =====
-- Fase 1: AI ad generator — presets + generations.
-- Defaults de modelo viven en apps/web/lib/ai/models.ts / env, NO aquí.
-- Keys Claude/kie: user_api_keys + apps/web/lib/crypto.ts (migración 0001).

-- ---------------------------------------------------------------------------
-- presets (.md + frontmatter YAML → jsonb)
-- ---------------------------------------------------------------------------
create table if not exists public.presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  -- Canonical frontmatter: type, style, name, params (+ extras allowed)
  frontmatter jsonb not null default '{}'::jsonb,
  -- Full markdown body (without frontmatter fence)
  content text not null default '',
  source_filename text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists presets_user_id_idx on public.presets (user_id);
create index if not exists presets_user_created_idx on public.presets (user_id, created_at desc);

drop trigger if exists presets_updated_at on public.presets;
create trigger presets_updated_at
  before update on public.presets
  for each row execute function public.handle_updated_at();

alter table public.presets enable row level security;

drop policy if exists "presets_select_own" on public.presets;
create policy "presets_select_own"
  on public.presets for select
  using (auth.uid() = user_id);

drop policy if exists "presets_insert_own" on public.presets;
create policy "presets_insert_own"
  on public.presets for insert
  with check (auth.uid() = user_id);

drop policy if exists "presets_update_own" on public.presets;
create policy "presets_update_own"
  on public.presets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "presets_delete_own" on public.presets;
create policy "presets_delete_own"
  on public.presets for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- preset_files (multi-file packs; single .md also gets one row)
-- ---------------------------------------------------------------------------
create table if not exists public.preset_files (
  id uuid primary key default gen_random_uuid(),
  preset_id uuid not null references public.presets (id) on delete cascade,
  path text not null,
  content_md text not null default '',
  created_at timestamptz not null default now(),
  unique (preset_id, path)
);

create index if not exists preset_files_preset_id_idx on public.preset_files (preset_id);

alter table public.preset_files enable row level security;

-- Access via parent preset ownership
drop policy if exists "preset_files_select_own" on public.preset_files;
create policy "preset_files_select_own"
  on public.preset_files for select
  using (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "preset_files_insert_own" on public.preset_files;
create policy "preset_files_insert_own"
  on public.preset_files for insert
  with check (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "preset_files_update_own" on public.preset_files;
create policy "preset_files_update_own"
  on public.preset_files for update
  using (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "preset_files_delete_own" on public.preset_files;
create policy "preset_files_delete_own"
  on public.preset_files for delete
  using (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- generations (async runs; poll/callback updates status)
-- status mirrors kie.ai recordInfo: waiting|queuing|generating|success|fail
-- ---------------------------------------------------------------------------
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  preset_id uuid references public.presets (id) on delete set null,
  kind text not null check (kind in ('static', 'video')),
  provider text not null default 'kie',
  model text not null,
  status text not null default 'waiting'
    check (status in ('waiting', 'queuing', 'generating', 'success', 'fail')),
  kie_task_id text,
  credits_consumed numeric,
  input jsonb not null default '{}'::jsonb,
  -- Claude tool-calling plan / raw traces (no secrets)
  claude_plan jsonb,
  -- { storage_paths: [], result_urls: [] } — prefer storage_paths after success copy
  outputs jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists generations_user_created_idx
  on public.generations (user_id, created_at desc);
create index if not exists generations_status_idx
  on public.generations (status)
  where status not in ('success', 'fail');
create index if not exists generations_kie_task_id_idx
  on public.generations (kie_task_id)
  where kie_task_id is not null;

drop trigger if exists generations_updated_at on public.generations;
create trigger generations_updated_at
  before update on public.generations
  for each row execute function public.handle_updated_at();

alter table public.generations enable row level security;

drop policy if exists "generations_select_own" on public.generations;
create policy "generations_select_own"
  on public.generations for select
  using (auth.uid() = user_id);

drop policy if exists "generations_insert_own" on public.generations;
create policy "generations_insert_own"
  on public.generations for insert
  with check (auth.uid() = user_id);

drop policy if exists "generations_update_own" on public.generations;
create policy "generations_update_own"
  on public.generations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "generations_delete_own" on public.generations;
create policy "generations_delete_own"
  on public.generations for delete
  using (auth.uid() = user_id);

-- Storage buckets (run via dashboard or supabase CLI if not exist):
--   presets (optional), generations (public read via signed URLs preferred)
-- Application copies kie resultUrls into Storage on status=success (14-day TTL on kie).

-- ===== supabase/migrations/0004_shopify_stores.sql =====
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

-- ===== supabase/migrations/0005_billing_collections.sql =====
-- 0005 — Billing (Stripe) + gating + colecciones. Tenancy por user_id (alineado con 0001).
alter table public.subscriptions add column if not exists stripe_price_id text;
alter table public.subscriptions add column if not exists cancel_at_period_end boolean not null default false;
create unique index if not exists subscriptions_stripe_sub_uidx on public.subscriptions (stripe_subscription_id);
create unique index if not exists subscriptions_stripe_cus_uidx on public.subscriptions (stripe_customer_id);
alter table public.subscriptions drop constraint if exists subscriptions_plan_check;
alter table public.subscriptions add constraint subscriptions_plan_check check (plan in ('free','starter','pro'));

create table if not exists public.stripe_events (          -- idempotencia webhooks
  id text primary key, type text not null,
  received_at timestamptz not null default now(), processed_at timestamptz
);
alter table public.stripe_events enable row level security;   -- sin políticas: solo service_role

create table if not exists public.plan_limits (
  plan text primary key check (plan in ('free','starter','pro')),
  searches_per_day int not null, saved_ads_max int not null,
  generations_per_month int not null, shopify_stores int not null
);
insert into public.plan_limits values
  ('free',20,50,0,0),('starter',200,500,50,1),('pro',2000,5000,500,3)
on conflict (plan) do nothing;
alter table public.plan_limits enable row level security;
drop policy if exists plan_limits_read on public.plan_limits;
create policy plan_limits_read on public.plan_limits for select using (true);

create table if not exists public.usage_counters (
  user_id uuid not null references public.profiles(id) on delete cascade,
  metric text not null check (metric in ('searches','generations')),
  period_start date not null, count int not null default 0,
  primary key (user_id, metric, period_start)
);
alter table public.usage_counters enable row level security;
drop policy if exists usage_read_own on public.usage_counters;
create policy usage_read_own on public.usage_counters for select using (auth.uid() = user_id);

-- Incremento atómico + chequeo de límite (llamar desde API con service_role)
create or replace function public.consume_quota(p_user uuid, p_metric text, p_period date, p_limit int)
returns boolean language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into usage_counters(user_id, metric, period_start, count) values (p_user, p_metric, p_period, 1)
  on conflict (user_id, metric, period_start) do update set count = usage_counters.count + 1
  returning count into c;
  if c > p_limit then
    update usage_counters set count = count - 1 where user_id = p_user and metric = p_metric and period_start = p_period;
    return false;
  end if;
  return true;
end $$;
revoke all on function public.consume_quota(uuid,text,date,int) from public, anon, authenticated;

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null, created_at timestamptz not null default now()
);
create table if not exists public.saved_ads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  ad_id bigint not null references public.ads(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  note text, created_at timestamptz not null default now(),
  unique (user_id, ad_id)
);
create index if not exists saved_ads_user_idx on public.saved_ads (user_id, created_at desc);
alter table public.collections enable row level security;
alter table public.saved_ads enable row level security;
drop policy if exists collections_own on public.collections;
create policy collections_own on public.collections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists saved_ads_own on public.saved_ads;
create policy saved_ads_own on public.saved_ads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 0006: fixes de los advisors de seguridad de Supabase (staging 2026-11-05)

-- handle_new_user es SECURITY DEFINER y solo debe ejecutarse como trigger, no vía /rest/v1/rpc
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- search_path fijo en las funciones de trigger
alter function public.handle_updated_at() set search_path = '';
alter function public.set_updated_at() set search_path = '';
alter function public.handle_new_user() set search_path = '';

-- handle_new_user ya cualifica public.profiles; con search_path vacío sigue funcionando.
-- jobs, proxies, scrape_jobs y stripe_events: RLS activado sin políticas a propósito (solo service_role).

-- ===== supabase/migrations/0007_shopify_stores_align.sql =====
-- 0007: shopify_stores.user_id -> profiles(id); trigger updated_at con handle_updated_at()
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

-- 0008_ads_search_view.sql
create or replace view public.ads_search
with (security_invoker = true) as
select
  a.*,
  coalesce(s.score_total, 0)::real as score_total,
  coalesce(
    array(select jsonb_array_elements_text(
      case when jsonb_typeof(a.raw->'publisher_platforms') = 'array'
           then a.raw->'publisher_platforms' else '[]'::jsonb end)),
    '{}'
  ) as publisher_platforms
from public.ads a
left join public.ad_scores s on s.ad_id = a.id and s.version = 'v1';
grant select on public.ads_search to authenticated;

-- 0009_collections_multi.sql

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

-- ===== supabase/migrations/0010_rls_perf_and_dedupe.sql =====
-- 0010_rls_perf_and_dedupe.sql — advisors de Supabase tras 0001-0009.
--  1) auth_rls_initplan: auth.uid() → (select auth.uid()) en las políticas (se evalúa una vez por query,
--     no por fila). Mismo nombre, tabla, comando, roles, using y with check.
--  2) multiple_permissive_policies: snapshots_read / scores_read (0002) duplican exactamente a
--     ad_snapshots_read / ad_scores_read (select, authenticated, using true). Se borran las duplicadas.
--  3) Índices para FK sin índice: generations(preset_id), saved_ads(ad_id).
-- No toca políticas de service_role ni tablas sin política.

-- ---------- 1) auth_rls_initplan ----------

drop policy if exists "collections_own" on public.collections;
create policy "collections_own" on public.collections
  as permissive for all
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "generations_delete_own" on public.generations;
create policy "generations_delete_own" on public.generations
  as permissive for delete
  using (((select auth.uid()) = user_id));

drop policy if exists "generations_insert_own" on public.generations;
create policy "generations_insert_own" on public.generations
  as permissive for insert
  with check (((select auth.uid()) = user_id));

drop policy if exists "generations_select_own" on public.generations;
create policy "generations_select_own" on public.generations
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "generations_update_own" on public.generations;
create policy "generations_update_own" on public.generations
  as permissive for update
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "preset_files_delete_own" on public.preset_files;
create policy "preset_files_delete_own" on public.preset_files
  as permissive for delete
  using ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "preset_files_insert_own" on public.preset_files;
create policy "preset_files_insert_own" on public.preset_files
  as permissive for insert
  with check ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "preset_files_select_own" on public.preset_files;
create policy "preset_files_select_own" on public.preset_files
  as permissive for select
  using ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "preset_files_update_own" on public.preset_files;
create policy "preset_files_update_own" on public.preset_files
  as permissive for update
  using ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))))
  with check ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "presets_delete_own" on public.presets;
create policy "presets_delete_own" on public.presets
  as permissive for delete
  using (((select auth.uid()) = user_id));

drop policy if exists "presets_insert_own" on public.presets;
create policy "presets_insert_own" on public.presets
  as permissive for insert
  with check (((select auth.uid()) = user_id));

drop policy if exists "presets_select_own" on public.presets;
create policy "presets_select_own" on public.presets
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "presets_update_own" on public.presets;
create policy "presets_update_own" on public.presets
  as permissive for update
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  as permissive for select
  using (((select auth.uid()) = id));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  as permissive for update
  using (((select auth.uid()) = id))
  with check (((select auth.uid()) = id));

drop policy if exists "saved_ads_own" on public.saved_ads;
create policy "saved_ads_own" on public.saved_ads
  as permissive for all
  using (((select auth.uid()) = user_id))
  with check ((((select auth.uid()) = user_id) AND ((collection_id IS NULL) OR (EXISTS ( SELECT 1
   FROM public.collections c
  WHERE ((c.id = saved_ads.collection_id) AND (c.user_id = (select auth.uid()))))))));

drop policy if exists "shopify_stores_delete_own" on public.shopify_stores;
create policy "shopify_stores_delete_own" on public.shopify_stores
  as permissive for delete
  to authenticated
  using (((select auth.uid()) = user_id));

drop policy if exists "shopify_stores_insert_own" on public.shopify_stores;
create policy "shopify_stores_insert_own" on public.shopify_stores
  as permissive for insert
  to authenticated
  with check (((select auth.uid()) = user_id));

drop policy if exists "shopify_stores_select_own" on public.shopify_stores;
create policy "shopify_stores_select_own" on public.shopify_stores
  as permissive for select
  to authenticated
  using (((select auth.uid()) = user_id));

drop policy if exists "shopify_stores_update_own" on public.shopify_stores;
create policy "shopify_stores_update_own" on public.shopify_stores
  as permissive for update
  to authenticated
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "usage_read_own" on public.usage_counters;
create policy "usage_read_own" on public.usage_counters
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_delete_own" on public.user_api_keys;
create policy "user_api_keys_delete_own" on public.user_api_keys
  as permissive for delete
  using (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_insert_own" on public.user_api_keys;
create policy "user_api_keys_insert_own" on public.user_api_keys
  as permissive for insert
  with check (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_select_own" on public.user_api_keys;
create policy "user_api_keys_select_own" on public.user_api_keys
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_update_own" on public.user_api_keys;
create policy "user_api_keys_update_own" on public.user_api_keys
  as permissive for update
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

-- ---------- 2) políticas duplicadas ----------
drop policy if exists snapshots_read on public.ad_snapshots;
drop policy if exists scores_read on public.ad_scores;

-- ---------- 3) índices de FK ----------
create index if not exists generations_preset_id_idx on public.generations (preset_id);
create index if not exists saved_ads_ad_id_idx on public.saved_ads (ad_id);

-- ===== supabase/migrations/0011_profiles_card_avatars.sql =====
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

-- ===== supabase/migrations/0012_citext_to_extensions.sql =====
-- 0012: mueve la extensión citext del schema public a extensions (advisor "extension in public"). Idempotente.
-- `alter extension ... set schema` conserva el tipo por OID: profiles.username, su índice único
-- y el check de formato siguen funcionando sin recrearse. Ninguna función de las migraciones usa citext.

create schema if not exists extensions;

do $$
declare
  cur_schema text;
begin
  select n.nspname into cur_schema
  from pg_extension e
  join pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'citext';

  if cur_schema is null then
    create extension if not exists citext with schema extensions;
  elsif cur_schema <> 'extensions' then
    alter extension citext set schema extensions;
  end if;

  select n.nspname into cur_schema
  from pg_extension e
  join pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'citext';

  if cur_schema is distinct from 'extensions' then
    raise exception 'citext debería estar en el schema extensions (está en %)', coalesce(cur_schema, 'ninguno');
  end if;
end $$;

-- grant es idempotente por naturaleza.
grant usage on schema extensions to anon, authenticated, service_role;

-- ===== supabase/migrations/0013_ads_niche_format.sql =====
-- 0013: columnas ads.niche / ads.format (antes solo en raw) + ads_search las expone. Idempotente.
-- El worker de Meta las rellena (niche = scrape_jobs.niche; format = creative o media_type de la búsqueda).

alter table public.ads
  add column if not exists niche text,
  add column if not exists format text;

alter table public.ads drop constraint if exists ads_format_check;
alter table public.ads
  add constraint ads_format_check check (format is null or format in ('image', 'video', 'carousel'));

-- Backfill desde raw solo donde aún es null y el valor es válido.
update public.ads
set niche = raw->>'niche'
where niche is null
  and raw->>'niche' in ('beauty','fitness','home','pets','gadgets','fashion','health','kids','outdoors');

update public.ads
set format = lower(raw->>'format')
where format is null
  and lower(raw->>'format') in ('image', 'video', 'carousel');

create index if not exists ads_niche_idx on public.ads (niche);
create index if not exists ads_format_idx on public.ads (format);

-- `a.*` cambia de columnas: create or replace no basta.
drop view if exists public.ads_search;
create view public.ads_search
with (security_invoker = true) as
select
  a.*,
  coalesce(s.score_total, 0)::real as score_total,
  coalesce(
    array(select jsonb_array_elements_text(
      case when jsonb_typeof(a.raw->'publisher_platforms') = 'array'
           then a.raw->'publisher_platforms' else '[]'::jsonb end)),
    '{}'
  ) as publisher_platforms
from public.ads a
left join public.ad_scores s on s.ad_id = a.id and s.version = 'v1';

grant select on public.ads_search to authenticated;

-- ===== supabase/migrations/0014_advertisers.sql =====
-- 0014: tabla public.advertisers (agregado por (platform, page_id) de public.ads). Idempotente.
-- Decisión: TABLA mantenida por public.refresh_advertisers() y no vista materializada, porque las vistas
-- materializadas no admiten RLS (quedarían legibles por anon/authenticated vía grants) y su refresh es
-- siempre completo; la tabla permite refresco incremental por page_id desde el worker.
-- name = advertiser del ad más reciente (last_seen desc, id desc) con nombre; country = país más frecuente
-- entre ads.countries (empate: orden alfabético), null si no hay; avatar_url no existe en ads: se deja null
-- y el upsert nunca lo sobrescribe con null. Solo escribe service_role (bypassa RLS).

create table if not exists public.advertisers (
  id bigserial primary key,
  platform text not null default 'meta',
  page_id text not null,
  name text,
  avatar_url text,
  country text,
  ads_count int not null default 0,
  active_ads_count int not null default 0,
  first_seen timestamptz,
  last_seen timestamptz,
  updated_at timestamptz not null default now(),
  unique (platform, page_id)
);

create index if not exists advertisers_last_seen_idx on public.advertisers (last_seen desc);
create index if not exists advertisers_active_ads_idx on public.advertisers (active_ads_count desc);
-- pg_trgm no está instalada (no se añaden extensiones): búsqueda por nombre con lower(name).
create index if not exists advertisers_name_lower_idx on public.advertisers (lower(name));

alter table public.advertisers enable row level security;
drop policy if exists advertisers_read on public.advertisers;
create policy advertisers_read on public.advertisers for select to authenticated using (true);
revoke insert, update, delete on public.advertisers from anon, authenticated;
grant select on public.advertisers to authenticated;

create or replace function public.refresh_advertisers(p_page_ids text[] default null)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
begin
  with agg as (
    select
      a.platform,
      a.page_id,
      (array_agg(a.advertiser order by a.last_seen desc, a.id desc) filter (where a.advertiser is not null))[1] as name,
      count(*)::int as ads_count,
      (count(*) filter (where a.is_active))::int as active_ads_count,
      min(a.first_seen) as first_seen,
      max(a.last_seen) as last_seen
    from public.ads a
    where p_page_ids is null or a.page_id = any (p_page_ids)
    group by a.platform, a.page_id
  ), ctry as (
    select distinct on (c.platform, c.page_id) c.platform, c.page_id, c.country
    from (
      select a.platform, a.page_id, u.country, count(*) as n
      from public.ads a, lateral unnest(a.countries) as u(country)
      where p_page_ids is null or a.page_id = any (p_page_ids)
      group by a.platform, a.page_id, u.country
    ) c
    order by c.platform, c.page_id, c.n desc, c.country
  ), up as (
    insert into public.advertisers as t
      (platform, page_id, name, country, ads_count, active_ads_count, first_seen, last_seen, updated_at)
    select g.platform, g.page_id, g.name, c.country, g.ads_count, g.active_ads_count, g.first_seen, g.last_seen, now()
    from agg g
    left join ctry c on c.platform = g.platform and c.page_id = g.page_id
    on conflict (platform, page_id) do update set
      name = excluded.name,
      country = excluded.country,
      ads_count = excluded.ads_count,
      active_ads_count = excluded.active_ads_count,
      first_seen = excluded.first_seen,
      last_seen = excluded.last_seen,
      avatar_url = coalesce(excluded.avatar_url, t.avatar_url),
      updated_at = now()
    returning 1
  )
  select count(*)::int into n from up;
  return n;
end;
$$;

revoke execute on function public.refresh_advertisers(text[]) from public, anon, authenticated;
grant execute on function public.refresh_advertisers(text[]) to service_role;

select public.refresh_advertisers();

-- ===== supabase/migrations/0015_advertisers_followups.sql =====
-- 0015: seguimiento de 0014 (advertisers). Idempotente.
--  a) anon ya no puede leer public.advertisers (solo authenticated y service_role).
--  b) refresh_advertisers() (misma firma/security definer/search_path que 0014) borra los anunciantes
--     sin ads: con p_page_ids solo esos page_ids; sin argumentos, refresh completo.
--  c) columnas niche (moda de ads.niche; empate: orden alfabético) y store_url (dominio del link del ad
--     más reciente: raw->>'link_url', si no ads.landing_url, si no ads.landing_domain; sin esquema ni www;
--     null si no hay). Se rellenan en el refresh y el select final hace el backfill.

revoke select on public.advertisers from anon;
grant select on public.advertisers to authenticated, service_role;

alter table public.advertisers
  add column if not exists niche text,
  add column if not exists store_url text;

create or replace function public.refresh_advertisers(p_page_ids text[] default null)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
begin
  -- Anunciantes sin ningún ad (borrados del catálogo): fuera.
  delete from public.advertisers t
  where (p_page_ids is null or t.page_id = any (p_page_ids))
    and not exists (
      select 1 from public.ads a where a.platform = t.platform and a.page_id = t.page_id
    );

  with agg as (
    select
      a.platform,
      a.page_id,
      (array_agg(a.advertiser order by a.last_seen desc, a.id desc) filter (where a.advertiser is not null))[1] as name,
      count(*)::int as ads_count,
      (count(*) filter (where a.is_active))::int as active_ads_count,
      min(a.first_seen) as first_seen,
      max(a.last_seen) as last_seen,
      mode() within group (order by a.niche) as niche,
      (array_agg(
         lower(regexp_replace(
           substring(coalesce(nullif(a.raw->>'link_url', ''), nullif(a.landing_url, ''), nullif(a.landing_domain, ''))
                     from '^(?:[a-zA-Z][a-zA-Z0-9+.-]*://)?([^/?#:@]+)'),
           '^www\.', '', 'i'))
         order by a.last_seen desc, a.id desc
       ) filter (where coalesce(nullif(a.raw->>'link_url', ''), nullif(a.landing_url, ''), nullif(a.landing_domain, '')) is not null))[1] as store_url
    from public.ads a
    where p_page_ids is null or a.page_id = any (p_page_ids)
    group by a.platform, a.page_id
  ), ctry as (
    select distinct on (c.platform, c.page_id) c.platform, c.page_id, c.country
    from (
      select a.platform, a.page_id, u.country, count(*) as n
      from public.ads a, lateral unnest(a.countries) as u(country)
      where p_page_ids is null or a.page_id = any (p_page_ids)
      group by a.platform, a.page_id, u.country
    ) c
    order by c.platform, c.page_id, c.n desc, c.country
  ), up as (
    insert into public.advertisers as t
      (platform, page_id, name, country, ads_count, active_ads_count, first_seen, last_seen, niche, store_url, updated_at)
    select g.platform, g.page_id, g.name, c.country, g.ads_count, g.active_ads_count, g.first_seen, g.last_seen,
           g.niche, g.store_url, now()
    from agg g
    left join ctry c on c.platform = g.platform and c.page_id = g.page_id
    on conflict (platform, page_id) do update set
      name = excluded.name,
      country = excluded.country,
      ads_count = excluded.ads_count,
      active_ads_count = excluded.active_ads_count,
      first_seen = excluded.first_seen,
      last_seen = excluded.last_seen,
      niche = excluded.niche,
      store_url = excluded.store_url,
      avatar_url = coalesce(excluded.avatar_url, t.avatar_url),
      updated_at = now()
    returning 1
  )
  select count(*)::int into n from up;
  return n;
end;
$$;

revoke execute on function public.refresh_advertisers(text[]) from public, anon, authenticated;
grant execute on function public.refresh_advertisers(text[]) to service_role;

-- Backfill (niche, store_url) + limpieza de anunciantes sin ads.
select public.refresh_advertisers();
