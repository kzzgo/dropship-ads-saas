# Spec FE-02 — Login y onboarding

## Objetivo
UX de entrada lista para Supabase Auth (magic link + Google según `docs/specs/auth-onboarding.md`). Onboarding 3 pasos con skip en opcionales. Marca AdRadar.

> **Nota:** prompt backend `docs/prompts/backend/2026-11-05-keys-ui-onboarding.md` exige keys Claude+kie. Este lote UI **no** implementa ese override; deja el paso Shopify opcional como está y un hueco/comentario para el paso keys del backend. No duplicar Settings/keys aquí.

## Rutas
| Ruta | Rol |
|---|---|
| `/login` | Público |
| `/onboarding` | Tras registro / perfil sin `onboarded_at` |
| `/auth/callback` | Ya existe Route Handler — no reescribir lógica |

Fuera de `(app)` (sin sidebar).

## Componentes / UI
- **Login:** Card centrada, logo, email + (password **o** CTA “Enviar magic link” según helpers Auth disponibles). Botón Google. Link a onboarding/registro. Layout split 2 columnas del design-system (§8.1) **opcional** si el tiempo lo permite; mínimo = card actual mejorada.
- **Onboarding:** pasos Nicho → País/mercado → Shopify (skip). Progress bars. Persistencia: localStorage o `POST` mínimo si existe; al terminar → `/ads`. Si hay `profiles.onboarded_at` vía Supabase, usarlo; si no, mock redirect.
- Reutilizar shadcn `Card`, `Input`, `Button`, `Select`, `Separator`.

## Datos / tipos
- Labels: `NICHE_LABELS`, `COUNTRY_LABELS` (`lib/labels.ts`).
- Preferencias: niche, country (tipos `Niche`, `CountryCode`). Schema `profiles` hoy **no** tiene columnas niche/país — no inventar migración; guardar en client state / localStorage hasta que CTO añada columnas o endpoint.

## Estados
| Estado | UI |
|---|---|
| Loading submit | Button `loading` / disabled |
| Error Auth | texto `text-destructive` bajo el form |
| Link caducado | mensaje + reenviar (copy) |
| Paso incompleto | deshabilitar “Siguiente” si niche/país vacíos; Shopify siempre skipeable |

## Criterios de aceptación
- [ ] `/login` y `/onboarding` usables sin romper build; sin secretos en client.
- [ ] Onboarding: 3 pasos, Atrás/Siguiente, skip Shopify, fin → `/ads`.
- [ ] Copy sin TrendTrack; marca AdRadar.
- [ ] No tocar cifrado keys / `/api/keys` (lote backend).
- [ ] `npm run build` + `npm run lint` OK.
