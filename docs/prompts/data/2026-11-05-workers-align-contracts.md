# Data — alinear workers con CONTRACTS + StubAdapter

**Rama:** `feat/data-workers-align` → PR a `staging`  
**Cwd:** `workers/`  
**No:** push, scraping web Meta, Apify/SearchAPI, tocar `apps/`, lanzar Claude Code tú mismo.

## Contexto
Specs: `docs/specs/ad-search.md`, `docs/CONTRACTS.md`.  
Migración canónica: `supabase/migrations/0002_data_ads.sql` (ya incluye creative_hash / countries / eu_total_reach).  
Estado actual `workers/`: MetaAdapter (`ads_archive` UE/UK), `fetch_ad`, `variants.py`, scoring log-reach, cola SKIP LOCKED, `pytest` 6 ok, dry-run ok. **No rehacer eso.**

## Alcance (solo esto)
1. **`score_total` 0–100** (CONTRACTS): hoy está en 0–1. Multiplica por 100 al persistir/devolver; actualiza tests y dry-run asserts. Deja señales internas `conversion_est`/`sales_est`/`engagement` en 0–1.
2. **`StubAdapter`**: en `src/adapters/stub.py`, implementa `PlatformAdapter` devolviendo `[]` + log/aviso "próximamente". Worker: plataforma ≠ `meta` → StubAdapter (TikTok/Google). Test unitario mínimo.
3. **Reencolar jobs zombie:** función `requeue_stale_jobs(minutes=15)` en `db.py` + SQL comentado/cron en README (`status='running' AND locked_at < now()-interval '15 min'` → `pending`). Test con Postgres si `DATABASE_URL` está set; si no, mock/skip.
4. **README `.env.example`:** documentar escala 0–100, StubAdapter, `DEFAULT_COUNTRIES`, y que `0002_data_ads.sql` es la fuente de schema (los `workers/sql/*.sql` son legacy/referencia; no divergir campos nuevos — si tocas schema, edita **solo** `supabase/migrations/0002_data_ads.sql` o añade `0006_…` si 0002 ya no se puede alterar).

## Fuera
API Next `/api/ads/*` (backend/frontend), Meta token real, monorepo setup, hash de imagen, proveedores terceros.

## Verificación
```bash
cd workers
.venv/bin/pytest -q
DRY_RUN=1 .venv/bin/python -m src.worker --dry
```
Criterios: tests verdes; `score_total` ∈ [0,100]; StubAdapter no llama red; dry-run imprime scores en escala 0–100.

## Archivos esperados
`workers/src/scoring.py`, `workers/src/models.py` (si hace falta), `workers/src/adapters/stub.py`, `workers/src/worker.py`, `workers/src/db.py`, `workers/tests/test_scoring.py`, `workers/tests/test_stub.py`, `workers/README.md`, `workers/.env.example`.
