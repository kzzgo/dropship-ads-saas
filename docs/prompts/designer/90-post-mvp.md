# Designer-90 — POST-MVP (no ejecutar en el MVP)

**Estado:** backlog. Ejecutar **solo** cuando el CTO lo pida, después de 01–09 en `main`. Cada bloque es un prompt independiente: lánzalos por separado (uno por sesión) copiando la sección correspondiente.

Lectura común: `docs/specs/design/components.md` (secciones marcadas **[POST-MVP]**), `docs/specs/design/README.md` y las refs `docs/specs/design/refs/*`. Reglas comunes de `00-README.md` (sin hex, sin commits ni push, verificación con `npm run typecheck && npm run lint && npm test && npm run build`).

---

## P1 — FilterBar horizontal con chips y presets (components.md §4)
**Objetivo:** reemplazar el panel lateral del 05 por una barra superior de chips desplegables (Plataforma, País, Formato, Fecha, CTA, Score…), con "Más filtros" y presets guardados.
- Crear `apps/web/src/components/ads/filter-bar/{filter-bar,filter-chip,filter-presets}.tsx`.
- Cada chip es un Popover con MultiSelect (`components/ui/multi-select.tsx`) o con un rango; estado activo `border-primary bg-brand-subtle` con contador.
- Presets "Mis filtros" (DropdownMenu: guardar, aplicar, eliminar) mock en `lib/data/filter-presets.ts` con `// INTEGRATION(/api/filter-presets)`.
- Mantener los params de URL del 05 (mismas claves) y `ActiveFilterChips`.
- **Aceptación:** paridad de filtros con el panel; el panel lateral queda tras `?layout=panel` o se elimina, según decida el CTO.
- **No tocar:** `lib/data/ads.ts` (salvo nuevos params) ni `/api/ads`.

## P2 — DateRange con Calendar (components.md §5)
**Objetivo:** sustituir el Select de presets por un Popover con presets a la izquierda y `Calendar mode="range" numberOfMonths={2}`.
- `npx shadcn@latest add calendar` (añade `react-day-picker` y `date-fns`); crear `apps/web/src/components/ui/date-range-picker.tsx`.
- Límite duro de 60 días hacia atrás (`disabled={{ before: subDays(today, 60) }}`, nota "Máx. 60 días") y locale `es`.
- Params `from`/`to` ISO además de `range`; `range` sigue teniendo prioridad si llega solo.
- **Aceptación:** teclado accesible, rango visible en el trigger (`5 oct – 4 nov`), test de la conversión preset → from/to.

## P3 — Drawer flotante de 560 px para el detalle (components.md §16)
**Objetivo:** abrir el detalle de ad sobre el grid sin perder scroll ni filtros.
- Opción A (recomendada): rutas interceptadas `apps/web/src/app/(app)/@modal/(.)ads/[id]/page.tsx` + `@modal/default.tsx` en el layout de `(app)` (verificar API en `node_modules/next/dist/docs`). Opción B: `?ad=<id>` con Sheet client.
- Sheet `side="right"` `w-[560px] max-w-[calc(100vw-1rem)] m-2 rounded-2xl h-[calc(100dvh-1rem)] shadow-pop` que reutiliza los componentes de `components/ads/ad-detail/*` del 06.
- Navegación ←/→ entre ads del grid y Esc para cerrar; "Abrir página completa" → `/ads/[id]`.
- **Aceptación:** recargar con la URL del drawer abre `/ads/[id]` completa; el scroll del grid se conserva.

## P4 — Búsqueda global ⌘K (components.md §3)
- Crear `apps/web/src/components/layout/command-menu.tsx` con `CommandDialog` (ya instalado `command` en el 02).
- Atajo `⌘K`/`Ctrl+K` y botón `Kbd` en el SearchInput del topbar.
- Grupos: Navegación (NAV_SECTIONS), Anuncios (búsqueda por texto vía `listAds({ q, limit: 5 })`), Colecciones y Acciones (Nueva colección, Generar creatividad).
- `// INTEGRATION(/api/search)` para la búsqueda unificada.

## P5 — Shops / Productos y Tracker
- `/products` (hoy "Pronto" en el nav): grid de productos con ranking, `/products/[id]` y tienda; requiere datos de `data`.
- Tracker de tiendas competidoras (refs `shop-detail-analitica.jpg`): KPIs y gráfico con `KpiCard` y `chart`.

## P6 — Tablas avanzadas con TanStack (components.md §11)
- `@tanstack/react-table` en `components/ui/data-table.tsx`: columnas configurables, selección, paginación de servidor y densidad. Migrar `TopProductsTable` (08) y la vista lista de `/ads`.

## P7 — Sidebar colapsable (rail) y dark mode
- Sidebar `w-[--sidebar-width]` ↔ rail `w-14` con tooltips y persistencia en cookie (no localStorage).
- Toggle de tema con `next-themes` (ya instalado): validar contraste del bloque `.dark` de `tokens.v4.css` y quitar "light only" del README de diseño.

## P8 — Planes, paywall y Stripe (fase 2)
- `/billing` con tabla de planes (components.md §19), toggle mensual/anual y badge "Recomendado".
- Paywall (§20) conectado a Stripe Checkout y Customer Portal: `// INTEGRATION(/api/billing/*)`. Depende de que Backend implemente Stripe (fase 2 en `docs/prompts/EXECUTION_ORDER.md`).

## P9 — ROAS y fuentes de spend (fase 2)
- Desbloquear `RoasLockedCard` (08) cuando existan spend de Meta y CSV (`docs/specs/shopify-roas.md`); gráfico ventas vs spend y ROAS por día.
