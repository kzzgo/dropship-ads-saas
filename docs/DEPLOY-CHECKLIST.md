# Checklist de deploy (producción)

Pendientes acumulados hasta el primer deploy (Vercel + worker). Marcar al desplegar.


## Textos legales y listing de Shopify (BLOQUEANTE)

**Bloqueante antes de producción y antes del listing de la app pública de Shopify.** Hoy `/privacy` y `/terms` son holdings provisionales (sin política vigente) y deben llevar `robots: noindex` mientras lo sean. El email de soporte en `BRAND_SUPPORT_EMAIL` es el placeholder `soporte@example.com`. Según k, los textos legales se verán más adelante; este ítem permanece abierto hasta entonces.

- [ ] Publicar **textos legales reales** en `/privacy` y `/terms`: datos recogidos, uso, retención y borrado, GDPR, contacto real y razón social.
- [ ] Quitar el `noindex` al publicar esos textos (mientras sean provisionales deben seguir con `robots: noindex`).
- [ ] Poner el **email real de soporte** en `BRAND_SUPPORT_EMAIL` (`apps/web/src/lib/brand.ts`) y usarlo en footer, páginas legales y resto de la UI.


## Fotos de la landing (antes de producción)

- [ ] Revisar a mano las fotos de la landing (`apps/web/public/landing/` y `apps/web/public/landing/CREDITS.md`): sin marcas visibles, sin caras reconocibles junto a cifras o empresas ficticias, y confirmar que ninguna es Unsplash+.
- [x] Licencia de GSAP revisada: OK. La GSAP Standard License vigente (gsap.com/licensing, en vigor desde 30/04/2025, mod. 30/05/2025) permite uso comercial gratis, plugins incluidos; solo prohíbe construir un editor visual de animación que compita con Webflow, y Catchr no lo es. Decisión de k (vía K2 Jr., 16/11/2026): mantener GSAP.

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
- [ ] **Orden de la 0017 (cuando se mergee #45):** desplegar PRIMERO el código de la app y DESPUÉS aplicar a mano `0017_rls_sensitive_hardening.sql` en staging ECOM y luego en prod (no se aplica sola). Si la 0017 se aplica antes del deploy, `POST /api/generator/runs` responde 500 (el INSERT ya no está permitido al cliente de usuario).
- [ ] **Follow-up 0018** (PR `fix/profiles-column-grants`): `0018_profiles_column_grants.sql` concede UPDATE por columna en `profiles` (solo `username`, `display_name`, `bio`, `website`, `store_url`, `socials`, `avatar_path`, `onboarded_at`; hoy el dueño puede cambiar `plan`), revoca escritura de `anon`/`authenticated` en catálogo/sistema (`ads`, `ad_snapshots`, `ad_scores`, `ads_search`, `plan_limits`, `usage_counters`, `jobs`, `proxies`, `scrape_jobs`, `stripe_events`) y quita INSERT/UPDATE/DELETE de los default privileges. Tras el merge hay que aplicarla **a mano** en staging ECOM y luego en prod (no se aplica sola). Sin orden de deploy respecto al código de la app (no cambia la app). Las migraciones futuras deben hacer GRANT de escritura explícito. También revoca SELECT de `anon` en `profiles`, `ads`, `ad_snapshots`, `ad_scores`, `ads_search` y `usage_counters` (`plan_limits` sigue público). **Antes de prod, revisar `pg_default_acl` en staging ECOM**: `FOR ROLE postgres` sobra si las migraciones las aplica `postgres`, y no cubre los permisos por defecto de `supabase_admin`.
- [ ] **Follow-up:** endurecer y testear RLS de `presets` y `jobs`.

## Plataforma
- [ ] Rate limiting en las rutas API (persistente, no en memoria; empezar por `profile/username` y el webhook de kie).
- [ ] Webhook de kie autenticado: código en #44 (pendiente de merge). Queda configurar `KIE_WEBHOOK_SECRET` antes de desplegar. El rate limit de #44 es in-memory (por instancia); el persistente sigue en el ítem anterior.
- [ ] Fail-fast de mocks: código en #44 (pendiente de merge). `instrumentation.ts` aborta si `NODE_ENV=production` y faltan las env de Supabase, `LOG_HASH_SALT`, `KIE_WEBHOOK_SECRET`, o si `NEXT_PUBLIC_USE_MOCKS=true`.
- [ ] Store compartido de rate limit (Upstash o Postgres) antes del lanzamiento público: el límite in-memory de #44 vale solo por instancia y se reinicia en cada cold start.
- [ ] Cron en el servidor para sincronizar `generations` que se queden en `waiting` / `queuing` / `generating` (el poll o un job periódico; cubre también los callbacks antiguos que reciban 401 tras rotar el HMAC).
- [ ] Tests RLS en las tablas sensibles (`user_api_keys`, `shopify_stores`, `generations`, `subscriptions`, `presets`, `jobs`, `profiles`) y `rls.yml` corriendo en push a `main`.
- [ ] Proyecto de Vercel y worker (Railway/Fly) creados.
- [ ] CI verde en `main` antes de desplegar.
