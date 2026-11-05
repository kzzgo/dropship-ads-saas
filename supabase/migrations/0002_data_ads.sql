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
