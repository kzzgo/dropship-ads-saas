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
