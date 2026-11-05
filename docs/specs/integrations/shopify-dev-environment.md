# Spec: entorno dev/staging para Shopify OAuth y webhooks

Estado: aprobado por el CTO (2026-11-05). Owner: Integrations Engineer.

## Decisión
- Desde el día 2, dev/staging se despliega en **Vercel con dominio fijo**. Shopify OAuth y los webhooks apuntan a ese dominio. No se usa túnel.
- **ngrok con dominio estático** queda solo como alternativa local opcional. Ahora no se crea ninguna cuenta.
- Las cuentas de Vercel o ngrok las pide el CTO a K2 Jr. para k cuando hagan falta.

## Configuración (Vercel)
- `SHOPIFY_APP_URL=https://<dominio-staging>` (sin barra final)
- App URL en el Partner Dashboard: `${SHOPIFY_APP_URL}`
- Allowed redirection URL: `${SHOPIFY_APP_URL}/api/shopify/callback`
- Webhook `app/uninstalled`: se registra por GraphQL en el callback hacia `${SHOPIFY_APP_URL}/api/shopify/webhooks/app-uninstalled`
- Compliance webhooks en el Partner Dashboard:
  - customers/data_request: `${SHOPIFY_APP_URL}/api/shopify/webhooks/customers-data-request`
  - customers/redact: `${SHOPIFY_APP_URL}/api/shopify/webhooks/customers-redact`
  - shop/redact: `${SHOPIFY_APP_URL}/api/shopify/webhooks/shop-redact`
- Env vars en Vercel (Preview + Production), nunca en el repo: `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` y las claves de cifrado de la util del Backend.
- Las Preview URLs de Vercel cambian con cada deploy, así que Shopify se apunta solo al dominio fijo asignado a la rama de staging.

## Alternativa local opcional (ngrok)
- `ngrok http --url=<nombre>.ngrok-free.app 3000` (1 dominio estático gratis por cuenta)
- `NGROK_AUTHTOKEN` va solo en `.env.local` (en gitignore) y nunca se commitea.
- Si se usa, hace falta una segunda app de Shopify ("dev") o cambiar temporalmente las URLs, porque Shopify admite una sola App URL por app.
- No usar el quick tunnel de cloudflared: la URL es aleatoria y obliga a reconfigurar la app cada vez.

## Criterios de aceptación
1. Instalar la app en la dev store desde `${SHOPIFY_APP_URL}/api/shopify/install?shop=<tienda>.myshopify.com` completa el OAuth y crea la fila en `shopify_stores`.
2. Al desinstalar llega `app/uninstalled`, que marca `uninstalled_at` y borra el token.
3. Los 3 webhooks GDPR responden 200 con HMAC válido y 401 con HMAC inválido.
4. `/api/shopify/stats?shop=...&range=7d|30d` devuelve las métricas de la dev store.
