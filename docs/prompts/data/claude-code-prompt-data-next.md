# Prompt Claude Code — Data workers (siguiente corte)

Contexto: monorepo `kzzgo/dropship-ads-saas`, carpeta `workers/` (o la ruta que indique el CTO). Ya existe scaffolding en `/workspace/workers` de referencia (NO seguir tocando el árbol suelto cuando el monorepo esté listo; portar/alinear allí).

## Objetivo
Completar el módulo Data MVP según specs CTO, sin scraping web de Meta.

## Hecho (referencia local)
- Cola Postgres `scrape_jobs` + `FOR UPDATE SKIP LOCKED`
- MetaAdapter vía Graph `ads_archive` (UE/UK)
- Scoring v1 pesos 0.5 / 0.3 / 0.2 en config
- SQL `sql/001_data_mvp.sql` (ads, ad_snapshots, ad_scores, scrape_jobs, proxies + RLS)
- Tests scoring + dry-run OK
- Postgres local verificado: SKIP LOCKED reclama jobs

## Pendiente (implementar tú)
1. **Variantes post-ingest:** `creative_hash = sha256(normalize(body) + '|' + page_id)` donde normalize = lowercase, sin espacios/emojis/urls. Tras upsert de un job, agrupar y `UPDATE variants_count`. Columna + índice `creative_hash`. Hash imagen = fase 2.
2. **Engagement:** usar `eu_total_reach` (DSA) con `min(1, log10(1+reach)/log10(1+1e6))`; si falta, redistribuir peso 0.2.
3. **Países default:** env `DEFAULT_COUNTRIES=ES,GB,FR,DE,IT` (resto UE a demanda). Migrar `scrape_jobs.country` → `countries text[]` si hace falta.
4. **`fetch_ad`:** implementar en MetaAdapter; documentar si la API exige re-search + filter.
5. **No** integrar Apify/SearchAPI ni scrapear facebook.com/ads/library.
6. Actualizar README + `.env.example` + tests.

## Criterios de aceptación
- `pytest` verde
- `DRY_RUN=1 python -m src.worker --dry` OK
- Job de fixture produce `variants_count` > 1 cuando hay 2 ads mismo body+page
- Reach presente → engagement no nulo; ausente → pesos renormalizados
- N=200 ads/query

## Fuera de alcance
TikTok, estimación ventas reales, tracking Shopify ajenas, proveedores terceros, monorepo setup (lo lleva CTO).
