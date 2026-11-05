# Prompts — Integrations (Shopify fase 1)

Orden sugerido para Claude Code. Un archivo = una rama `feat/...` + PR a `staging`.
No empezar el siguiente hasta que el anterior pase `npm run typecheck && npm test` en `apps/web`.

Contratos: `docs/CONTRACTS.md`. Specs: `docs/specs/shopify-roas.md`, `docs/specs/integrations/shopify-dev-environment.md`.

| # | Archivo | Resumen |
|---|---------|---------|
| 01 | `01-fix-oauth-redirect-and-middleware.md` | Redirect post-OAuth y middleware alineados con rutas `(app)` |
| 02 | `02-align-shopify-migration-with-monorepo.md` | FK a `profiles` + `handle_updated_at` (sin `set_updated_at` duplicado) |
| 03 | `03-dedupe-token-helpers-and-harden-oauth.md` | Unificar crypto helpers; ownership/sesión en callback |
| 04 | `04-stats-contract-and-frontend-wiring.md` | Contrato stats canónico + cablear UI `/shopify` (sin mocks) |
| 05 | `05-staging-partner-checklist-and-env.md` | Checklist Partner/Vercel + alinear nombres de env en la spec |
| 06 | `06-error-handling-and-stats-rate-limit.md` | Errores HTTP contrato + rate limit básico en `/stats` |
| 07 | `07-gdpr-shop-redact-and-48h-cleanup.md` | `shop/redact` + limpieza 48h tras uninstall |
| 08 | `08-e2e-smoke-dev-store.md` | Smoke e2e contra dev store (script + checklist) |

**Fuera de alcance global (todos los prompts):** `write_products`, importación en un clic, Meta/TikTok Ads, ROAS, nunca imprimir secrets ni tokens en logs/PRs.
