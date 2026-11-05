# Frontend 14 · Filtros de /ads: nicho, formato y score mínimo (datos reales)

> Rama `feat/ads-filters` desde main. Archivos de partida: `src/app/(app)/ads/page.tsx`, `src/components/ads/ad-filters.tsx`, `active-filter-chips.tsx`, `src/lib/data/ads-db.ts` (`applyAdFilters`, mapper), `src/lib/data/ads.ts`, `src/lib/data/advertisers.ts`, `src/types/index.ts`, `workers/src/adapters/meta.py`, `workers/src/models.py`, `supabase/schema.sql` (ads, ad_scores, scrape_jobs, vista `ads_search` de la 0008).

## Situación actual (verificada)
- `ads` **no tiene** columnas `niche` ni `format`. Hoy se filtran con `raw->>niche` / `raw->>format`, pero el worker de Meta **no rellena** esos campos, así que en datos reales nunca coinciden.
- `ads_search` (0008, security_invoker) = `ads.*` + `score_total` (ad_scores v1, coalesce 0) + `publisher_platforms`.
- **No existe tabla de anunciantes**: solo `ads.advertiser` (page_name) y `ads.page_id`. `lib/data/advertisers.ts` devuelve mocks.

## Tareas
1. **Migración `supabase/migrations/0013_ads_niche_format.sql`** (idempotente; al final de `schema.sql` y cabecera 0001..0013):
   - `alter table public.ads add column if not exists niche text, add column if not exists format text`, más el check `format in ('image','video','carousel')` (o null) con drop/add if exists.
   - Backfill desde `raw`, solo si es null: `niche = raw->>'niche'` y `format = lower(raw->>'format')`, cuando el valor sea válido.
   - Índices `ads_niche_idx` y `ads_format_idx` (if not exists).
   - Recrea `public.ads_search` con `with (security_invoker = true)`, exponiendo `niche` y `format`. Como `a.*` cambia de columnas, usa `drop view if exists … ; create view …` y repite el `grant select … to authenticated`. Deja el resto de la vista igual.
2. **Worker** (`workers/`):
   - En el mapper de Meta ads_archive, rellena `format`:
     - Si `raw` trae señales del creative (videos, imágenes o cards, según los campos que devuelva el adapter), `carousel` si hay más de una card o imagen, `video` si hay vídeo y `image` en el resto.
     - Si no las trae, usa el `media_type` de la búsqueda (IMAGE o VIDEO) cuando la query del job lo fijó.
     - Si no hay ninguna de las dos, deja null. No inventes.
   - Rellena `niche` desde `scrape_jobs.niche` del job que encontró el ad.
   - Añade los campos a `models.Ad` y al upsert en `db.py`, y escribe tests en pytest con las fixtures existentes.
3. **Filtros en la UI y los datos**:
   - nicho (select con los nichos del tipo `Niche`);
   - formato (select image, video o carousel);
   - **score mínimo**: slider de 0 a 100 con paso 5, que filtra `score_total >= min` contra ad_scores a través de `ads_search`.
   - `applyAdFilters` usa las columnas `niche` y `format` en vez de `raw->>`. El mapper de la fila lee las columnas primero y luego `raw`.
   - Todo vive en searchParams (`?niche=&format=&score_min=`), con un parser puro y tolerante (valores inválidos, que se ignoran; números fuera de rango, que se acotan a 0-100). El parser vive en `src/lib/ads/filters.ts` o junto a los tipos.
   - La página sigue siendo un Server Component que consulta con el cliente de servidor (RLS). Los chips de filtros activos reflejan los nuevos filtros.
4. **Anunciantes**: no hay tabla, así que **no la crees**. Haz que `listAdvertisers` y `getAdvertiserById` lean de la BD agregando `ads_search` (distinct `page_id`, con `advertiser`, conteo de ads y `max(score_total)` si es sencillo) cuando no se usen mocks (`shouldUseMocks()`). Indícalo en tu resumen.
5. **Tests (vitest)**: parser de filtros (vacío, válidos, inválidos, score fuera de rango, arrays) y `applyAdFilters` con un FilterBuilder fake (comprueba `eq('niche')`, `eq('format')` y `gte('score_total')`).

## Aceptación
- typecheck, test y build en verde; lint sin errores nuevos; pytest de workers en verde.
- Grep de marca y violeta vacío. Estilo v3: el verde solo en `action`; slider y selects con los componentes shadcn existentes.
- Haz commit solo de lo que cambies. No hagas push.
