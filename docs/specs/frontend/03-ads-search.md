# Spec FE-03 — Buscador de ads

## Objetivo
Pantalla principal: filtrar ads (query params), grid de cards, paginación. Datos vía `listAds` (mocks hoy).

## Rutas
- **Crear** `src/app/(app)/ads/page.tsx` (hoy falta; el dir solo tiene `[id]/`).
- Query params (`AdFilters`): `q`, `country`, `platform`, `format`, `niche`, `cta`, `daysMin`, `daysMax`, `dateFrom`, `dateTo`, `sort` (`days_active`\|`recent`\|`engagement`), `page` (default 1), `pageSize` (default 12).

## Componentes
| Pieza | Notas |
|---|---|
| **AdsPage** (server) | Lee `searchParams` → `listAds(filters)`; paralelizar `listAdvertisers` para logos. |
| **AdFiltersPanel** | Ya existe client; mantener sync URL. Filtros: texto, país, plataforma, formato, días activos (slider), fecha desde/hasta, CTA, nicho, orden. |
| **AdCard** | Thumb, formato, platforms, pageName, headline, daysActive, country, engagement; link a `/ads/[id]`; `SaveToCollection`. |
| **AdCardSkeleton** | 8–12 skeletons en loading (Suspense o fallback). |
| **Paginación** | Controles prev/next + “Página X de Y” / total; escriben `page` en URL. |
| **EmptyState** | Sin resultados → “Sin resultados…” + Limpiar filtros. |

Layout sugerido: aside filtros ~240–280 px + grid `grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]`. Topbar título “Anuncios” + badge contador `total` (opcional vía children/slot; si topbar no acepta título dinámico, H1 en página).

## Datos / tipos
- `listAds(filters): Promise<PaginatedResult<Ad>>` — `lib/data/ads.ts`
- `getAdvertiserById` / mapa de advertisers
- **No** llamar aún a `/api/ads/search` (contrato Data); mantener capa `lib/data`.

## Estados
| Estado | UI |
|---|---|
| Loading | Skeletons grid |
| Empty | EmptyState + limpiar |
| Error | EmptyState variante error + Reintentar (si hay error boundary) |
| Filtrando | opacity en panel (ya `pending`) |

## Criterios de aceptación
- [ ] Existe `/ads` con filtros listados y grid.
- [ ] Cambiar filtro actualiza URL y resultados; `page` se resetea al filtrar.
- [ ] Paginación funcional con mocks.
- [ ] Card navega a `/ads/[id]`.
- [ ] Sin import directo de `lib/mocks` desde la page.
- [ ] `npm run build` + `npm run lint` OK.
