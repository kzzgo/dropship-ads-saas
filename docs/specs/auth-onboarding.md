# Spec — Auth y onboarding

## Alcance MVP
Supabase Auth (magic link + Google). Sesión con **@supabase/ssr (cookies)**; `middleware.ts` refresca la sesión. Trigger `handle_new_user` crea `profiles` (0001). Onboarding 3 pasos: nicho/países → (opcional) conectar Shopify → (opcional) API key kie.ai. Tenancy por `user_id` (workspaces/equipos post-MVP).

## User stories
1. Me registro con email o Google y llego al onboarding.
2. Puedo saltarme pasos opcionales y volver desde Ajustes.

## Rutas
`/login`, `/auth/callback` (exchange code), `/onboarding`, `/settings` (keys, integraciones). Helpers: `lib/supabase/{server,client,middleware}.ts` (Backend), `lib/auth.ts#getUserIdFromRequest`.

## Errores
Link caducado → reenviar; sesión ausente en API → 401; perfil inexistente → recrear en primer acceso.

## Criterios de aceptación
- [ ] Usuario nuevo tiene `profiles` y `subscriptions(plan=free)`.
- [ ] Páginas `(app)` redirigen a /login sin sesión.
- [ ] RLS: usuario A no ve datos de B (test con 2 usuarios).
