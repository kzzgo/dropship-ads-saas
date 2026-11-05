# Spec FE-04 — Detalle de ad

## Objetivo
Página **`/ads/[id]`** con creatividad, copy, métricas de contrato, anunciante y relacionados.

## Rutas
- **Crear** `src/app/(app)/ads/[id]/page.tsx`
- **MVP = solo página.** Drawer 560px / `?ad=` = **post-MVP**.

## Componentes
| Pieza | Contenido |
|---|---|
| **AdDetailPage** | `getAdById`; `notFound()` si null. |
| Media | `media_urls` / thumb; formato; **PlatformBadge** + publishers FB/IG si mapper los expone. |
| Copy | title/body (o headline/primaryText mapeados), CTA, `landing_url`. |
| Meta | `days_active`, first/last seen, `countries`, `score_total`, `eu_total_reach`, `variants_count`. No `engagementScore`/`likes` salvo que existan en snapshots y el mapper los exponga con nombres de contrato. |
| Anunciante | page/advertiser fields del mapper. |
| Acciones | SaveToCollection (`name` only); abrir landing; volver a `/ads`. |
| Relacionados | `listAdsByAdvertiser` / mismo `page_id` → `AdCard` compactas. |

## Datos
`getAdById`, advertisers/products vía `lib/data` + mapper contrato. Sin tipos paralelos.

## Estados
Skeleton detalle · not found · error.

## Criterios
- [ ] `/ads/[id]` OK con mocks contratados; id inválido → not found.
- [ ] Muestra score_total, eu_total_reach, PlatformBadge; sin Drawer MVP.
- [ ] `npm run lint` && `npm run build` OK.
