# workers/ — módulo Data (MVP)

Ingesta Meta Ad Library **solo vía API oficial `ads_archive` (UE/UK)** → Supabase Postgres → scoring v1. Sin Redis: la cola es `scrape_jobs` (`FOR UPDATE SKIP LOCKED`).
Scraping propio y proveedores terceros (Apify, SearchAPI…): fase 2, sin código.

## Setup
```bash
pip install -r requirements.txt   # Playwright opcional (comentado)
cp .env.example .env
# Schema (fuente de verdad): ../supabase/migrations/ (p. ej. 0002_data_ads.sql) vía supabase db push / psql.
# El schema vive SOLO en supabase/migrations/ (el antiguo workers/sql fue eliminado en chore/cleanup-2026-11-05). Cambios de esquema = nueva migración.
```
## Ejecutar
- En seco (sin DB ni Meta, usa `fixtures/sample_ad.json`): `DRY_RUN=1 python -m src.worker --dry`
- Un job contra DB: `python -m src.worker --once` · bucle: `python -m src.worker`
- Tests: `pytest -q`

## Scoring v1 (pesos en `.env`, se renormalizan)
`score_total` se persiste y devuelve en escala **0–100** (CONTRACTS). Las señales internas `conversion_est`/`sales_est`/`engagement` siguen en 0–1.
- `conversion_est` 0.5 = longevidad (días activos + sigue activo)
- `sales_est` 0.3 = variantes/duplicados + nº países
- `engagement` 0.2; si falta, su peso se reparte proporcionalmente (0.625/0.375)
Son proxies heurísticos, no estimaciones reales de ventas/conversión.

Fuera de MVP: TikTok, estimación real de ventas, tracking de Shopify ajenas.

## Plataformas y países
- `meta` → `MetaAdapter`; cualquier otra (`tiktok`, `google`) → `StubAdapter`: devuelve `[]` y loguea "próximamente", sin red.
- `DEFAULT_COUNTRIES` (`.env`, p. ej. `ES,GB,FR,DE,IT`): países usados si el job no trae `countries`.

## Jobs zombie
`db.requeue_stale_jobs(conn, minutes=15)` reencola jobs `running` con worker muerto. Equivalente SQL para pg_cron:
```sql
-- update scrape_jobs set status='pending', locked_at=null, locked_by=null
--  where status='running' and locked_at < now() - interval '15 min';
```

## Cargar fixtures en una BD local

```bash
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres python -m src.load_fixtures
```

Usa el mismo pipeline que el worker (ads + snapshot + variantes + score v1) con `fixtures/sample_ad.json`.
Se niega a ejecutarse contra hosts de Supabase remotos salvo `--allow-remote`. No usar contra staging/prod.
