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
