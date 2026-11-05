# Spec: entorno staging Shopify (Vercel + Partner)

Estado: aprobado CTO (2026-11-05). Owner: Integrations. **Doc operativo** (no es prompt de Claude Code).

## Decisión
- Staging en **Vercel con dominio fijo** (rama `staging`). Sin túnel para OAuth/webhooks.
- ngrok dominio estático = solo alternativa local opcional (2ª app Shopify de dev).
- Cuentas Vercel/Partner: las pide el CTO a k.

## Env (nombres = código real)
Usar exactamente estos nombres (no `SUPABASE_URL` / `SUPABASE_ANON_KEY` a secas):

| Variable | Uso |
|----------|-----|
| `SHOPIFY_API_KEY` | Client ID Partner |
| `SHOPIFY_API_SECRET` | HMAC + token exchange |
| `SHOPIFY_APP_URL` | Origen HTTPS fijo, sin `/` final |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth SSR cookies |
| `SUPABASE_SERVICE_ROLE_KEY` | Servidor (ciphertext) |
| `ENCRYPTION_KEY` | 32 bytes base64 |
| `ENCRYPTION_KEY_VERSION` | default `1` |

Nunca commitear valores. En Vercel: Production + el entorno del dominio staging fijo (no Preview URLs efímeras).

## Partner Dashboard — checklist
1. App URL = `${SHOPIFY_APP_URL}`
2. Allowed redirection URL = `${SHOPIFY_APP_URL}/api/shopify/callback`
3. Scopes: `read_products`, `read_orders` (sin `write_products` / `read_analytics`)
4. Compliance webhooks:
   - `customers/data_request` → `${SHOPIFY_APP_URL}/api/shopify/webhooks/customers-data-request`
   - `customers/redact` → `${SHOPIFY_APP_URL}/api/shopify/webhooks/customers-redact`
   - `shop/redact` → `${SHOPIFY_APP_URL}/api/shopify/webhooks/shop-redact`
5. `app/uninstalled` lo registra el callback GraphQL → `/api/shopify/webhooks/app-uninstalled`
6. Pegar API key/secret solo en Vercel env

## Criterios de aceptación (ops)
1. Install desde `${SHOPIFY_APP_URL}/api/shopify/install?shop=<tienda>.myshopify.com` crea fila en `shopify_stores`.
2. Uninstall → `app/uninstalled` pone `uninstalled_at` y anula token.
3. GDPR webhooks: HMAC ok → 200; HMAC malo → 401.
4. `/api/shopify/stats?shop=…&range=7d|30d` responde métricas de la dev store.

## Fase 2 (backlog)
- Job/cron de limpieza **48h** tras `uninstalled_at` si no llega `shop/redact` (diferido; no en cola INT-A/B).
