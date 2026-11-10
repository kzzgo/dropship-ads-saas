# Designer-06 — Detalle de ad (`/ads/[id]`)

**Rama sugerida:** `feat/frontend-ad-detail` · **Depende de:** 05 · **Misma sesión que:** `docs/prompts/frontend/04-ad-detail.md` (MVP = **solo página**; el Drawer de 560 px y `?ad=` son post-MVP, ver 90)

## Objetivo
Página de detalle con creatividad, copy, KPIs del contrato (score, alcance UE, días activos, variantes), países, anunciante, histórico, insight automático, acciones (guardar, abrir landing, generar variante con IA) y "Más de este anunciante".

## Leer
- `docs/specs/frontend/04-ad-detail.md`, que manda en datos (campos del contrato y mapper de `lib/data`).
- `docs/specs/ad-search.md` (user story 3 con histórico/snapshots; user story 5 "desde un ad lanzo el generador").
- `docs/specs/design/README.md` §8.4 y `components.md` §7 Tabs, §12 KPI, §13 Charts, §16 Modal (Insight box), §17.
- Refs: `docs/specs/design/refs/ad-detail-drawer-esquema.jpg` (estructura, aquí en página) y `refs/shop-detail-analitica.jpg` (estilo de KPIs y gráfico).
- Código tras el 05: `components/ads/{ad-card,platform-badge,score-badge,save-to-collection}.tsx`, `lib/data/ads.ts` (`getAdById`, `listAdsByAdvertiser`), `lib/data/advertisers.ts`.

## Archivos
| Acción | Ruta |
|---|---|
| crear | `apps/web/src/app/(app)/ads/[id]/page.tsx` |
| crear | `apps/web/src/app/(app)/ads/[id]/loading.tsx`, `apps/web/src/app/(app)/ads/[id]/not-found.tsx` |
| crear | `apps/web/src/components/ads/ad-detail/ad-media.tsx` |
| crear | `apps/web/src/components/ads/ad-detail/ad-kpis.tsx` |
| crear | `apps/web/src/components/ads/ad-detail/ad-insight.tsx` |
| crear | `apps/web/src/components/ads/ad-detail/ad-history-chart.tsx` (client) |
| crear | `apps/web/src/components/common/kpi-card.tsx` (reutilizable en el 08) |
| crear (`npx shadcn@latest add chart`) | `apps/web/src/components/ui/chart.tsx` + dependencia `recharts` |
| editar | `apps/web/src/lib/data/ads.ts`: añadir `getAdSnapshots(id)` mock con `// INTEGRATION(GET /api/ads/:id): snapshots` |

## Especificación
Layout (`params` es Promise → `await`):
```
<PageHeader backHref="/ads" title={advertiser/page name} actions={<SaveToCollection/> <Button variant="outline" size="sm" asChild><a target=_blank rel="noopener">Abrir landing ↗</a></Button> <Button variant="lime" size="sm" asChild><Link href={`/generator?source_ad_id=${id}`}>✨ Generar variante</Link></Button>} />
<div className="grid gap-6 lg:grid-cols-12">
  <div className="lg:col-span-5"><AdMedia/></div>                 // lg:sticky lg:top-0 self-start
  <div className="lg:col-span-7 space-y-6"> meta · AdKpis · AdInsight · Tabs(Resumen | Histórico) </div>
</div>
<section className="mt-10"><h2 className="text-xl font-semibold mb-4">Más de este anunciante</h2> grid AdCard density="compact" (máx. 8)</section>
```
- **Meta del encabezado** (bajo el título): `flex flex-wrap items-center gap-2 text-sm text-muted-foreground`, con `PlatformBadge withLabel`, `PublisherIcons`, el punto de activo y "{days_active} días", `formatDateRange(first_seen, last_seen)` y banderas con nombre (`CountryBadge`: bandera + código ISO en `sr-only`).
- **AdMedia**: `rounded-xl border bg-muted overflow-hidden`, `aspect-[4/5]` (o el ratio del asset). Vídeo: `<video controls muted playsInline preload="metadata" poster>` si hay URL de vídeo; si no, imagen con overlay de play desactivado. Carrusel: miniaturas `size-14 rounded-md` debajo para cambiar la imagen activa. Pie `flex justify-between p-2`: Badge de formato y `Button ghost xs` "Descargar" (`download`, `// INTEGRATION(storage): URL firmada`).
- **AdKpis**: `grid grid-cols-2 xl:grid-cols-4 gap-3` de `KpiCard variant="mini"`: Score (`ScoreBadge` grande, "de 100"), Alcance UE (`formatCompact`), Días activos y Variantes. Tooltip `Info size-3.5` en Alcance: "Alcance total en la UE declarado por Meta (DSA)".
- **KpiCard** `{ label; value: ReactNode; hint?: string; icon?: LucideIcon; delta?: number; variant?: "default" | "mini"; loading?: boolean }`: `default` es `rounded-xl border bg-card p-4 min-h-[104px]` con valor `text-3xl font-semibold tabular tracking-tight`; `mini` es `rounded-lg bg-muted/50 p-3` con valor `text-lg font-semibold`. `delta` se pinta con un Badge success o danger y flecha.
- **AdInsight** (§16 Insight box): `rounded-xl border border-primary/30 bg-brand-subtle p-4 flex gap-3` con `Lightbulb size-5 text-primary`. Reglas locales (puras, testeables en `tests/ad-insight.test.ts`), de las que se muestra la primera que aplique:
  1. `days_active ≥ 30` → "Evergreen: lleva {n} días activo. Buena señal de rentabilidad."
  2. `variants_count ≥ 5` → "Escalando: {n} variantes del mismo copy en circulación."
  3. `score_total ≥ 70` → "Top {score}: entre los anuncios mejor puntuados."
  4. En otro caso no se renderiza.
- **Tabs underline**:
  - *Resumen*: copy completo (`whitespace-pre-line text-sm`), título, CTA (Badge outline), landing (`text-info underline` truncada) y anunciante (logo, nombre, enlace a la tienda, nº de ads activos).
  - *Histórico*: `AdHistoryChart` con área del alcance por snapshot (`chart-1`, gradiente 25 %→0 %, `Tabs segmented` 30D/TODO, tooltip `rounded-lg border bg-popover text-xs`). Sin snapshots: `EmptyState` "Aún no hay histórico para este anuncio".
- **not-found.tsx**: `EmptyState` "Anuncio no encontrado" + `Button asChild` "Volver a anuncios" → `/ads`.
- **loading.tsx**: skeleton con la misma rejilla (media `aspect-[4/5]`, 4 KPIs `h-[72px]`, 6 líneas).
- Dialog grande: **no** en este lote (FE-04: MVP solo página).

## Criterios de aceptación
- [ ] `/ads/<id mock>` renderiza media, meta, 4 KPIs, insight (cuando aplica), tabs, acciones y relacionados; un id inventado da `not-found` con CTA.
- [ ] "Generar variante" navega a `/generator?source_ad_id=<id>`.
- [ ] Gráfico con `recharts` vía `components/ui/chart.tsx`, con colores por token (`var(--color-chart-1)`), nada de hex.
- [ ] Sin `engagementScore` ni `likes`; campos del contrato vía mapper.
- [ ] `tests/ad-insight.test.ts` en verde.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
```
Manual: desde `/ads`, clic en una card → detalle; volver conserva los filtros (usa `router.back()` si hay historial, si no `/ads`).

## NO tocar
- Grid y filtros de `/ads` (salvo `density="compact"` en AdCard), `/api/ads/*`, workers, supabase, `lib/ai`.
- Sin Drawer, sin `?ad=`, sin interceptar rutas (90).
