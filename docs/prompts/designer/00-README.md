# Prompts Designer → Claude Code (UI del MVP Catchr)


> **Addendum glass (05/11/2026):** [`docs/specs/design/glass.md`](../../specs/design/glass.md) — tokens y utilidades de cristal, radar de la landing, hover tilt y business card del perfil. Aún sin prompt de implementación.

Prompts autocontenidos, en español, **uno por sesión de Claude Code**, numerados en orden de ejecución.
Specs visuales canónicas: **`docs/specs/design/`** (`README.md`, `components.md`, `tokens.v4.css`, `preview.png`, `refs/*.jpg`).
Lanza las sesiones solo el CTO (ver `docs/prompts/EXECUTION_ORDER.md`). Ningún prompt hace commit ni push: la persona que revisa decide.

## Repo detectado (05/11/2026)
| Aspecto | Valor |
|---|---|
| App web | `apps/web` (Next.js **16.4**, App Router, React 19.3, `cacheComponents: true`) |
| Tailwind | **v4.3** CSS-first: `@import "tailwindcss"` en `apps/web/src/app/globals.css`, **no hay `tailwind.config`**, loader `@tailwindcss/turbopack` |
| shadcn | `apps/web/components.json`, style **`radix-nova`**, `baseColor: neutral`, primitivas de `radix-ui` (paquete único), `cn` del paquete `cn` vía `@/lib/utils` |
| UI existente | `src/components/ui/{avatar,badge,button,card,checkbox,dialog,dropdown-menu,input,select,separator,sheet,skeleton,slider,sonner,tabs}.tsx` |
| Faltan | `table, popover, command, tooltip, toggle-group, progress, scroll-area, switch` (+ `recharts` para charts) |
| Tema actual | tras #5–#12: tokens v4 (verde TrendTrack, light + `.dark`), Inter, marca AdRadar → **lo sustituye el 10** (Catchr v3: B/N solo dark, Geist, botón `action` metal verde) |
| Datos | `src/lib/data/*` async sobre `src/lib/mocks/*`; tipos en `src/types/index.ts` |
| Rutas `(app)` | existen `billing, collections, generator, products, shopify` (EmptyState) y `settings/keys` (Backend). **Faltan** `ads/page.tsx` y `ads/[id]/page.tsx` (la raíz redirige a `/ads` → hoy 404) |

## Orden de ejecución y dependencias

| # | Prompt | Depende de | Se combina con | Rama sugerida |
|---|---|---|---|---|
| 01 | [../_archive/designer/01-tokens-y-tema.md](../_archive/designer/01-tokens-y-tema.md) | — | **antes** de FE-01 | `feat/design-tokens` |
| 02 | [../_archive/designer/02-primitivas-shadcn.md](../_archive/designer/02-primitivas-shadcn.md) | 01 | antes de FE-01 | `feat/design-primitives` |
| 03 | [../_archive/designer/03-app-shell.md](../_archive/designer/03-app-shell.md) | 01, 02 | **misma sesión que** `../_archive/frontend/01-layout.md` | `feat/frontend-layout` |
| 04 | [../_archive/designer/04-login-onboarding.md](../_archive/designer/04-login-onboarding.md) | 03 + `../_archive/backend/2026-11-05-keys-ui-onboarding.md` | misma sesión que `../_archive/frontend/02-login.md` (la parte de onboarding, solo tras el PR de Backend) | `feat/frontend-login` |
| 05 | [../_archive/designer/05-ads-explorer-y-ad-card.md](../_archive/designer/05-ads-explorer-y-ad-card.md) | 02, 03 | misma sesión que `../_archive/frontend/03-ads-search.md` | `feat/frontend-ads-search` |
| 06 | [../_archive/designer/06-ad-detail.md](../_archive/designer/06-ad-detail.md) | 05 | misma sesión que `../_archive/frontend/04-ad-detail.md` | `feat/frontend-ad-detail` |
| 07 | [../_archive/designer/07-colecciones.md](../_archive/designer/07-colecciones.md) | 05, 06 | — | `feat/design-collections` |
| 08 | [../_archive/designer/08-dashboard-shopify.md](../_archive/designer/08-dashboard-shopify.md) | 02, 03 + `../_archive/integrations/INT-B.md` (solo visual) | — | `feat/design-shopify-dashboard` |
| 09 | [../_archive/designer/09-generador-ia.md](../_archive/designer/09-generador-ia.md) | 02, 03 + `../_archive/ai/2026-11-05-static-e2e.md` (solo visual) | — | `feat/design-generator` |
| 10 | [../_archive/designer/10-rebrand-catchr.md](../_archive/designer/10-rebrand-catchr.md) | `main` ≥ 2584f18 (#5–#18) | — (solo piel: tokens B/N dark, Geist, logo mono, brand, favicon/OG, Button `action`, grep) | `feat/design-rebrand-catchr` |
| 90 | [90-post-mvp.md](90-post-mvp.md) | 05, 06 | **no encolar en el MVP** | — |

Grafo: `01 → 02 → 03 → {04, 05} ; 05 → 06 → 07 ; 03 → 08 (tras integrations/INT-B) ; 03 → 09 (tras ai/static-e2e) ; {01…09} → 10`.

**01 y 02 van antes de FE-01**: el paso de tokens de `../_archive/frontend/01-layout.md` queda en verificar que `globals.css` ya es `tokens.v4.css`.

**"Se combina con"** significa: el prompt `frontend/0X` define la funcionalidad y el designer define el aspecto. Pásale los dos a la misma sesión (primero el de frontend y después el de designer) para no reescribir el mismo archivo dos veces.

## Alcance MVP (acordado con Frontend)
- MVP: panel lateral de filtros con Selects (scaffold) + **MultiSelect básico** (Popover+Command) + **fila de chips de filtros activos** con "Limpiar" encima del grid; **DateRange = Select de presets** (7/30/90 días/Todo); **PlatformBadge** SVG; **AdCardSkeleton**; detalle = **ruta `/ads/[id]`** (Dialog grande solo opcional).
- POST-MVP (`90-post-mvp.md`): FilterBar de chips-dropdown + preset tabs, DateRange con Calendar, Drawer flotante 560 px, búsqueda ⌘K, Shops/Tracker.
- Fase 2 de producto (no diseñar flujos reales): Stripe checkout, ROAS con Meta/TikTok spend.

## Reglas comunes (aplican a todos los prompts)
1. Lee `apps/web/AGENTS.md`: Next 16 tiene cambios incompatibles con lo que conoces. Antes de usar APIs de routing, `searchParams`, `params`, caching o `next/font`, consulta `apps/web/node_modules/next/dist/docs/`. `params`/`searchParams` son **Promises**.
2. **Cero hex en JSX/TSX.** Solo clases semánticas (`bg-primary`, `text-muted-foreground`, `bg-brand-lime`, `bg-platform-facebook`…). Los colores viven en `globals.css`.
3. Las páginas no importan `@/lib/mocks`. Los datos entran por `@/lib/data/*`. Si falta una función, se añade en `lib/data` con mock y comentario `// INTEGRATION(<endpoint>): …`.
4. Marca **Catchr** (C mayúscula, sin «e») desde `@/lib/brand` (creado en 01, valores del 10). No uses nombre ni logo de TrendTrack/AdRadar. Tema **solo dark** (`:root`), monocromo; el verde metálico solo en `variant="action"`.
5. Textos de UI en español (tuteo), números `Intl.NumberFormat("es-ES")` vía `@/lib/format` (creado en 02).
6. Accesibilidad: `aria-label` en botones de solo icono, foco visible y navegación por teclado (Radix).
7. **No tocar** salvo que el prompt lo diga: `src/app/api/**`, `src/lib/{supabase,shopify,ai,crypto*,auth,user-keys}*`, `src/middleware.ts`, `supabase/**`, `workers/**`, `.env*`. (`_reference/**` eliminado en chore/cleanup-2026-11-05.)
8. Sin commits ni push. Sin `npm audit fix` ni upgrades de dependencias existentes. Solo se instalan las dependencias que el prompt indique.
9. Verificación obligatoria al final de cada prompt: `cd apps/web && npm run typecheck && npm run lint && npm test && npm run build`. Si algo falla por un error previo ajeno, no lo empeores y anótalo en el resumen.

## Puntos de integración (marcadores)
Busca `INTEGRATION(` con `rg -n "INTEGRATION\(" apps/web/src`. Endpoints previstos: `/api/ads/search`, `/api/ads/:id`, `/api/collections`, `/api/saved-ads`, `/api/shopify/stats`, `/api/shopify/install`, `/api/generator/presets`, `/api/generator/runs`, `/api/keys`, Supabase Auth (magic link y Google).
