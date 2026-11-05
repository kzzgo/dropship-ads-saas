# Spec FE-02 — Login (UI)

## Objetivo
UI de `/login` con **magic link + Google** (sin password), marca AdRadar. Construye **sobre el PR Backend** (keys UI, onboarding obligatorio Claude+kie, `profiles.onboarded_at`, gate a `(app)`).

**Fuera de este lote:** implementar/reescribir onboarding, Settings/keys, gate middleware — eso es Backend. FE-02 no usa `localStorage`. Nicho/país de onboarding = **fuera del MVP** (no pedirlos en login ni aquí).

## Dependencia
PR Backend keys+onboarding+gate mergeado o disponible en la rama de trabajo.

## Rutas
| Ruta | Rol FE-02 |
|---|---|
| `/login` | **Sí** — pulir UI |
| `/auth/callback` | No reescribir (ya existe) |
| `/onboarding` | **No** tocar (Backend) |

## UI Login
- Card (o split §8.1 design-system si cabe sin inflar alcance): logo AdRadar, email, CTA “Enviar magic link”, botón Google, errores Auth, link caducado + reenviar.
- **Sin** campo password.
- Tras Auth OK: el **gate Backend** decide `/onboarding` vs `/ads` según `onboarded_at` + keys.

## Datos
Helpers `lib/supabase/*`, `lib/auth.ts`. Sin secretos en client. Sin persistir nicho/país.

## Estados
Loading submit · error Auth · link caducado.

## Criterios
- [ ] `/login` magic link + Google; sin password.
- [ ] No toca onboarding/keys/crypto; no localStorage de perfil.
- [ ] Copy AdRadar; `npm run lint` && `npm run build` OK.
