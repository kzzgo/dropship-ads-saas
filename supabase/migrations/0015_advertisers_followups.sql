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
