# Prompts para Claude Code
Carpetas por rol (frontend, backend, data, integrations, ai, designer); orden en `EXECUTION_ORDER.md`. Un archivo por tarea: `<rol>/AAAA-MM-DD-<tarea>.md` con: contexto (links a specs), alcance, archivos a tocar, criterios de aceptación, comandos de verificación (`npm run typecheck && npm test`, `pytest`).

Integrations (Shopify fase 1): `integrations/INT-A.md` → `integrations/INT-B.md` (índice en `integrations/README.md`).

Prompts ejecutados o descartados: `_archive/` (por rol cuando existe). `frontend/15`–`17` (landing v4 / PR #35, descartado) están en `_archive/frontend/`. `backend/21` y `frontend/18*`–`24` se archivan tras mergear sus PRs. Pendientes de merge: `backend/22`, `22b` (#44, auth del webhook de kie), `backend/23`, `23b`, `23c` (#45, RLS de tablas sensibles, migración 0017) y `backend/24`, `24b` (#46, grants de columnas de profiles, migración 0018); se archivan cuando se mergeen.
