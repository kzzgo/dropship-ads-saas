# Prompt Claude Code — FE-01 Layout + tokens v4

## Dependencias
Ninguna. **Primero** del lote frontend.

## Leer
1. `docs/specs/frontend/01-layout.md` + `README.md`
2. `docs/specs/design/tokens.v4.css` (obligatorio) + `docs/specs/design/README.md` §§1–2, 7
3. `components.md` §§14–15 (Sidebar, Topbar)
4. `apps/web/src/components/layout/*`, `app/(app)/layout.tsx`, `app/layout.tsx`, `app/globals.css`

## Objetivo
1) Sustituir theme provisional oklch de `globals.css` por **`docs/specs/design/tokens.v4.css`** (Tailwind v4 + shadcn). 2) Alinear AppShell/Sidebar/Topbar/Logo/EmptyState (240/56, light, AdRadar).

## Archivos a tocar
- `apps/web/src/app/globals.css` (unificar tokens)
- `components/layout/app-shell.tsx`, `app-sidebar.tsx`, `app-topbar.tsx`, `logo.tsx`, `empty-state.tsx`
- Opcional: root layout Inter / variables fuente
- Marca: solo bloque MARCA; sin TrendTrack

## No tocar
- login, onboarding, ads pages, `lib/data`, API, workers, migraciones
- No ⌘K; no Drawer; no commit/push; no secretos

## Verificación
```bash
cd apps/web && npm run lint && npm run build
```
