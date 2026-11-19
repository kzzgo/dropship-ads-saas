# Orden de ejecución de prompts (Claude Code)
Una sola sesión de Claude Code a la vez (plan Pro de k), lanzada solo por el CTO con `env -u ANTHROPIC_API_KEY claude ...`.
Cada paso = 1 rama `feat/...` + 1 PR a `main`. No empezar el siguiente hasta que el anterior pase typecheck/tests.

1. **backend** — settings de keys + onboarding con keys Claude y kie.ai obligatorias, gate de `(app)`. Prompt: `backend/2026-11-05-keys-ui-onboarding.md`.
2. **data** — alinear workers con contratos: `score_total` 0-100, `StubAdapter`, requeue de jobs zombis. Prompt: `data/2026-11-05-workers-align-contracts.md`.
3. **ai** — generador: static E2E (reutiliza el gate de keys del paso 1). Prompt: `ai/2026-11-05-static-e2e.md`.
4. **frontend** — buscador conectado a datos reales, detalle, colecciones; sustituir mocks `src/lib/data/*` (+ `designer/` para UI y estados). Prompts: `frontend/`.
5. **integrations** — `integrations/INT-A.md` (OAuth, middleware, migración, tokens: bugs y seguridad), luego 6. `integrations/INT-B.md` (contrato de stats según CONTRACTS.md, UI /shopify sin mocks, errores y reauth). 05/08 son docs sin prompt; GDPR 48h en fase 2.

Fase 2 (no encolar): Stripe, ROAS con Meta/TikTok Ads.

Nomenclatura: `docs/prompts/<rol>/AAAA-MM-DD-<tarea>.md`. Contratos: `docs/CONTRACTS.md`.

Prompts de la landing v4 (`frontend/15`–`17`, PR #35, descartado) están en `_archive/frontend/`.
