# Prompt Claude Code — FE-02 Login UI

## Dependencias
- Tras **FE-01**
- **PR Backend** keys + onboarding obligatorio + gate (`profiles.onboarded_at`) disponible (prompt `docs/prompts/backend/2026-11-05-keys-ui-onboarding.md`)

## Leer
1. `docs/specs/frontend/02-login.md`
2. `docs/specs/auth-onboarding.md` (Auth magic link + Google)
3. `docs/specs/design/README.md` §8.1 (wireframe login, opcional split)
4. `apps/web/src/app/login/page.tsx`, `lib/supabase/*`, `lib/auth.ts`, `app/auth/callback/route.ts`

## Objetivo
Pulir **solo** `/login`: magic link + Google, **sin password**, AdRadar. Tras Auth, el gate Backend enruta a onboarding o `(app)`.

## Archivos a tocar
- `apps/web/src/app/login/page.tsx` (+ opcional `components/auth/login-form.tsx`)

## No tocar
- `onboarding/page.tsx`, Settings/keys, `lib/crypto`, `/api/keys`, gate middleware (Backend)
- No localStorage; no pedir nicho/país (fuera MVP)
- No commit/push; no loguear tokens

## Verificación
```bash
cd apps/web && npm run lint && npm run build
```
