# Designer-05 — Ads explorer: panel de filtros, chips activos, grid y AdCard

**Rama sugerida:** `feat/frontend-ads-search` · **Depende de:** 02, 03 · **Misma sesión que:** `docs/prompts/frontend/03-ads-search.md`. FE-03 manda en datos, tipos, mapper y query params; este prompt manda en la UI.

## Objetivo
Construir `/ads` con el aspecto del sistema: panel lateral de filtros (Selects del scaffold + MultiSelect), fila de chips de filtros activos con "Limpiar", grid de **AdCard** con **PlatformBadge**, **AdCardSkeleton**, paginación y estados vacío y error.

## Leer
- `docs/specs/frontend/03-ads-search.md` y `docs/specs/frontend/README.md` (contrato de tipos: `platform` `meta|tiktok|google`, `publisher_platforms`, `score_total`, `eu_total_reach`, `days_active`, `variants_count`, `countries[]`; params `q, countries, platforms, format, niche, cta, daysMin, daysMax, datePreset, sort, page`).
- `docs/specs/design/components.md`: tabla de alcance, **§4-MVP**, **§5-MVP**, §6 Range slider, §8 Badge/PlatformBadge, **§9 Ad card** (con su nota de adaptación), §17 Skeleton/Empty. **Ignora** §4/§5 completos (post-MVP).
- Refs: `docs/specs/design/refs/ads-explorer-grid.jpg`, `refs/ad-card-zoom.jpg`, `refs/ads-explorer-filtro-rango.jpg` y `docs/_archive/design-v3/preview.png` (bloque Ads explorer).
- Código: `apps/web/src/components/ads/{ad-card,ad-filters,save-to-collection}.tsx`, `apps/web/src/lib/data/ads.ts`, `apps/web/src/lib/labels.ts`, `apps/web/src/types/index.ts`.

## Archivos
| Acción | Ruta |
|---|---|
| crear | `apps/web/src/app/(app)/ads/page.tsx` (Server Component) |
| crear | `apps/web/src/app/(app)/ads/loading.tsx`, `apps/web/src/app/(app)/ads/error.tsx` |
| editar | `apps/web/src/components/ads/ad-card.tsx` |
| editar | `apps/web/src/components/ads/ad-filters.tsx` (re-estilo y MultiSelect; **conserva** `setParam/setMany/clearAll`) |
| editar | `apps/web/src/components/ads/save-to-collection.tsx` (solo el trigger: ver abajo) |
| crear | `apps/web/src/components/ads/platform-badge.tsx` |
| crear | `apps/web/src/components/ads/ad-card-skeleton.tsx` |
| crear | `apps/web/src/components/ads/active-filter-chips.tsx` |
| crear | `apps/web/src/components/ads/ads-pagination.tsx` |
| crear | `apps/web/src/components/ads/score-badge.tsx` |
| crear | `apps/web/src/lib/countries.ts` (UE+UK: código → nombre es-ES + bandera emoji) |

MultiSelect: usa `@/components/ui/multi-select` (creado en el 02). **No** crees `components/ads/multi-select.tsx` aunque FE-03 lo sugiera; si el 02 no se ejecutó, créalo en `components/ui/` según `components.md` §4-MVP.

## Especificación
**Página** (`/ads`):
```
<PageHeader title="Anuncios" count={total} actions={<Button variant="outline" size="sm" className="lg:hidden">Filtros (n)</Button>} />
<div className="flex gap-6 items-start">
  <aside className="hidden lg:block w-72 shrink-0 lg:sticky lg:top-0"><AdFiltersPanel/></aside>   // en <lg dentro de Sheet side="left"
  <section className="min-w-0 flex-1">
    <ActiveFilterChips/>            // solo si hay filtros
    {platforms incluye tiktok && <TikTokSoonBanner/>}
    <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">{AdCard × n}</div>
    <AdsPagination/>
  </section>
</div>
```
`searchParams` es una Promise en Next 16: haz `await` y parsea con un helper del mapper de FE-03.

**AdFiltersPanel** (§4-MVP): `rounded-xl border bg-card p-4 space-y-4`, con cabecera "Filtros" + "Limpiar". Orden de campos:
1. Texto (`SearchInput` sm).
2. Países (MultiSelect, solo UE+UK de `lib/countries.ts`; si `countries` está vacío, el resumen muestra "ES, GB, FR, DE, IT (por defecto)" en `text-muted-foreground`).
3. Plataformas (MultiSelect: Meta; TikTok y Google con `Badge soon` y `disabled`).
4. Formato, Nicho y CTA (Select).
5. Fecha (Select presets "Últimos 7 / 30 / 90 días / Todo" → `datePreset`).
6. Días activos (Slider 0–60 con valores `tabular` encima).
7. Ordenar (Select: Score · Días activos · Más recientes → `score_total|days_active|recent`).

Mantén `opacity-70` mientras haya transición pendiente.

**ActiveFilterChips** (§4-MVP): `flex flex-wrap items-center gap-2 mb-4`. Empieza con "N resultados" (`text-sm text-muted-foreground tabular`). Después, un chip por valor (`h-7 pl-2.5 pr-1 rounded-full border border-primary/40 bg-brand-subtle text-xs font-medium`), con un botón X `size-5` y `aria-label="Quitar filtro {Etiqueta}: {valor}"`. Al final, Button ghost xs "Limpiar". Quitar un chip borra ese valor y `page`.

**AdCard** (§9 adaptado al contrato), `article.rounded-xl border bg-card shadow-card overflow-hidden flex flex-col hover:shadow-pop transition-shadow`:
1. `p-3 space-y-2`:
   - Fila de métricas `flex items-center gap-1.5 text-2xs tabular whitespace-nowrap overflow-hidden`: `<PlatformBadge platform size="sm"/>` seguido de tres pills `h-6 px-1.5 rounded-md border inline-flex items-center gap-1`: `Gauge` score (`ScoreBadge`), `Eye` alcance UE (`formatCompact(eu_total_reach)`, o "—" si es null) y `Copy` variantes (`variants_count`).
   - Cabecera: avatar del anunciante (`size-8 rounded-full ring-1 ring-border`, fallback con iniciales), nombre de página `text-sm font-semibold truncate`, `PublisherIcons` (FB/IG 12 px en `text-muted-foreground`) y DropdownMenu ⋯ (icon-sm ghost, `aria-label="Más acciones"`): Ver detalle · Abrir landing ↗ · Copiar texto (toast "Texto copiado").
   - Estado: punto `size-1.5 rounded-full bg-success` si está activo (si no, `bg-muted-foreground`) + `{days_active} días` · `formatDateRange(first_seen, last_seen)` en `text-xs text-muted-foreground` + banderas (máx. 3 + "+n") a la derecha.
   - Copy: `text-sm line-clamp-2`.
2. Media `relative aspect-[4/5] bg-muted`: `next/image` `fill object-cover` (`unoptimized` si el host no está en `images.remotePatterns`). Si es vídeo, círculo `size-12 rounded-full bg-black/40 backdrop-blur text-white` con `Play`. Badge de formato `absolute top-2 left-2` `variant="inverse" size="sm"`. Media y título enlazan a `/ads/[id]`.
3. `p-3 space-y-1`: dominio de la landing (`text-2xs text-muted-foreground truncate`), título `text-sm font-semibold line-clamp-2` y CTA `Button variant="secondary" size="xs"` (`CTA_LABELS`), todo en `flex items-start gap-2`.
4. Footer `border-t p-2`: `SaveToCollection` con trigger `variant="secondary" size="sm" className="w-full justify-start"`, icono `Bookmark` y texto "Guardar en colección". Si el ad ya está guardado (prop opcional `saved`), `variant="default"`, `BookmarkCheck` y "Guardado".

Prop `density?: "default" | "compact"`: compact oculta la fila de métricas y el copy (para relacionados en el 06).

**ScoreBadge** `{ score: number }`: Badge sm `tabular`: `success` si ≥ 70, `warning` si ≥ 40, `neutral` en el resto, con `aria-label="Score {n} de 100"`.

**PlatformBadge** `{ platform: "meta" | "tiktok" | "google" | "shopify"; size?: "sm" | "md"; withLabel?: boolean; soon?: boolean }`: SVG propios inline (Meta ∞, TikTok nota, Google G, Shopify bolsa) con `fill="currentColor"` y color por clase (`text-platform-meta`, `text-platform-tiktok-red`, `text-platform-google`, `text-platform-shopify`). Contenedor `size-5`/`size-6 rounded-md bg-muted grid place-items-center` y `title`/`aria-label` con el nombre. `soon` añade `opacity-50` y un Tooltip "Próximamente". Exporta también `PublisherIcons { publishers: string[] }` (facebook, instagram, messenger, audience_network → SVG 12 px). Reutiliza los SVG FB/IG que ya hay en `ad-card.tsx`.

**AdCardSkeleton**: la misma caja que AdCard, con una fila de 3 `Skeleton h-6 w-14`, un círculo `size-8` y dos líneas (`h-3 w-32` y `w-20`), dos líneas de copy, `Skeleton aspect-[4/5] rounded-none` y botón `h-8`. `loading.tsx` muestra el PageHeader skeleton y 12 cards.

**AdsPagination**: `nav aria-label="Paginación" className="mt-6 flex items-center justify-between"`, con `text-sm text-muted-foreground` "Página X de Y · N anuncios" y Buttons outline sm "Anterior"/"Siguiente" (`ChevronLeft`/`ChevronRight`) como `<Link>` que conservan los params.

**Estados**:
- Vacío: `EmptyState` (`SearchX`) "Sin resultados con estos filtros" + acción "Limpiar filtros".
- Error (`error.tsx`, client): `EmptyState variant="error"` "No pudimos cargar los anuncios" + "Reintentar" (`reset()`).
- TikTok: banner `rounded-xl border bg-info-subtle p-3 text-sm` "TikTok llegará pronto. Por ahora mostramos solo anuncios de Meta (UE y UK)."
- Cuota: si el mapper expone `quotaExceeded` (402), muestra un banner `rounded-xl border border-primary/30 bg-brand-subtle` "Has alcanzado tus 20 búsquedas de hoy" con `Button variant="lime" size="sm"` "Mejorar plan" → `/billing` (`// INTEGRATION(ad-search): 402 quota_exceeded`).

## Criterios de aceptación
- [ ] `/ads` existe; en 1440 px se ven 4 columnas de cards con el panel de 288 px; en 390 px, 1 columna y el panel en Sheet.
- [ ] Al cambiar cualquier filtro se actualiza la URL y se resetea `page`; los chips reflejan exactamente los params y cada X quita solo su valor.
- [ ] Hay MultiSelect de países (solo UE+UK) y de plataformas; la fecha es un Select de presets, sin Calendar.
- [ ] AdCard muestra PlatformBadge, score, alcance UE, variantes, días activos y países; nada de `engagementScore` ni `likes`.
- [ ] `loading.tsx` con 12 AdCardSkeleton; vacío y error funcionando.
- [ ] Ningún import de `@/lib/mocks` en `app/` ni en `components/`; sin hex.
- [ ] Accesible: chips y botones de icono con `aria-label`; las cards son navegables con Tab.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
rg -n "lib/mocks" src/app src/components   # vacío
```
Manual: `/ads?countries=ES,FR&datePreset=30&sort=score_total` → 2 chips de país + 1 de fecha; pulsar "Limpiar" vuelve a `/ads`.

## NO tocar
- `/ads/[id]` (prompt 06), `/api/ads/*`, workers, supabase.
- No implementes FilterBar de chips-dropdown, preset tabs, Calendar ni ⌘K (prompt 90).
