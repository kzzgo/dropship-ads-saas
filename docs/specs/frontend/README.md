# Specs Frontend (UI)

Specs de pantallas para Claude Code. Contratos de dominio: `docs/CONTRACTS.md`, `docs/specs/auth-onboarding.md`, `docs/specs/ad-search.md`. Diseño: `/workspace/design-system/` (`README.md`, `tokens.css`, `tailwind.config.ts`, `components.md`, `preview.png`).

## Índice (lote MVP UI)

| # | Spec | Prompt | Prioridad |
|---|---|---|---|
| 01 | [01-layout.md](01-layout.md) | [../../prompts/frontend/01-layout.md](../../prompts/frontend/01-layout.md) | 1 — shell |
| 02 | [02-auth-onboarding.md](02-auth-onboarding.md) | [../../prompts/frontend/02-auth-onboarding.md](../../prompts/frontend/02-auth-onboarding.md) | 2 — tras layout |
| 03 | [03-ads-search.md](03-ads-search.md) | [../../prompts/frontend/03-ads-search.md](../../prompts/frontend/03-ads-search.md) | 3 — tras layout |
| 04 | [04-ad-detail.md](04-ad-detail.md) | [../../prompts/frontend/04-ad-detail.md](../../prompts/frontend/04-ad-detail.md) | 4 — tras 03 |

Post-MVP en esta carpeta (aún no): colecciones UI rica, Shopify ROAS, generador, billing.

## Convenciones

- **App:** `apps/web` — Next.js App Router + TS + Tailwind + shadcn/ui.
- **Marca:** provisional **AdRadar** (`Logo`, textos). No usar nombre/logo de TrendTrack.
- **Diseño MVP:** Inter, densidad ~13 px, sidebar **240 px** (`w-60`), topbar **56 px** (`h-14`), **solo light**. Tokens canónicos del Product Designer en `/workspace/design-system/tokens.css` (HSL shadcn); el scaffold usa Tailwind v4 + oklch en `globals.css` — alinear sin romper shadcn (ver bloque v4 en design-system README).
- **Datos:** capa `src/lib/data/*` **async**. Hoy mocks (`src/lib/mocks/*`); mañana Supabase / Route Handlers. Las páginas **no** importan mocks directamente.
- **Filtros / estado URL:** query params (`q`, `country`, `platform`, `format`, `niche`, `cta`, `daysMin`, `daysMax`, `dateFrom`, `dateTo`, `sort`, `page`). Patrón ya en `AdFiltersPanel` / `AppTopbar`.
- **Componentes:** reutilizar `src/components/ui/*` (shadcn). No inventar Button/Input/Select/Dialog/Sheet/Skeleton si ya existen; ampliar con `cva` solo si la spec de diseño lo pide.
- **Rutas app autenticada:** grupo `(app)` con `AppShell`. Públicas: `/login`, `/onboarding`, `/auth/callback`.
- **Tipos:** `src/types/index.ts` (`Ad`, `Advertiser`, `Product`, `Collection`, `ShopifyStats`, `AdFilters`, `PaginatedResult`).
- **Dependencia CTO (no arreglar en estos lotes):** errores de tipos conocidos (iconos Lucide `Facebook`/`Instagram` inexistentes — ya hay SVG locales en `ad-card`; unión `Platform | "all"` en selects). Mencionar solo como prerequisito si bloquean el build.
- **No hacer en lotes UI:** push, migraciones, `/api/ads/search` real, Stripe, workers. Auth real Supabase se cablea en lote 02 solo a nivel UI + helpers existentes; si Auth no está configurado, mantener flujo mock pero con la UX final.

## Estructura relevante del scaffold

```
apps/web/src/
  app/(app)/layout.tsx          → AppShell
  app/(app)/ads/                → FALTA page.tsx; [id]/ vacío
  app/login|onboarding/page.tsx → stubs mock
  components/layout/*           → shell, sidebar, topbar, logo, empty-state
  components/ads/*              → ad-card, ad-filters, save-to-collection
  lib/data/*                    → listAds, getAdById, …
  types/index.ts
```
