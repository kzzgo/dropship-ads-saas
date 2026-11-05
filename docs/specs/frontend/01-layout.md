# Spec FE-01 — App shell + tokens v4

## Objetivo
Shell design-system (sidebar 240, topbar 56, light, AdRadar) y **unificación de tokens** a Tailwind v4 según `docs/specs/design/tokens.v4.css`.

## Rutas / archivos
- `src/app/(app)/layout.tsx` → `AppShell`
- `src/components/layout/{app-shell,app-sidebar,app-topbar,logo,empty-state}.tsx`
- `src/app/layout.tsx`, `src/app/globals.css` (reemplazar theme por tokens.v4)
- Redirect `/` → `/ads`

## Componentes
| Pieza | Comportamiento |
|---|---|
| **Tokens** | Copiar/adaptar `docs/specs/design/tokens.v4.css` → `globals.css`. Marca AdRadar solo en bloque MARCA. Sin hex TrendTrack en JSX. |
| **AppShell** | Sidebar + panel contenido; main scroll `p-4 md:p-6`. |
| **AppSidebar** | `w-60` `bg-sidebar`; nav Ads, Productos, Colecciones, Shopify, Generador, Billing, Settings (si existe del PR Backend). |
| **AppTopbar** | `h-14`; search Enter → `/ads?q=`; menú usuario (Planes, Settings, Cerrar sesión). **Sin** enlace “Onboarding” como destino de producto (el gate Backend redirige). Sheet menú `<md`. Sin ⌘K (post-MVP). |
| **Logo** | AdRadar. |
| **EmptyState** | title, description, icon; `action?: ReactNode`. |

## Datos
Sin fetch. Avatar desde sesión Supabase si hay user; si no, fallback iniciales.

## Estados
Suspense topbar `h-14`; móvil Sheet.

## Criterios
- [ ] Tokens v4 del designer aplicados; scaffold oklch sustituido; solo light.
- [ ] Sidebar 240 / topbar 56; Inter; clases semánticas.
- [ ] `npm run lint` && `npm run build` OK en `apps/web`.
