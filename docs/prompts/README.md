# Prompts para Claude Code
Carpetas por rol (frontend, backend, data, integrations, ai, designer); orden en `EXECUTION_ORDER.md`. Un archivo por tarea: `<rol>/AAAA-MM-DD-<tarea>.md` con: contexto (links a specs), alcance, archivos a tocar, criterios de aceptación, comandos de verificación (`npm run typecheck && npm test`, `pytest`).

Integrations (Shopify fase 1): `integrations/INT-A.md` → `integrations/INT-B.md` (índice en `integrations/README.md`).

Prompts ejecutados o descartados: `_archive/` (por rol cuando existe). `frontend/15`–`17` (landing v4 / PR #35, descartado) están en `_archive/frontend/`. `backend/21` y `frontend/18*`–`24` se archivan tras mergear sus PRs.
