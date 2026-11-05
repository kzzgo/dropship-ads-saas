# Orden de ejecución de prompts (Claude Code)
Cada paso = 1 rama `feat/...` + 1 PR a `staging`. No empezar el siguiente hasta que el anterior pase typecheck/tests.

1. **backend** — auth (@supabase/ssr, middleware), `lib/crypto.ts`, `/api/keys` (BYOK), migraciones 0001/0005, Stripe. Prompts: `backend/`.
2. **data** — ingesta Meta `ads_archive` (UE/UK), variantes, scoring, cola `scrape_jobs`, migración 0002; `PlatformAdapter` + stub. Prompts: `data/`.
3. **frontend** — buscador conectado a `/api/ads/search`, colecciones; sustituir mocks `src/lib/data/*`. Prompts: `frontend/` (+ `designer/` para UI/estados).
4. **integrations** — Shopify en staging (dominio fijo), Meta Ads spend/CSV, ROAS. Prompts: `integrations/`.
5. **ai** — generador presets → Claude → kie.ai, Storage. Prompts: `ai/`.

Nomenclatura: `docs/prompts/<rol>/AAAA-MM-DD-<tarea>.md`. Contratos: `docs/CONTRACTS.md`.
