# Spec FE-03 — Buscador de ads

## Objetivo
`/ads`: filtros (URL) + grid + paginación vía `listAds`. Tipos/mapper alineados al contrato.

## Rutas
- **Crear** `src/app/(app)/ads/page.tsx`
- Query: `q`, `countries` (multi, ISO UE+UK), `platforms` (multi: meta|tiktok|google), `format`, `niche`, `cta`, `daysMin`/`daysMax`, `datePreset` (`7`|`30`|`90`|`all`) **o** equivalentes `dateFrom`/`dateTo` derivados, `sort` (`days_active`|`recent`|`score_total`), `page`, `pageSize` (12).

## Componentes MVP
| Pieza | Notas |
|---|---|
| **AdsPage** | Server: `searchParams` → `listAds`; mapper en `lib/data`. |
| **AdFiltersPanel** | Panel lateral. Texto; **MultiSelect** países (UE+UK; defaults ES,GB,FR,DE,IT); **MultiSelect** plataformas; formato; nicho; CTA; días activos (slider); **fecha = Select presets** 7/30/90/Todo (no Calendar); orden. |
| **MultiSelect** | shadcn **Popover + Command** (+ Checkbox). |
| **ActiveFilterChips** | Fila **encima del grid**: chip por filtro activo (quitables) + botón **Limpiar**. |
| **AdCard** | Media, `PlatformBadge`, page/advertiser, title/body, `days_active`, países, `score_total`, `eu_total_reach`; link `/ads/[id]`; SaveToCollection (colecciones solo por `name`). |
| **PlatformBadge** | SVG (simple-icons o SVG propio) Meta / TikTok / Google / Shopify. Publishers FB/IG = iconos secundarios desde `publisher_platforms` del mapper, no como `platform`. |
| **AdCardSkeleton** | 8–12 en loading. |
| **Paginación** | page en URL. |
| **EmptyState** | Sin resultados + Limpiar. |

Layout: aside filtros ~240–280px + grid `minmax(240px,1fr)`.

## Post-MVP (no hacer)
Calendar completo · Drawer flotante 560px · búsqueda ⌘K · FilterBar con presets/pills.

## Datos / tipos
- Contrato: `platform`, `eu_total_reach`, `score_total`, `countries[]`, `days_active`, `publisher_platforms` → display en mapper `lib/data` (sin tipo UI paralelo).
- Mocks deben respetar el mismo shape.
- No llamar `/api/ads/search` aún.

## Estados
Loading skeletons · empty · error · pending filtros.

## Criterios
- [ ] `/ads` con MultiSelect países/plataformas, presets fecha, chips activos + Limpiar, grid, paginación.
- [ ] Países solo UE+UK; PlatformBadge + AdCardSkeleton presentes.
- [ ] Cards → `/ads/[id]`; sin import directo de mocks; sort por `score_total` no `engagementScore`.
- [ ] `npm run lint` && `npm run build` OK.
