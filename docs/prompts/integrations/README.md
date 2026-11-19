# Prompts — Integrations (Shopify fase 1)

Cola Claude Code (Pro): **2 prompts**. Orden: **INT-A → INT-B**. Una rama/PR por prompt a `staging`.

| ID | Prioridad | Archivo | Resumen |
|----|-----------|---------|---------|
| INT-A | P1 | `../_archive/integrations/INT-A.md` | OAuth→`/shopify`, middleware `(app)`, migración 0006 (`profiles` + `handle_updated_at`), unificar token helpers, sesión=state, bloquear reasignación de tienda |
| INT-B | P1 | `../_archive/integrations/INT-B.md` | API stats → contrato CONTRACTS (`currency`), UI `/shopify` sin mocks, errores/reauth |

**Diferido (fase 2, no encolar ahora):** limpieza GDPR 48h tras uninstall / job si no llega `shop/redact` (antes prompt 07). Los webhooks GDPR actuales (ACK + delete en `shop/redact`) se mantienen.

**No son prompts** (docs operativos):
- `docs/specs/integrations/shopify-dev-environment.md` — staging Vercel + Partner + nombres de env
- `docs/specs/integrations/shopify-smoke.md` — runbook smoke e2e

**Fuera de alcance global:** `write_products`, Meta/TikTok/ROAS, imprimir secrets.
