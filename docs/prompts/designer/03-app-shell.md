# Designer-03 — App shell: sidebar oscuro, topbar y panel flotante

**Rama sugerida:** `feat/frontend-layout` · **Depende de:** 01, 02 · **Misma sesión que:** `docs/prompts/frontend/01-layout.md`. FE-01 define la funcionalidad y este prompt el aspecto. Si FE-01 vuelve a pedir unificar los tokens y el 01 ya está aplicado, basta con comprobar `diff globals.css tokens.v4.css`.

## Objetivo
Aplicar el shell del sistema: sidebar **negro de 240 px** con secciones, panel de contenido **blanco flotante** (`rounded-2xl`, inset de 8 px sobre el negro), topbar de 56 px con título de página, contador y búsqueda, y menú móvil en Sheet. Marca AdRadar.

## Leer
- `docs/specs/design/README.md` §2 App shell y §7 Iconografía. `components.md` §14 Sidebar y §15 Topbar.
- Refs: `docs/specs/design/refs/ads-explorer-grid.jpg` (shell clásico), `refs/layout-2026-icon-rail.jpg` (solo referencia de colapsado) y `docs/_archive/design-v3/preview.png` (bloque "App shell").
- Código: `apps/web/src/components/layout/{app-shell,app-sidebar,app-topbar,logo,empty-state}.tsx`, `apps/web/src/app/(app)/layout.tsx`.
- Si `docs/prompts/backend/2026-11-05-keys-ui-onboarding.md` ya se ejecutó, el sidebar tiene un enlace a Settings: **consérvalo**.

## Archivos
| Acción | Ruta |
|---|---|
| editar | `apps/web/src/components/layout/app-shell.tsx` |
| editar | `apps/web/src/components/layout/app-sidebar.tsx` |
| editar | `apps/web/src/components/layout/app-topbar.tsx` |
| editar | `apps/web/src/components/layout/logo.tsx` |
| editar | `apps/web/src/components/layout/empty-state.tsx` |
| crear | `apps/web/src/components/layout/page-header.tsx` |
| crear | `apps/web/src/components/layout/nav-config.ts` |
| crear | `apps/web/src/components/layout/plan-usage-card.tsx` |
| crear | `apps/web/src/lib/data/account.ts` (mock) y exportarlo desde `apps/web/src/lib/data/index.ts` |

## Especificación
**AppShell**: `div.flex h-dvh bg-sidebar`. Contiene `<AppSidebar className="hidden md:flex" />` y el panel `div.flex min-w-0 flex-1 flex-col md:my-2 md:mr-2 md:rounded-2xl bg-background overflow-hidden`. Dentro del panel: topbar (dentro del `Suspense` actual) y `<main className="flex-1 overflow-y-auto px-4 py-4 md:px-6">`. En móvil el panel ocupa todo, sin radio.

`AppShell` es un Server Component: llama a `getAccountSummary()` y pasa el resultado como prop a `AppSidebar` (client). Con `cacheComponents: true`, leer cookies exige un límite de `Suspense`: envuelve el sidebar en `<Suspense fallback={<SidebarSkeleton/>}>` (consulta `node_modules/next/dist/docs` sobre `cacheComponents`).

**nav-config.ts** (fuente única de la navegación):
```ts
export type NavItem = { href: string; label: string; icon: LucideIcon; badge?: "new" | "soon"; disabled?: boolean };
export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  { title: "Descubrir", items: [ {href:"/ads",label:"Anuncios",icon:Megaphone}, {href:"/products",label:"Productos",icon:Package,badge:"soon",disabled:true} ] },
  { title: "Mi espacio", items: [ {href:"/collections",label:"Colecciones",icon:Bookmark}, {href:"/generator",label:"Generador IA",icon:Sparkles,badge:"new"} ] },
  { title: "Tienda", items: [ {href:"/shopify",label:"Shopify",icon:ShoppingBag} ] },
];
export const NAV_FOOTER: NavItem[] = [ {href:"/billing",label:"Planes",icon:CreditCard} /* + {href:"/settings/keys",label:"Ajustes",icon:Settings} si existe la ruta */ ];
```
Products queda `soon` porque su página es un EmptyState; si ya está implementada, quita `disabled`.

**AppSidebar** (§14):
- `aside.w-60 shrink-0 flex flex-col bg-sidebar text-sidebar-foreground px-3 py-4`, sin `border-r`.
- Header `h-10 mb-2 px-1`: `<Logo variant="dark" />`.
- Título de sección: `px-2 pt-4 pb-1 text-xs font-medium text-sidebar-muted-foreground`.
- Item: `h-9 px-2 rounded-lg flex items-center gap-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground`, icono `size-[18px]`.
- Activo (`pathname === href || startsWith(href + "/")`): `bg-sidebar-accent text-sidebar-foreground` y `aria-current="page"`.
- Badge `new` = `<Badge variant="brand" size="sm">Nuevo</Badge>`. `soon`/`disabled` = `opacity-50 pointer-events-none` + `<Badge variant="soon">Pronto</Badge>`.
- Footer `mt-auto space-y-2`: `PlanUsageCard`, items de `NAV_FOOTER` y bloque de usuario `h-12 px-2 rounded-lg hover:bg-sidebar-accent`: avatar `size-8 rounded-lg`, nombre `text-sm font-medium`, email `text-2xs text-sidebar-muted-foreground truncate`, icono `ChevronsUpDown`. Abre el DropdownMenu de cuenta, que se mueve aquí desde el topbar: **Planes** (`/billing`), **Ajustes** (`/settings/keys` si existe) y **Cerrar sesión**. No pongas "Onboarding" (lo decide el gate de Backend; spec FE-01).
- Quita el badge "MVP · datos mock" (o déjalo solo cuando `NODE_ENV !== "production"`, en `text-2xs`).

**PlanUsageCard** (§20 variante sidebar): `rounded-xl bg-sidebar-accent p-3 space-y-2`. Muestra el plan (`text-sm font-semibold`), `Progress` `h-1.5 bg-white/10` con indicador `bg-brand-lime`, el texto "23/30 búsquedas hoy" y `Button variant="lime" size="xs" className="w-full"` "Mejorar plan" → `/billing`.

**lib/data/account.ts** (mock):
```ts
export type AccountSummary = { name: string; email: string; plan: "free" | "starter" | "pro"; usage: { searchesToday: number; searchesLimit: number } };
export async function getAccountSummary(): Promise<AccountSummary> // INTEGRATION(supabase-auth + usage_counters): perfil + plan_limits
```
Nombre y email: lee la sesión con `createClient()` de `@/lib/supabase/server` (solo lectura, `auth.getUser()`). Si no hay sesión o faltan las env, usa el fallback `"Demo"` / `"demo@adradar.example"` (spec FE-01: avatar desde la sesión e iniciales como fallback). El plan y el uso son mock: `free`, 12/20 (la spec de ad-search fija 20 búsquedas/día en free) `// INTEGRATION(usage_counters/plan_limits)`.

**AppTopbar** (§15): `header.h-14 shrink-0 flex items-center gap-4 border-b px-4 md:px-6 bg-background`. A la izquierda va el botón del menú móvil (Sheet `side="left"`, `w-60 p-0 bg-sidebar`, con `AppSidebar` dentro). En el centro, `SearchInput variant="filled"` `w-full max-w-[400px] mx-auto`, placeholder "Buscar anuncios, anunciantes…". **Conserva la lógica actual de `onSearch`** (Enter → `/ads?q=`, resetea `page`). A la derecha, el slot `actions` (vacío por defecto) y un icon button de ayuda `HelpCircle` (ghost, `aria-label="Ayuda"`). El avatar se va al sidebar.

**PageHeader** (título dentro de la página, porque el topbar es global): `{ title: string; count?: number; description?: string; actions?: ReactNode; backHref?: string }` → `div.flex items-center gap-3 mb-4`, `h1.text-2xl font-semibold tracking-tight`, contador `<Badge variant="outline" size="md" className="tabular">{formatNumber(count)}</Badge>`, acciones `ml-auto flex gap-2`, back `Button ghost icon-sm` con `ArrowLeft`.

**Logo**: `variant: "dark" | "light"`. Cuadro `size-8 rounded-lg bg-logo-gradient grid place-items-center` con `Radar size-[18px] text-black` y `BRAND_NAME` en `text-lg font-semibold` (blanco en `dark`, foreground en `light`). Sin el `<span class="text-brand">` partido.

**EmptyState** (§17): añade `action?: ReactNode` y `variant?: "default" | "error"`. Contenedor `flex flex-col items-center justify-center text-center py-16 px-6 gap-3` sin `min-h-[50vh]` dashed; para pantallas completas, `className`. Icono en `size-12 rounded-2xl bg-muted` (en `error`: `bg-danger-subtle text-danger`). Título `text-md font-semibold`; descripción `text-sm text-muted-foreground max-w-sm`.

## Criterios de aceptación
- [ ] Desktop ≥ md: sidebar negro de 240 px y panel blanco con 8 px de margen arriba, abajo y a la derecha, `rounded-2xl`; el scroll ocurre solo en `<main>`.
- [ ] El item activo se resalta en `/ads`, `/ads/x`, `/collections` y `/generator`, y "Productos" aparece como "Pronto".
- [ ] Móvil: el botón de menú abre el sidebar oscuro en Sheet y se cierra al navegar.
- [ ] Enter en la búsqueda navega a `/ads?q=…` desde cualquier ruta.
- [ ] PlanUsageCard y bloque de usuario renderizan con datos de `getAccountSummary()` (ningún import de mocks en componentes).
- [ ] Las páginas stub existentes siguen renderizando con el nuevo EmptyState.
- [ ] Contraste: los textos del sidebar usan `sidebar-foreground` o `sidebar-muted-foreground` (≥ 4.5:1 sobre negro).
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
```
Manual: `npm run dev` y compara con `docs/_archive/design-v3/preview.png` (bloque App shell) en 1440 px y 390 px.

## NO tocar
- Lógica de auth/gating (`middleware.ts`, `(app)/layout.tsx` salvo envolver con AppShell; el gate de onboarding es del prompt backend).
- `components/ads/*` y páginas de negocio (prompts 05–09).
- API, `lib/{supabase,shopify,ai}`, workers, supabase.
