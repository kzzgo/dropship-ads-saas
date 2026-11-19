# Designer-04 — Login y piel visual del onboarding

**Rama sugerida:** `feat/frontend-login` · **Depende de:** 03 **y** del PR de Backend `docs/prompts/backend/2026-11-05-keys-ui-onboarding.md` (onboarding con keys Claude y kie obligatorias, `profiles.onboarded_at`, gate de `(app)`) · **Misma sesión que:** `docs/prompts/frontend/02-login.md`

## Objetivo
1. `/login` con el layout partido del sistema (README §8.1): **magic link + Google, sin password**, marca AdRadar y estados de envío, error y link caducado.
2. Aplicar al `/onboarding` **que entrega Backend** solo la piel visual: AuthShell, Stepper y tarjetas. **Sin cambiar su lógica, sus pasos ni sus llamadas.**

## Leer
- `docs/specs/frontend/02-login.md`, que manda en lo funcional (fuera: nicho/país, `localStorage`, password).
- `docs/specs/auth-onboarding.md`, `docs/specs/design/README.md` §8.1 (wireframe login) y §8.11 (Connect Shopify, para el paso opcional de tienda), `components.md` §2 Input, §1 Button y §21 Stepper.
- Código: `apps/web/src/app/login/page.tsx`, `apps/web/src/app/onboarding/page.tsx` (versión de Backend), `apps/web/src/app/auth/callback/route.ts` (solo lectura), `apps/web/src/lib/supabase/client.ts` (solo lectura).

## Archivos
| Acción | Ruta |
|---|---|
| crear | `apps/web/src/components/auth/auth-shell.tsx` |
| crear | `apps/web/src/components/auth/login-form.tsx` (client) |
| crear | `apps/web/src/components/auth/google-icon.tsx` (SVG) |
| crear | `apps/web/src/components/onboarding/stepper.tsx` |
| editar | `apps/web/src/app/login/page.tsx` |
| editar (solo JSX y clases) | `apps/web/src/app/onboarding/page.tsx` |

## Especificación
**AuthShell** `{ children; aside?: ReactNode }`: `min-h-dvh grid lg:grid-cols-2 bg-background`.
- Columna izquierda: `flex flex-col px-6 py-8 lg:px-16`, con `<Logo variant="light" />` arriba y el contenido centrado en `max-w-[400px] w-full mx-auto my-auto`.
- Columna derecha (`hidden lg:flex`): `m-2 rounded-2xl bg-sidebar text-sidebar-foreground p-12 flex-col justify-between overflow-hidden`. Lleva el claim `text-4xl font-semibold` "Encuentra los anuncios que están ganando" con la palabra "ganando" en `text-brand-lime`, tres bullets con `Check text-brand-lime` ("Anuncios de Meta en UE y UK con score 0–100", "Guarda en colecciones", "Genera variantes con IA") y una tarjeta mock de AdCard estática (`rotate-[-3deg] shadow-pop`). Sin imágenes externas.

**Login** (`/login`):
- `h1.text-4xl font-semibold tracking-tight` "Entra en AdRadar" y subtítulo `text-base text-muted-foreground`.
- `Button variant="outline" size="lg" className="w-full"` con `GoogleIcon size-4`: "Continuar con Google".
- Separador "o" (`flex items-center gap-3 text-xs text-muted-foreground` con `Separator` a cada lado).
- Form: label `text-sm font-medium` "Email", `Input h-10` (`type="email"`, `autoComplete="email"`) y `Button size="lg" className="w-full"` "Enviar enlace mágico" con `loading`.
- **Estado enviado**: sustituye el form por un bloque `rounded-xl border bg-brand-subtle p-4` con `MailCheck text-primary` y el texto "Te hemos enviado un enlace a **email**. Caduca en 1 hora.", más `Button variant="link"` "Reenviar" (deshabilitado 30 s, con contador) y "Usar otro email".
- **Error**: `p.text-xs text-destructive` bajo el input (`aria-invalid` en el Input) y `toast.error` para fallos de red.
- **Link caducado** (`/login?error=link_expired` o el código que use `auth/callback`; compruébalo leyendo el route handler): banner `rounded-lg bg-warning-subtle text-sm p-3` "El enlace ha caducado. Te enviamos uno nuevo." con el CTA reenviar.
- Pie `text-xs text-muted-foreground`: "Al continuar aceptas los Términos y la Privacidad" (los enlaces van a `#` con `// INTEGRATION(legal)`).
- Lógica: si el prompt FE-02 cablea `supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: \`${origin}/auth/callback\` } })` y `signInWithOAuth({ provider: "google" })`, úsalo tal cual. Si faltan las env de Supabase, mantén un submit simulado (`setTimeout` 800 ms → estado enviado) con `// INTEGRATION(supabase-auth)`. **No** persistas nada en `localStorage`.

**Stepper** `{ steps: { id: string; label: string; optional?: boolean }[]; current: number }`: `ol.flex items-center gap-2`. Cada paso lleva un círculo `size-7 rounded-full border-2 text-xs font-semibold grid place-items-center` (completado: `bg-primary border-primary text-primary-foreground` + `Check size-3.5`; actual: `border-primary text-primary`; pendiente: `border-border text-muted-foreground`), label `text-xs font-medium` (`hidden sm:inline`) y línea `h-0.5 flex-1 bg-border` (`bg-primary` si está completado). Los opcionales llevan sufijo `text-muted-foreground` "(opcional)".

**Onboarding (piel):** envuelve el contenido actual de Backend en `AuthShell` (sin columna aside, o con la misma). Pon el `Stepper` arriba con los **pasos que defina Backend** (p. ej. Claude key → kie key → Shopify opcional), cada paso en `Card rounded-2xl p-6` y el pie `flex justify-between` (Atrás `ghost`, Continuar `default`, Omitir `link` solo en opcionales). Inputs de API key: `type="password"` con botón mostrar/ocultar (`Eye`/`EyeOff`, `aria-label`) y ayuda `text-xs text-muted-foreground` con enlace a dónde conseguir la key. Tras guardar, muestra solo `•••• last4` (lo devuelve `/api/keys`). Si el paso Shopify existe: input con sufijo `.myshopify.com` (`rounded-r-none` + span `bg-muted px-3 border border-l-0 rounded-r-lg text-sm text-muted-foreground`) y `Button` con fondo `bg-platform-shopify text-white` "Conectar con Shopify" → `/api/shopify/install?shop=`.

## Criterios de aceptación
- [ ] `/login`: Google + magic link, **sin password**, con los estados enviado (con reenviar a 30 s), error y caducado. Layout partido en ≥ lg y una sola columna en móvil.
- [ ] `/onboarding`: misma lógica, llamadas y pasos que dejó Backend (`git diff` solo muestra cambios de JSX y clases; ningún `fetch`, server action ni condición alterada).
- [ ] Ni nicho ni país en login ni en onboarding (fuera del MVP según FE-02).
- [ ] Sin `localStorage`. Sin hex. Copy AdRadar en español.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
git diff --stat -- src/app/onboarding   # revisar que solo cambia presentación
```

## NO tocar
- `src/app/auth/callback/route.ts`, `src/lib/supabase/*`, `src/lib/auth.ts`, `src/middleware.ts`, `src/app/api/keys/*`, `src/app/api/onboarding/*`, `src/lib/crypto.ts`.
- `src/app/(app)/settings/*` (Backend).
- Si el PR de Backend aún no está, **no** toques `/onboarding`: haz solo el login y avisa en el resumen.
