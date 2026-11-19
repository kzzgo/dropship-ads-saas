-- Esquema MVP SaaS dropshipping (Supabase / Postgres 15+)
-- Requiere extensiones: pgcrypto, supabase_vault (Vault). Ejecutar como owner (supabase db push).
create extension if not exists pgcrypto;
create extension if not exists supabase_vault;

-- ========== Tipos ==========
create type plan_tier as enum ('free','starter','pro');
create type member_role as enum ('owner','admin','member');
create type integration_provider as enum ('shopify','meta','tiktok');
create type api_key_provider as enum ('kie','anthropic');
create type ad_platform as enum ('meta','tiktok');
create type job_status as enum ('queued','running','succeeded','failed','cancelled');
create type generation_status as enum ('pending','planning','generating','polling','uploading','succeeded','failed');

-- ========== Usuarios y workspaces ==========
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table workspace_members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role member_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index on workspace_members(user_id);

-- Helper RLS: ¿es miembro? (security definer para evitar recursión en RLS)
create or replace function is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from workspace_members m where m.workspace_id = ws and m.user_id = auth.uid());
$$;
create or replace function is_admin(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from workspace_members m where m.workspace_id = ws and m.user_id = auth.uid() and m.role in ('owner','admin'));
$$;

-- Al crear usuario: profile + workspace personal
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare ws uuid;
begin
  insert into profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  insert into workspaces(name, owner_id) values ('Mi workspace', new.id) returning id into ws;
  insert into workspace_members(workspace_id, user_id, role) values (ws, new.id, 'owner');
  insert into subscriptions(workspace_id, plan, status) values (ws, 'free', 'active');
  return new;
end $$;

-- ========== Billing (Stripe) ==========
create table subscriptions (
  workspace_id uuid primary key references workspaces(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_price_id text,
  plan plan_tier not null default 'free',
  status text not null default 'active', -- espejo de Stripe: active, trialing, past_due, canceled...
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

create table stripe_events (            -- idempotencia de webhooks
  id text primary key,                  -- evt_...
  type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create table plan_limits (
  plan plan_tier primary key,
  searches_per_day int not null,
  saved_ads_max int not null,
  generations_per_month int not null,
  shopify_stores int not null,
  ad_accounts int not null
);
insert into plan_limits values
  ('free',   20,   50,  0, 0, 0),
  ('starter',200,  500, 50, 1, 2),
  ('pro',    2000, 5000,500, 3, 10);

create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ========== Secretos cifrados (Supabase Vault) ==========
-- Las tablas guardan SOLO el uuid del secreto en vault.secrets; nunca el valor.
create table integrations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  provider integration_provider not null,
  external_account_id text not null,          -- shop domain / act_123 / advertiser_id
  display_name text,
  access_token_secret_id uuid not null,        -- vault.secrets.id
  refresh_token_secret_id uuid,
  token_expires_at timestamptz,
  scopes text[],
  status text not null default 'active',       -- active | revoked | error
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  unique (workspace_id, provider, external_account_id)
);

create table user_api_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  provider api_key_provider not null,
  secret_id uuid not null,                     -- vault.secrets.id
  last4 text not null,
  is_valid boolean,
  last_validated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (workspace_id, provider)
);

-- Guardar/leer secretos solo vía service_role (API routes / workers)
create or replace function store_secret(p_value text, p_name text) returns uuid
language sql security definer set search_path = public, vault as $$
  select vault.create_secret(p_value, p_name);
$$;
create or replace function read_secret(p_id uuid) returns text
language sql security definer set search_path = public, vault as $$
  select decrypted_secret from vault.decrypted_secrets where id = p_id;
$$;
revoke all on function store_secret(text,text) from public, anon, authenticated;
revoke all on function read_secret(uuid) from public, anon, authenticated;

-- ========== Catálogo de ads (global, compartido entre usuarios) ==========
create table advertisers (
  id uuid primary key default gen_random_uuid(),
  platform ad_platform not null,
  external_id text not null,                   -- page_id de Meta
  name text,
  page_url text,
  country text,
  created_at timestamptz not null default now(),
  unique (platform, external_id)
);

create table products (
  id uuid primary key default gen_random_uuid(),
  landing_domain text,
  landing_url text,
  title text,
  image_url text,
  price numeric(12,2),
  currency text,
  first_seen_at timestamptz not null default now(),
  unique (landing_url)
);

create table ads (
  id uuid primary key default gen_random_uuid(),
  platform ad_platform not null,
  external_id text not null,                   -- ad_archive_id
  advertiser_id uuid references advertisers(id) on delete set null,
  product_id uuid references products(id) on delete set null,
  creative_hash text,                          -- para agrupar duplicados/variantes
  body text,
  title text,
  snapshot_url text,
  media_urls jsonb not null default '[]',
  landing_url text,
  countries text[],
  publisher_platforms text[],
  started_at timestamptz,
  stopped_at timestamptz,
  is_active boolean not null default true,
  days_active int generated always as (
    case when started_at is null then null
         else (coalesce(stopped_at::date, (now() at time zone 'utc')::date) - started_at::date) end) stored,
  variant_count int not null default 1,
  eu_reach bigint,                             -- eu_total_reach (DSA) si disponible
  winning_score numeric(6,2),
  raw jsonb,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (platform, external_id)
);
create index ads_score_idx on ads (winning_score desc nulls last);
create index ads_started_idx on ads (started_at);
create index ads_hash_idx on ads (creative_hash);
create index ads_advertiser_idx on ads (advertiser_id);
create index ads_countries_idx on ads using gin (countries);
create index ads_fts_idx on ads using gin (to_tsvector('simple', coalesce(body,'') || ' ' || coalesce(title,'')));

create table ad_snapshots (
  id bigint generated always as identity primary key,
  ad_id uuid not null references ads(id) on delete cascade,
  captured_at timestamptz not null default now(),
  is_active boolean,
  variant_count int,
  eu_reach bigint,
  engagement jsonb                             -- likes/comments/shares si la fuente lo da (Meta API: no)
);
create index on ad_snapshots (ad_id, captured_at desc);

create table saved_collections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);
create table saved_ads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  ad_id uuid not null references ads(id) on delete cascade,
  collection_id uuid references saved_collections(id) on delete set null,
  note text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (workspace_id, ad_id)
);

-- ========== Cola de jobs (FOR UPDATE SKIP LOCKED) ==========
create table scrape_jobs (
  id bigint generated always as identity primary key,
  kind text not null,                          -- meta_ads_search | refresh_ad | shopify_sync | ads_spend_sync
  workspace_id uuid references workspaces(id) on delete cascade, -- null = job global
  payload jsonb not null default '{}',
  status job_status not null default 'queued',
  priority int not null default 0,
  attempts int not null default 0,
  max_attempts int not null default 5,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  last_error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index scrape_jobs_pick_idx on scrape_jobs (priority desc, run_after) where status = 'queued';

create or replace function claim_job(p_worker text, p_kinds text[]) returns setof scrape_jobs
language sql as $$
  update scrape_jobs j set status='running', locked_at=now(), locked_by=p_worker, attempts=attempts+1
  where j.id = (
    select id from scrape_jobs
    where status='queued' and run_after <= now() and kind = any(p_kinds)
    order by priority desc, run_after
    for update skip locked limit 1)
  returning j.*;
$$;
revoke all on function claim_job(text,text[]) from public, anon, authenticated;

-- ========== Shopify ==========
create table shopify_products (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  integration_id uuid not null references integrations(id) on delete cascade,
  shopify_product_id bigint not null,
  title text,
  handle text,
  image_url text,
  updated_at timestamptz,
  unique (integration_id, shopify_product_id)
);

create table shopify_orders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  integration_id uuid not null references integrations(id) on delete cascade,
  shopify_order_id bigint not null,
  name text,
  created_at_shop timestamptz not null,
  currency text not null,
  total_price numeric(12,2) not null,
  subtotal_price numeric(12,2),
  total_refunded numeric(12,2) not null default 0,
  financial_status text,
  utm_source text, utm_medium text, utm_campaign text,  -- de landing_site / customerJourney
  cancelled_at timestamptz,
  unique (integration_id, shopify_order_id)
);
create index on shopify_orders (workspace_id, created_at_shop);

create table shopify_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references shopify_orders(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  shopify_product_id bigint,
  product_id uuid references shopify_products(id) on delete set null,
  sku text,
  title text,
  quantity int not null,
  price numeric(12,2) not null
);
create index on shopify_order_items (workspace_id, product_id);

-- ========== Spend de ads ==========
create table ad_spend_daily (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  integration_id uuid not null references integrations(id) on delete cascade,
  platform ad_platform not null,
  date date not null,
  campaign_id text not null,
  campaign_name text,
  adset_id text not null default '',
  ad_id text not null default '',
  spend numeric(12,2) not null default 0,
  currency text not null,
  impressions bigint, clicks bigint,
  purchases numeric, purchase_value numeric(12,2),  -- atribución de la plataforma (referencia)
  product_id uuid references shopify_products(id) on delete set null, -- mapeo manual/regla
  unique (integration_id, date, campaign_id, adset_id, ad_id)
);
create index on ad_spend_daily (workspace_id, date);

create table campaign_product_map (           -- mapeo campaña -> producto (manual o por regla UTM)
  workspace_id uuid not null references workspaces(id) on delete cascade,
  platform ad_platform not null,
  campaign_id text not null,
  product_id uuid not null references shopify_products(id) on delete cascade,
  primary key (workspace_id, platform, campaign_id)
);

create or replace view roas_daily with (security_invoker = true) as
with rev as (
  select workspace_id, (created_at_shop at time zone 'utc')::date as date,
         sum(total_price - total_refunded) as revenue, count(*) as orders
  from shopify_orders where cancelled_at is null group by 1,2),
sp as (
  select workspace_id, date, sum(spend) as spend from ad_spend_daily group by 1,2)
select coalesce(rev.workspace_id, sp.workspace_id) as workspace_id,
       coalesce(rev.date, sp.date) as date,
       coalesce(revenue,0) as revenue, coalesce(orders,0) as orders, coalesce(spend,0) as spend,
       case when coalesce(spend,0) > 0 then round(coalesce(revenue,0)/spend, 2) end as roas
from rev full join sp on rev.workspace_id = sp.workspace_id and rev.date = sp.date;

-- ========== Generador IA ==========
create table presets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade, -- null = preset del sistema
  slug text not null,
  title text not null,
  content_md text not null,
  frontmatter jsonb not null default '{}',
  links text[] not null default '{}',           -- wikilinks [[...]] resueltos a slugs
  version int not null default 1,
  updated_at timestamptz not null default now(),
  unique nulls not distinct (workspace_id, slug)
);

create table generations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  created_by uuid references profiles(id) on delete set null,
  preset_id uuid references presets(id) on delete set null,
  source_ad_id uuid references ads(id) on delete set null,
  input jsonb not null default '{}',
  plan jsonb,                                   -- plan de Claude (tool calls)
  status generation_status not null default 'pending',
  kie_task_ids text[] not null default '{}',
  outputs jsonb not null default '[]',          -- [{type, storage_path, model}]
  cost_credits numeric(10,2),
  llm_tokens_in int, llm_tokens_out int,
  error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index on generations (workspace_id, created_at desc);

create table usage_counters (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  metric text not null,                         -- searches | generations
  period_start date not null,
  count int not null default 0,
  primary key (workspace_id, metric, period_start)
);

-- ========== RLS ==========
alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table subscriptions enable row level security;
alter table stripe_events enable row level security;
alter table plan_limits enable row level security;
alter table integrations enable row level security;
alter table user_api_keys enable row level security;
alter table advertisers enable row level security;
alter table products enable row level security;
alter table ads enable row level security;
alter table ad_snapshots enable row level security;
alter table saved_collections enable row level security;
alter table saved_ads enable row level security;
alter table scrape_jobs enable row level security;
alter table shopify_products enable row level security;
alter table shopify_orders enable row level security;
alter table shopify_order_items enable row level security;
alter table ad_spend_daily enable row level security;
alter table campaign_product_map enable row level security;
alter table presets enable row level security;
alter table generations enable row level security;
alter table usage_counters enable row level security;

create policy "own profile" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "member reads ws" on workspaces for select using (is_member(id));
create policy "admin updates ws" on workspaces for update using (is_admin(id));
create policy "member reads members" on workspace_members for select using (is_member(workspace_id));
create policy "admin manages members" on workspace_members for all using (is_admin(workspace_id)) with check (is_admin(workspace_id));
create policy "member reads sub" on subscriptions for select using (is_member(workspace_id));
create policy "public plan limits" on plan_limits for select using (true);
-- stripe_events, scrape_jobs: sin políticas => solo service_role.

-- Integraciones/keys: lectura de metadatos para miembros; escritura solo desde servidor (service_role)
create policy "member reads integrations" on integrations for select using (is_member(workspace_id));
create policy "admin deletes integrations" on integrations for delete using (is_admin(workspace_id));
create policy "member reads key meta" on user_api_keys for select using (is_member(workspace_id));
create policy "admin deletes keys" on user_api_keys for delete using (is_admin(workspace_id));

-- Catálogo global: lectura para autenticados (el gating por plan se hace en API)
create policy "auth reads advertisers" on advertisers for select to authenticated using (true);
create policy "auth reads products" on products for select to authenticated using (true);
create policy "auth reads ads" on ads for select to authenticated using (true);
create policy "auth reads snapshots" on ad_snapshots for select to authenticated using (true);

create policy "ws collections" on saved_collections for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy "ws saved ads" on saved_ads for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy "ws shopify products" on shopify_products for select using (is_member(workspace_id));
create policy "ws orders" on shopify_orders for select using (is_member(workspace_id));
create policy "ws order items" on shopify_order_items for select using (is_member(workspace_id));
create policy "ws spend" on ad_spend_daily for select using (is_member(workspace_id));
create policy "ws map" on campaign_product_map for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy "read presets" on presets for select using (workspace_id is null or is_member(workspace_id));
create policy "write presets" on presets for insert with check (workspace_id is not null and is_member(workspace_id));
create policy "update presets" on presets for update using (workspace_id is not null and is_member(workspace_id));
create policy "delete presets" on presets for delete using (workspace_id is not null and is_member(workspace_id));
create policy "ws generations" on generations for select using (is_member(workspace_id));
create policy "ws usage" on usage_counters for select using (is_member(workspace_id));

-- ========== Storage ==========
insert into storage.buckets (id, name, public) values ('generations','generations', false)
  on conflict (id) do nothing;
-- Ruta: generations/{workspace_id}/{generation_id}/{file}
create policy "ws reads own generations" on storage.objects for select to authenticated
  using (bucket_id = 'generations' and is_member(((storage.foldername(name))[1])::uuid));
