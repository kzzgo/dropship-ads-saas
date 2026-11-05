# Prompt Claude Code — FE-01 Layout (AppShell)

## Dependencias
Ninguna. **Ejecutar primero** del lote frontend.

## Leer antes de tocar código
1. `docs/specs/frontend/01-layout.md`
2. `docs/specs/frontend/README.md` (convenciones)
3. `/workspace/design-system/README.md` §§1–2, 7 (shell, tipografía, iconos) + `components.md` §§14–15 (Sidebar, Topbar)
4. Código actual: `apps/web/src/components/layout/*`, `apps/web/src/app/(app)/layout.tsx`, `apps/web/src/app/layout.tsx`, `apps/web/src/app/globals.css`

## Objetivo
Alinear AppShell / Sidebar / Topbar / Logo / EmptyState al design system (sidebar 240 px, topbar 56 px, light only, marca **AdRadar**). Sin nuevas pantallas de negocio.

## Archivos a tocar (esperados)
- `apps/web/src/components/layout/app-shell.tsx`
- `apps/web/src/components/layout/app-sidebar.tsx`
- `apps/web/src/components/layout/app-topbar.tsx`
- `apps/web/src/components/layout/logo.tsx`
- `apps/web/src/components/layout/empty-state.tsx` (añadir `action?: ReactNode` si falta)
- Opcional mínimo: `apps/web/src/app/globals.css` / root layout font Inter — **no** reescribir todo el theme; no copiar hex TrendTrack.

## No tocar
- Páginas de ads/login/onboarding (lotes 02–04)
- `lib/data/*`, `lib/mocks/*`, `lib/crypto*`, API routes, workers, supabase/migrations
- No instalar dependencias innecesarias; preferir shadcn ya en `components/ui`
- No commit/push; no imprimir secretos/`.env`

## Dependencia conocida (CTO)
Errores de tipos Lucide Facebook/Instagram y `Platform | "all"` — **no** son tu foco; si el build ya falla por ellos en otros archivos, no empeorar. Iconos de plataforma: SVG locales o `components/icons` propios.

## Comprobación final
```bash
cd apps/web && npm run lint && npm run build
```
Ambos sin errores.
