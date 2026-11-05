# Designer-08 — Dashboard Shopify (fase 1: ventas, pedidos, AOV y top productos)

**Rama sugerida:** `feat/design-shopify-dashboard` · **Depende de:** 02, 03 **y** de `docs/prompts/integrations/INT-B.md`, que entrega el contrato de stats, `/shopify` sin mocks y los errores 401/404/409/502. Este prompt **solo cambia la presentación** de lo que deja INT-B.

## Objetivo
Dar a `/shopify` el aspecto del sistema con dos estados: **Conectar tienda** y **Dashboard** (KPIs 7d/30d y tabla de top productos). Incluye los estados de reautorización y error y una tarjeta de **ROAS en fase 2** bloqueada (sin datos de spend).

## Leer
- `docs/prompts/integrations/INT-B.md` y `docs/CONTRACTS.md` §Shopify: `{ range, currency, totalSales, orderCount, aov, topProducts[] }`, errores `409 { code: "shopify_reauth_required" }`, 404 tienda ajena o inexistente, 502 proveedor.
- `docs/specs/shopify-roas.md` (ROAS, Meta y CSV son fase 2: **no** implementar).
- `docs/specs/design/README.md` §8.11 (Connect Shopify) y `components.md` §11 Data table (MVP simple), §12 KPI, §17 Empty/Error, §20 Paywall/overlay.
- Ref: `docs/specs/design/refs/shop-detail-analitica.jpg` (estilo de KPIs).
- Código tras INT-B: `apps/web/src/app/(app)/shopify/page.tsx`, `apps/web/src/lib/data/shopify.ts`, `apps/web/src/types/index.ts`, `components/common/kpi-card.tsx` (del 06; si no existe, créalo según §12).

## Archivos
| Acción | Ruta |
|---|---|
| editar (presentación) | `apps/web/src/app/(app)/shopify/page.tsx` |
| crear | `apps/web/src/components/shopify/connect-shopify-card.tsx` (client) |
| crear | `apps/web/src/components/shopify/store-header.tsx` |
| crear | `apps/web/src/components/shopify/range-tabs.tsx` (client, escribe `?range=7d\|30d`) |
| crear | `apps/web/src/components/shopify/top-products-table.tsx` |
| crear | `apps/web/src/components/shopify/roas-locked-card.tsx` |
| crear | `apps/web/src/components/shopify/shopify-states.tsx` (reauth, error y skeleton) |
| crear | `apps/web/src/app/(app)/shopify/loading.tsx` |

## Especificación
**Sin tienda (404 o lista vacía) → ConnectShopifyCard** (§8.11), centrado `max-w-xl mx-auto mt-8`, `Card rounded-2xl p-8 space-y-6`:
- Arriba, Stepper del 04 (si existe) con "Dominio → Autorizar → Listo".
- Logos: `Logo` (solo el cuadro), `ArrowLeftRight text-muted-foreground` y `PlatformBadge platform="shopify" size="md"`.
- `h2.text-xl font-semibold` "Conecta tu tienda Shopify" y tres bullets con `Check text-primary`: "Ventas, pedidos y ticket medio de 7 y 30 días", "Tus productos más vendidos", "Sin acceso a datos de clientes".
- Input con sufijo `.myshopify.com` (ver 04) y validación `^[a-z0-9][a-z0-9-]*$` con error inline. `Button size="lg" className="w-full bg-platform-shopify text-white hover:bg-platform-shopify/90"` "Conectar con Shopify" → `window.location.href = /api/shopify/install?shop=<dominio>.myshopify.com`.
- Accordion o `details` "Permisos que pedimos": `read_products`, `read_orders` y la nota "Solo los últimos 60 días de pedidos".

**Con tienda → Dashboard**:
- `PageHeader title="Shopify"`; `StoreHeader` con `PlatformBadge shopify`, dominio `text-sm font-medium`, `Badge success dot` "Conectada" y `RangeTabs` (Tabs segmented "7 días" / "30 días") a la derecha.
- KPIs `grid gap-4 sm:grid-cols-2 xl:grid-cols-4` con `KpiCard`: **Ventas** (`formatCurrency(totalSales, currency)`), **Pedidos** (`formatNumber`), **Ticket medio (AOV)** (`formatCurrency`) y **ROAS** = `RoasLockedCard`.
- **RoasLockedCard**: KpiCard con contenido `blur-sm select-none` "3,2x" de ejemplo y overlay `absolute inset-0 grid place-items-center bg-background/70` con `Lock`, `Badge soon` "Fase 2" y el texto `text-xs` "Conecta Meta Ads para ver tu ROAS". **Sin** botón de conexión activo.
- **TopProductsTable** (Table del 02): columnas `#`, Producto (título `text-sm font-medium` `line-clamp-1`), Unidades (`text-right tabular`), Ingresos (`text-right tabular font-medium`) y "% del total" (barra `h-1.5 rounded-full bg-muted` con relleno `bg-primary` y porcentaje `text-xs tabular`). Ordenable por Unidades o Ingresos (`SortableTableHead`, ordenación en cliente). Sin productos: fila vacía "Sin ventas en este periodo".
- Pie `text-xs text-muted-foreground`: "Datos de Shopify Admin API · actualizados {hora}".

**Estados** (los códigos los produce INT-B; aquí solo se pintan):
- `409 shopify_reauth_required`: banner `rounded-xl border bg-warning-subtle p-4 flex gap-3` con `AlertTriangle text-warning`, "Necesitamos que vuelvas a autorizar tu tienda" y `Button size="sm"` "Reconectar" → install. Los KPIs se muestran en skeleton gris.
- `502`/otro: `EmptyState variant="error"` "Shopify no responde ahora mismo" + "Reintentar" (`router.refresh()`).
- Loading: header skeleton, 4 KPIs `h-[104px]` y 5 filas de tabla.
- 401: lo gestiona el gate; no hace falta UI propia.

## Criterios de aceptación
- [ ] Sin tienda, solo se ve la ConnectShopifyCard con validación; el CTA apunta a `/api/shopify/install?shop=…`.
- [ ] Con tienda: header, rango 7d/30d en la URL, 3 KPIs reales, la tarjeta ROAS bloqueada "Fase 2" y la tabla ordenable.
- [ ] Estados 409, error y loading renderizan como se describe.
- [ ] `git diff` de `lib/data/shopify.ts`, `api/shopify/**` y `lib/shopify/**` vacío (este prompt no toca datos).
- [ ] Sin mocks en el path de datos y sin hex (Shopify usa `bg-platform-shopify`).
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
git diff --stat -- src/lib src/app/api   # debe salir vacío
```

## NO tocar
- `src/app/api/shopify/**`, `src/lib/shopify/**`, `src/lib/data/shopify.ts`, tipos de stats, CONTRACTS (todo es de INT-B).
- Gráficos de ROAS, spend de Meta/TikTok o import de CSV (fase 2).
