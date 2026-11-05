# Spec FE-04 — Detalle de ad

## Objetivo
Página (y opcionalmente Sheet/drawer) con creatividad, copy, meta, anunciante y ads relacionados. Deep-link `/ads/[id]`.

## Rutas
- **Crear** `src/app/(app)/ads/[id]/page.tsx` (carpeta vacía hoy).
- Opcional MVP+: en `/ads?ad=ID` abrir Sheet 560 px (design-system §8.4 / components §16). Si el tiempo aprieta: **solo página completa**.

## Componentes
| Pieza | Contenido |
|---|---|
| **AdDetailPage** | `getAdById`; 404/`notFound()` si null. |
| Media | Image/video thumb; badge formato + platforms. |
| Copy | headline, primaryText, CTA label (`CTA_LABELS`), landing link externo. |
| Meta | daysActive, firstSeen/lastSeen, country, niche, engagementScore, likes/comments/shares (mocks). |
| Anunciante | `getAdvertiserById`: logo, name, storeUrl, activeAds. |
| Acciones | `SaveToCollection`; “Abrir landing”; back a `/ads` (o query previa). |
| Relacionados | `listAdsByAdvertiser(advertiserId, excludeAdId)` → grid compacto de `AdCard`. |

Reutilizar `Badge`, `Button`, `Card`, `Separator`, `Sheet` si drawer.

## Datos / tipos
- `getAdById`, `getAdvertiserById`, `listAdsByAdvertiser`, `getProductById` (si `productId`).
- Campos UI (`likes`, `engagementScore`, platforms facebook/instagram) son del **tipo mock**; schema Postgres (`eu_total_reach`, `score_total`, platform `meta`) diverge — no mapear Supabase en este lote. Anotar gap para CTO.

## Estados
| Estado | UI |
|---|---|
| Loading | Skeleton detalle |
| Not found | `notFound()` o EmptyState “Ad no encontrado” + volver |
| Error | mensaje + reintentar |

## Criterios de aceptación
- [ ] `/ads/[id]` renderiza ad mock existente; id inválido → not found.
- [ ] Muestra creatividad, copy, CTA, landing, métricas básicas, anunciante.
- [ ] Guardar colección usable (mock toast OK).
- [ ] Lista “Más de este anunciante” si hay datos.
- [ ] `npm run build` + `npm run lint` OK.
