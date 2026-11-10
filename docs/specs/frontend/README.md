# Specs Frontend (UI)

Contratos: `docs/CONTRACTS.md`, `docs/specs/auth-onboarding.md`, `docs/specs/ad-search.md`.  
Diseño: `docs/specs/design/` (+ `docs/specs/design/` si está montado): `README.md`, `tokens.css`, `tokens.v4.css`, `components.md`, `preview.png`.

## Índice (lote MVP UI)

| # | Spec | Prompt | Prioridad |
|---|---|---|---|
| 01 | [01-layout.md](01-layout.md) | [../../prompts/_archive/frontend/01-layout.md](../../prompts/_archive/frontend/01-layout.md) | 1 — shell + tokens v4 |
| 02 | [02-login.md](02-login.md) | [../../prompts/_archive/frontend/02-login.md](../../prompts/_archive/frontend/02-login.md) | 2 — tras layout **y** PR Backend (keys/onboarding/gate) |
| 03 | [03-ads-search.md](03-ads-search.md) | [../../prompts/_archive/frontend/03-ads-search.md](../../prompts/_archive/frontend/03-ads-search.md) | 3 — tras layout |
| 04 | [04-ad-detail.md](04-ad-detail.md) | [../../prompts/_archive/frontend/04-ad-detail.md](../../prompts/_archive/frontend/04-ad-detail.md) | 4 — tras 03 |

Onboarding (keys Claude+kie, `profiles.onboarded_at`, gate `(app)`) = **Backend**, no FE-02.  
Post-MVP UI: colecciones ricas, Shopify ROAS, generador, billing, FilterBar presets, Calendar, Drawer 560px, ⌘K.

## Convenciones

- **App:** `apps/web` — Next.js App Router + TS + Tailwind **v4** + shadcn/ui.
- **Marca:** **AdRadar**. Prohibido nombre/logo TrendTrack.
- **Tokens (FE-01):** unificar `globals.css` con `docs/specs/design/tokens.v4.css` (fuente de verdad designer para v4). Sustituir el theme oklch provisional del scaffold por esos tokens. MVP **solo light**. Inter, sidebar **240 px**, topbar **56 px**.
- **Tipos = contrato (CTO):** un solo modelo alineado a schema/`CONTRACTS.md`. `platform`: `'meta' | 'tiktok' | 'google'` (MVP Meta). Iconos FB/IG desde `publisher_platforms` (raw/mapper), **no** como `platform`. Score: `score_total` (0–100). Reach: `eu_total_reach` (nada de `engagementScore`). Display-only fields solo en **mapper** dentro de `lib/data/*`; **sin tipos paralelos** UI vs DB.
- **Datos:** `lib/data/*` async (mocks hoy → Supabase mañana). Pages no importan `lib/mocks` directo.
- **Filtros:** query params. Países del buscador: **solo UE+UK**; defaults de búsqueda/worker: **ES, GB, FR, DE, IT**.
- **Colecciones:** solo `name` (sin `description`/`color` en tipo ni UI).
- **Auth:** magic link + Google; **sin password**. Sin `localStorage` para preferencias de perfil.
- **Componentes shadcn:** reutilizar `components/ui/*`. Añadir `popover`+`command` si faltan para MultiSelect.
- **MVP componentes ads (designer):** `PlatformBadge`, `AdCardSkeleton`, MultiSelect (países/plataformas), Select presets de fecha 7/30/90/Todo, fila de chips activos + Limpiar.
- **Post-MVP (no implementar ahora):** Calendar completo, Drawer flotante 560px, búsqueda ⌘K, FilterBar con presets.
- **No en lotes FE:** commit/push, migraciones, `/api/ads/search` real, workers, Stripe.
