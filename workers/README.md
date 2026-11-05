# workers/ — módulo Data (MVP)

Ingesta Meta Ad Library **solo vía API oficial `ads_archive` (UE/UK)** → Supabase Postgres → scoring v1. Sin Redis: la cola es `scrape_jobs` (`FOR UPDATE SKIP LOCKED`).
Scraping propio y proveedores terceros (Apify, SearchAPI…): fase 2, sin código.

## Setup
```bash
pip install -r requirements.txt   # Playwright opcional (comentado)
cp .env.example .env
psql "$DATABASE_URL" -f sql/001_data_mvp.sql
```
## Ejecutar
- En seco (sin DB ni Meta, usa `fixtures/sample_ad.json`): `DRY_RUN=1 python -m src.worker --dry`
- Un job contra DB: `python -m src.worker --once` · bucle: `python -m src.worker`
- Tests: `pytest -q`

## Scoring v1 (pesos en `.env`, se renormalizan)
- `conversion_est` 0.5 = longevidad (días activos + sigue activo)
- `sales_est` 0.3 = variantes/duplicados + nº países
- `engagement` 0.2; si falta, su peso se reparte proporcionalmente (0.625/0.375)
Son proxies heurísticos, no estimaciones reales de ventas/conversión.

Fuera de MVP: TikTok, estimación real de ventas, tracking de Shopify ajenas.
