# Checklist de deploy (producción)

Pendientes acumulados hasta el primer deploy (Vercel + worker). Marcar al desplegar.

## Variables de entorno
- [ ] `LOG_HASH_SALT` definida en producción (obligatoria desde #39: sin ella las rutas autenticadas devuelven 500). Ver `apps/web/.env.example`.
- [ ] `KIE_WEBHOOK_SECRET` definida en producción (obligatoria con #44: sin ella el servidor no arranca). Generar con `openssl rand -base64 32`. Ver `apps/web/.env.example` y `/.env.example`.
- [ ] Resto de variables de `apps/web/.env.example` y del worker configuradas (sin secretos en el repo).
- [ ] Los previews de Vercel arrancan con `NODE_ENV=production`, así que necesitan **todas** las env obligatorias de producción: `LOG_HASH_SALT`, `KIE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` y `ENCRYPTION_KEY`. Sin ellas el servidor de preview no arranca (fail-fast de #44). No activar `NEXT_PUBLIC_USE_MOCKS=true` en previews.

## Supabase
- [ ] Decidir el check «Supabase Preview»: alinear el historial de migraciones remoto con `supabase/migrations/` o desactivar la integración (hoy falla con "Remote migration versions not found in local migrations directory"; no bloquea).
- [ ] Leaked-password protection activada en Auth.
- [ ] SMTP propio configurado para los emails de Auth.
- [ ] Migraciones aplicadas hasta la última de `main`.
- [ ] **Tras el merge de este PR:** K2 Jr. debe aplicar la migración **`0017_rls_sensitive_hardening.sql`** en el proyecto de staging ECOM y después en prod (no se aplica sola). Desplegar antes/junto con ella el código que escribe `generations` con service client (si no, el INSERT desde el cliente de usuario falla). Revoca writes de `authenticated` en `generations`, `shopify_stores`, `user_api_keys` y `subscriptions`, y crea el bucket privado `generations` con policies por prefijo `<uid>/`.

## Plataforma
- [ ] Rate limiting en las rutas API (persistente, no en memoria; empezar por `profile/username` y el webhook de kie).
- [ ] Webhook de kie autenticado: código en #44 (pendiente de merge). Queda configurar `KIE_WEBHOOK_SECRET` antes de desplegar. El rate limit de #44 es in-memory (por instancia); el persistente sigue en el ítem anterior.
- [ ] Fail-fast de mocks: código en #44 (pendiente de merge). `instrumentation.ts` aborta si `NODE_ENV=production` y faltan las env de Supabase, `LOG_HASH_SALT`, `KIE_WEBHOOK_SECRET`, o si `NEXT_PUBLIC_USE_MOCKS=true`.
- [ ] Store compartido de rate limit (Upstash o Postgres) antes del lanzamiento público: el límite in-memory de #44 vale solo por instancia y se reinicia en cada cold start.
- [ ] Cron en el servidor para sincronizar `generations` que se queden en `waiting` / `queuing` / `generating` (el poll o un job periódico; cubre también los callbacks antiguos que reciban 401 tras rotar el HMAC).
- [x] Tests RLS de 2 usuarios para `generations`, `shopify_stores`, `user_api_keys`, `subscriptions` y `profiles` (cubierto en el PR de la migración 0017) y `rls.yml` corriendo en push a `main` y en PRs que toquen `supabase/**`, `apps/web/src/lib/data/**` o `workers/tests/**`.
- [ ] **Pendiente:** endurecer y testear RLS de `presets` y `jobs` (este PR no los toca).
- [ ] Proyecto de Vercel y worker (Railway/Fly) creados.
- [ ] CI verde en `main` antes de desplegar.
