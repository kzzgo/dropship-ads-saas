# Prompt Claude Code — Backend: UI keys + onboarding obligatorio (Claude + kie)

## Contexto
- Repo: `kzzgo/dropship-ads-saas` (copia local `/workspace/saas-mvp`).
- Specs: `docs/specs/auth-onboarding.md`, `docs/CONTRACTS.md` (cifrado AES-256-GCM).
- **Decisión de k (override a la spec):** las API keys de **Claude y kie.ai son obligatorias** para completar onboarding (no opcionales).
- Backend ya tiene: `src/lib/crypto.ts`, `src/lib/user-keys.ts`, `src/app/api/keys/route.ts`, migración `supabase/migrations/0001_auth_keys.sql`.
- Referencia UI backend (ruta eliminada en chore/cleanup-2026-11-05; era `apps/web/_reference/backend-pages/settings/keys/page.tsx`) (+ login/dashboard/generator de referencia si hace falta copiar UX de formularios).
- Frontend actual: `src/app/onboarding/page.tsx` (pasos Nicho → País → Shopify; **sin** keys; no marca `profiles.onboarded_at`). Sidebar `(app)` sin enlace a Settings.

## Objetivo
Integrar la gestión BYOK (`claude` | `kie`) en la UI de Frontend y hacer que el onboarding **exija ambas keys** antes de entrar a `(app)`.

## Alcance (hacer)
1. **Ruta Settings keys**
   - Crear `src/app/(app)/settings/keys/page.tsx` (o `src/app/(app)/settings/page.tsx` con pestaña keys) portando la lógica de la antigua página de referencia (ruta eliminada en chore/cleanup-2026-11-05).
   - Usar componentes shadcn existentes (`Card`, `Button`, `Input`, etc.) y el look del AppShell.
   - GET/PUT/DELETE contra `/api/keys`; **nunca** mostrar plaintext; solo `last4` (+ `key_version`/`updated_at` si cabe).
   - Añadir entrada **Settings / API keys** en `src/components/layout/app-sidebar.tsx` (y topbar si aplica).

2. **Onboarding con keys obligatorias**
   - Extender `src/app/onboarding/page.tsx`:
     - Pasos sugeridos: Nicho → País → **API keys (Claude + kie)** → Shopify (opcional, se puede saltar).
     - El paso de keys debe guardar vía `PUT /api/keys` para **ambos** providers.
     - No permitir "Finalizar" / ir a `/ads` hasta que `GET /api/keys` reporte `claude` **y** `kie`.
     - Al completar: persistir preferencias de nicho/país si ya hay endpoint/columna; como mínimo `UPDATE profiles SET onboarded_at = now()` (Route Handler nuevo mínimo p.ej. `POST /api/onboarding/complete` o ampliar uno existente — crear solo si no hay).
   - Tras login: si `profiles.onboarded_at` es null **o** faltan keys → redirect a `/onboarding` (middleware o layout `(app)`).

3. **Guard de generador (coherencia)**
   - Mantener el 400 `missing_keys` de `lib/ai` / `api/generator/runs`; la UI de settings/onboarding es la forma de remediarlo.
   - Enlace claro desde el generador a `/settings/keys` cuando falten keys (si la página del generador ya muestra error, añadir CTA).

## Archivos a tocar (esperados)
- `apps/web/src/app/(app)/settings/keys/page.tsx` (nuevo)
- `apps/web/src/app/onboarding/page.tsx`
- `apps/web/src/components/layout/app-sidebar.tsx`
- Posible: `apps/web/src/middleware.ts` o `apps/web/src/app/(app)/layout.tsx` (gate onboarding)
- Posible: `apps/web/src/app/api/onboarding/complete/route.ts` (nuevo, mínimo)
- **No** reescribir `lib/crypto.ts` / `lib/user-keys.ts` / contrato de `/api/keys` salvo bug bloqueante.
- **No** tocar workers, Shopify OAuth, Stripe, ni migraciones salvo que falte una columna de nicho/país en `profiles` (si hace falta, migración `0006_…` mínima y documentarla).

## Criterios de aceptación
- [ ] Existe UI en Settings para guardar/actualizar/borrar keys `claude` y `kie`; respuesta API sin secretos.
- [ ] Onboarding no completa sin ambas keys guardadas.
- [ ] Usuario con sesión pero sin `onboarded_at` o sin ambas keys es redirigido a `/onboarding` al entrar en rutas `(app)`.
- [ ] Sidebar enlaza a Settings/keys.
- [ ] `npm run typecheck` (o el script equivalente del package) OK en `apps/web`.
- [ ] No se imprime ni loguea plaintext de keys ni `ENCRYPTION_KEY`.

## Verificación
```bash
cd apps/web
npm run typecheck
# Manual: login → onboarding pide Claude+kie → sin ellas no entra a /ads → con ambas llega a /ads → Settings muestra last4
```

## Fuera de alcance
- Lanzar Claude Code / push / crear PRs (lo hace el CTO).
- Stripe/billing, scraping, Shopify más allá del paso opcional ya mockeado.
- Cambiar providers o el esquema de cifrado.

## Rama sugerida
`feat/backend-keys-ui-onboarding`
