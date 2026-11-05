# Prompt Claude Code — FE-02 Login + Onboarding

## Dependencias
Tras **FE-01** (layout/logo listos). No bloquea FE-03/04 (pueden ir en paralelo tras FE-01).

## Leer
1. `docs/specs/frontend/02-auth-onboarding.md`
2. `docs/specs/auth-onboarding.md` (producto)
3. `/workspace/design-system/README.md` §8.1 (wireframe login)
4. `apps/web/src/app/login/page.tsx`, `onboarding/page.tsx`, `lib/supabase/*`, `lib/auth.ts`, `app/auth/callback/route.ts`
5. **No implementar** el override de keys del prompt backend `docs/prompts/backend/2026-11-05-keys-ui-onboarding.md` (otro lote).

## Objetivo
Pulir UI de `/login` y `/onboarding` (AdRadar). Cablear Supabase Auth **solo si** helpers/env ya permiten magic link/Google sin inventar secretos; si no, dejar UX final con submit mock → `/ads` / `/onboarding` como ahora, sin romper build.

## Archivos a tocar
- `apps/web/src/app/login/page.tsx`
- `apps/web/src/app/onboarding/page.tsx`
- Opcional: pequeño client component `components/auth/*` para forms
- **No** crear Settings/keys; **no** migración `profiles` niche/país (usar state/localStorage)

## No tocar
- `lib/crypto.ts`, `/api/keys`, workers, Stripe, ads pages
- No commit/push; no loguear tokens

## Criterios
Ver checklist en la spec. Onboarding: Nicho → País → Shopify (skip) → `/ads`.

## Comprobación final
```bash
cd apps/web && npm run lint && npm run build
```
