# Checklist de deploy (producción)

Pendientes acumulados hasta el primer deploy (Vercel + worker). Marcar al desplegar.

## Variables de entorno
- [ ] `LOG_HASH_SALT` definida en producción (obligatoria desde #39: sin ella las rutas autenticadas devuelven 500). Ver `apps/web/.env.example`.
- [ ] Resto de variables de `apps/web/.env.example` y del worker configuradas (sin secretos en el repo).

## Supabase
- [ ] Decidir el check «Supabase Preview»: alinear el historial de migraciones remoto con `supabase/migrations/` o desactivar la integración (hoy falla con "Remote migration versions not found in local migrations directory"; no bloquea).
- [ ] Leaked-password protection activada en Auth.
- [ ] SMTP propio configurado para los emails de Auth.
- [ ] Migraciones aplicadas hasta la última de `main`.

## Plataforma
- [ ] Rate limiting en las rutas API (persistente, no en memoria; empezar por `profile/username` y el webhook de kie).
- [ ] Webhook de kie (`api/generator/webhooks/kie`) autenticado: token HMAC por generación en `callBackUrl`, comparación en tiempo constante, zod y rate limit.
- [ ] Fail-fast de mocks: `instrumentation.ts` aborta si `NODE_ENV=production` y faltan las env de Supabase o se usarían mocks (`lib/data/source.ts`).
- [ ] Tests RLS en las tablas sensibles (`user_api_keys`, `shopify_stores`, `generations`, `subscriptions`, `presets`, `jobs`, `profiles`) y `rls.yml` corriendo en push a `main`.
- [ ] Proyecto de Vercel y worker (Railway/Fly) creados.
- [ ] CI verde en `main` antes de desplegar.
