# Spec — Shopify + ROAS (Meta/TikTok Ads)

## Alcance MVP
- **Hecho (Integrations):** OAuth offline Shopify, tokens cifrados (`shopify_stores`, AES-256-GCM `lib/crypto.ts`), webhooks `app/uninstalled` + GDPR, `GET /api/shopify/stats` (ventas, pedidos, AOV, top productos; 7d/30d). Admin API **2026-10**.
- **Scopes MVP: `read_products`, `read_orders`.** `read_analytics` → fase 2. Ojo: `read_orders` sin `read_all_orders` solo da **últimos 60 días**, y los datos de cliente requieren *protected customer data access* (no los pedimos en MVP).
- **Pendiente MVP:** Meta Marketing API OAuth (`ads_read`) + insights diarios por campaña; ROAS = revenue Shopify neto / spend, diario y por producto con mapeo manual campaña→producto.
- **TikTok Ads:** OAuth Business API si llega la aprobación; si no, **import CSV** de spend (plan B también para Meta).
- Post-MVP: atribución propia, COGS/beneficio, multi-tienda, `read_analytics`.

## Entornos de desarrollo (ver `specs/integrations/shopify-dev-environment.md`)
- **Staging en Vercel con dominio fijo asignado a la rama `staging`** desde el Día 2 (las Preview URLs cambian y rompen las redirect URLs de Shopify).
- Local: ngrok con dominio estático solo como alternativa, y requiere **una segunda app Shopify de dev** con sus propias URLs.

## User stories
1. Conecto mi tienda Shopify en 2 clics y veo ventas/pedidos/AOV.
2. Conecto mi cuenta de Meta Ads (o subo CSV) y veo spend diario.
3. Veo ROAS diario y por producto; asigno campañas a productos.
4. Si desinstalo la app, el token se borra.

## Endpoints
| Método | Ruta | Estado |
|---|---|---|
| GET | `/api/shopify/install?shop=x.myshopify.com` | ✅ |
| GET | `/api/shopify/callback` | ✅ HMAC + state cookie + sesión @supabase/ssr |
| GET | `/api/shopify/stats?shop=&range=7d\|30d` | ✅ |
| POST | `/api/shopify/webhooks/{app-uninstalled,customers-data-request,customers-redact,shop-redact}` | ✅ HMAC |
| GET | `/api/meta/install`, `/api/meta/callback` | ⏳ OAuth Facebook Login, scope `ads_read` |
| POST | `/api/spend/import` | ⏳ CSV `date,platform,campaign_id,campaign_name,spend,currency` |
| GET | `/api/roas?from=&to=&group=day\|product` | ⏳ |
| PUT | `/api/roas/mapping` | ⏳ campaña→producto |

Meta insights (**por verificar** versión): `GET /{act_id}/insights?level=campaign&time_increment=1&fields=campaign_id,campaign_name,spend,impressions,clicks,actions,action_values&time_range={...}`.
TikTok (**por verificar**): `GET /open_api/v1.3/report/integrated/get/` con `report_type=BASIC`, `data_level=AUCTION_CAMPAIGN`, métrica `spend`.

## Tablas
Existentes: `shopify_stores` (0004). **Pendiente de una migración futura (fase 2)** — 0006 ya es security_hardening; diseño pendiente en `docs/_archive/reference/schema-design-v0.sql`: `ad_accounts` (tokens cifrados mismo formato), `ad_spend_daily`, `campaign_product_map`, vista `roas_daily`. Pedidos: MVP los consulta en vivo vía GraphQL (`stats`); persistir `shopify_orders` solo si el cálculo por producto lo exige.

## Jobs
`ads_spend_sync` diario (backfill 30 días al conectar) en el worker o Vercel Cron.

## Errores
HMAC inválido → 401; `shop` mal formado → 400; state no coincide o sesión distinta → 403; token revocado (401 de Shopify) → marcar `uninstalled_at` y pedir reconexión; moneda distinta tienda vs ad account → mostrar aviso, sin conversión en MVP.

## Criterios de aceptación
- [x] Tienda dev instalada, token cifrado en BD (bytea + iv + key_version), no visible a `authenticated`.
- [x] Tests HMAC/shop-domain/stats/crypto en verde (18/18).
- [ ] Dashboard ROAS con revenue, spend (Meta o CSV) y ROAS diario de 30 días.
- [ ] Webhooks GDPR responden 200 y `shop/redact` borra la fila (verificación smoke: `docs/specs/integrations/shopify-smoke.md`).
- [ ] **Fase 2:** job limpieza 48h si no llega `shop/redact` (diferido; no en prompts INT-A/B).
