# Spec FE-01 — App shell (layout)

## Objetivo
Shell visual alineado al design system: sidebar 240 px oscuro, topbar 56 px, panel de contenido claro, marca AdRadar. Base para todas las rutas `(app)`.

## Rutas
- Layout: `src/app/(app)/layout.tsx` → `AppShell`
- Componentes: `src/components/layout/{app-shell,app-sidebar,app-topbar,logo,empty-state}.tsx`
- Redirect raíz: `src/app/page.tsx` → `/ads` (mantener)

## Componentes
| Pieza | Comportamiento |
|---|---|
| **AppShell** | Body con sidebar; panel contenido `flex-1`; main `p-4 md:p-6` scroll. Ideal design-system: panel flotante `rounded-2xl` sobre canvas — aplicar si no rompe rutas actuales. |
| **AppSidebar** | `w-60`, `bg-sidebar`, logo h-14, nav: Ads, Productos, Colecciones, Shopify, Generador IA, Billing (+ Settings cuando exista). Activo: `bg-sidebar-accent`. Footer badge “MVP · datos mock” OK. |
| **AppTopbar** | `h-14`, search (Enter → `/ads?q=`), menú usuario (Planes, Onboarding, Cerrar sesión), Sheet menú en `<md`. |
| **Logo** | Radar + “AdRadar”; sin TrendTrack. |
| **EmptyState** | Título + descripción + icono; opcional `action` (slot) para CTAs. |

## Datos / tipos
Sin fetch propio. Nav hardcodeada. Avatar mock “AR” hasta Auth.

## Estados
- Loading topbar: fallback `h-14` (ya en Suspense).
- Móvil: sidebar en Sheet; desktop `hidden md:flex`.

## Criterios de aceptación
- [ ] Sidebar 240 px (`w-60`), topbar 56 px (`h-14`), solo light.
- [ ] Tipografía Inter (o sans del layout raíz); densidad texto app ~`text-sm` (13–14 px).
- [ ] Sin hex literales de marca TrendTrack; tokens CSS / clases semánticas.
- [ ] Rutas nav existentes resolubles (aunque páginas sean stub).
- [ ] `npm run build` y `npm run lint` OK en `apps/web`.
