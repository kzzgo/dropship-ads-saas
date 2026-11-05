# SaaS MVP — Inteligencia de ads para dropshippers

**Visión:** un único panel donde el dropshipper (1) descubre ads/productos ganadores, (2) ve su ROAS real (revenue Shopify vs spend Meta/TikTok) y (3) genera creatividades nuevas con IA usando sus propias API keys (BYOK). Cobro por suscripción con Stripe.

**Objetivo:** MVP en producción en 7 días. Todo lo que no sea imprescindible está marcado como **post-MVP**.

## Índice
| Doc | Contenido |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Componentes, flujos, ADRs, seguridad, riesgos |
| [../supabase/migrations/](../supabase/migrations) | Migraciones 0001–0005 (fuente de verdad); `schema.sql` = concatenación generada |
| [CONTRACTS.md](CONTRACTS.md) | Contratos entre módulos (cifrado, sesión, colas, APIs) |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ramas, PRs, specs y prompts (Claude Code) |
| [specs/integrations/shopify-dev-environment.md](specs/integrations/shopify-dev-environment.md) | Entorno dev Shopify |
| [reference/schema-design-v0.sql](reference/schema-design-v0.sql) | Diseño objetivo (workspaces, spend, ROAS) para migraciones futuras |
| [ROADMAP.md](ROADMAP.md) | Plan Día 1–7 y backlog |
| [specs/auth-onboarding.md](specs/auth-onboarding.md) | Auth, workspace, onboarding |
| [specs/ad-search.md](specs/ad-search.md) | Buscador de ads ganadores (Meta Ad Library API) |
| [specs/shopify-roas.md](specs/shopify-roas.md) | Shopify + Meta/TikTok Ads → ROAS |
| [specs/ai-generator.md](specs/ai-generator.md) | Presets .md + Claude → kie.ai |
| [specs/billing.md](specs/billing.md) | Stripe, webhooks, gating |
| [TOKEN_POLICY.md](TOKEN_POLICY.md) | Cuándo usar agentes potentes vs modelos baratos |

## Stack
Next.js (App Router) en Vercel · Supabase (Postgres, Auth, RLS, Storage) · Worker Python (Railway/Fly) leyendo la cola `scrape_jobs` con `FOR UPDATE SKIP LOCKED` · Stripe · Anthropic (Claude) + kie.ai (BYOK).

## Cómo arrancar (local)
```bash
# 1. Supabase local
npm i -g supabase && supabase init && supabase start
supabase db reset   # aplica supabase/migrations/0001..0005
# 2. Web
cd apps/web && cp ../../.env.example .env.local   # SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
                                       # STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, META_APP_ID/SECRET,
                                       # META_AD_LIBRARY_TOKEN, SHOPIFY_API_KEY/SECRET, TIKTOK_APP_ID/SECRET
npm i && npm run dev
stripe listen --forward-to localhost:3000/api/stripe/webhook
# 3. Worker
cd workers && pip install -r requirements.txt && cp .env.example .env.local && DRY_RUN=1 python -m src.worker
```
## Estructura
`apps/web` (Next.js: UI de Frontend + API/lib de Backend, AI e Integrations) · `workers/` (Data, Python) · `supabase/migrations` · `docs/`.
`apps/web/_reference/backend-pages` = páginas de Backend que chocaban con la UI de Frontend (excluidas del build) para fusionar.

> Repo git local en `main`, sin remoto ni push.
