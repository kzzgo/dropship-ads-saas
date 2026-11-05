-- 0008_ads_search_view.sql — vista de lectura para el buscador (apps/web/src/lib/data/ads-db.ts).
-- Une ads con el score v1 para poder filtrar/ordenar por score_total en PostgREST.
-- security_invoker: aplica la RLS de ads/ad_scores (lectura para authenticated, 0002).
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
