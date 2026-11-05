-- 002: variantes por creative_hash, eu_total_reach, multi-país en scrape_jobs
alter table ads add column if not exists creative_hash text;
alter table ads add column if not exists eu_total_reach bigint;
create index if not exists ads_creative_hash_idx on ads (platform, creative_hash);
alter table ad_snapshots add column if not exists eu_total_reach bigint;

alter table scrape_jobs add column if not exists countries text[] not null default '{}';
update scrape_jobs set countries = array[country] where country is not null and countries = '{}';
alter table scrape_jobs drop column if exists country;
-- countries vacío ⇒ el worker usa DEFAULT_COUNTRIES (ES,GB,FR,DE,IT)
