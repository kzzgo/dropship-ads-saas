# Designer-02 — Primitivas shadcn con variantes de marca

**Rama sugerida:** `feat/design-primitives` · **Depende de:** 01 · **Ejecutar antes de:** `frontend/01-layout.md`

## Objetivo
Ajustar las primitivas existentes a las medidas y variantes del sistema y añadir las que faltan (table, popover, command, tooltip, toggle-group, progress, scroll-area), más utilidades de formato. Todo con `cva` y sin romper los usos actuales (`variant="default" | "outline" | "secondary" | "ghost"`, `size="sm" | "default" | "lg" | "icon"`).

## Leer
- `docs/specs/design/components.md` §1 Button, §2 Input, §3 Select/MultiSelect, §7 Tabs, §8 Badge, §11 Data table (MVP: tabla simple), §16 Modal, §17 Skeleton/Empty, §18 Toast. Respeta las etiquetas [MVP]/[POST-MVP].
- Código actual: `apps/web/src/components/ui/*.tsx`, `apps/web/components.json`, `apps/web/package.json`.
- Usos actuales de variantes: `rg -n "variant=|size=" apps/web/src --glob '*.tsx'`.

## Archivos
| Acción | Ruta |
|---|---|
| editar | `apps/web/src/components/ui/button.tsx` |
| editar | `apps/web/src/components/ui/input.tsx` |
| editar | `apps/web/src/components/ui/badge.tsx` |
| editar | `apps/web/src/components/ui/tabs.tsx` |
| editar | `apps/web/src/components/ui/select.tsx` |
| editar | `apps/web/src/components/ui/dialog.tsx`, `apps/web/src/components/ui/sheet.tsx` |
| editar | `apps/web/src/components/ui/sonner.tsx` |
| editar | `apps/web/src/components/ui/skeleton.tsx` |
| crear (`npx shadcn@latest add`) | `apps/web/src/components/ui/{table,popover,command,tooltip,toggle-group,progress,scroll-area}.tsx` |
| crear | `apps/web/src/components/ui/multi-select.tsx` |
| crear | `apps/web/src/components/ui/search-input.tsx` |
| crear | `apps/web/src/lib/format.ts` + `apps/web/tests/format.test.ts` |

`shadcn add` usa el style `radix-nova` del `components.json`. Si pide sobrescribir archivos existentes, responde **no** y edita a mano. Si `command` añade la dependencia `cmdk`, está permitida.

## Especificación (clases exactas en components.md)
- **Button**: añade las variantes `lime` (`bg-brand-lime text-brand-lime-foreground hover:bg-brand-lime/90`) e `inverse` (`bg-inverse text-inverse-foreground hover:bg-inverse/90`); `default` = primary (`hover:bg-primary/90`, texto negro). `destructive` pasa a sólido (`bg-destructive text-destructive-foreground`). Tamaños: `xs h-6 px-2 text-xs rounded-md`, `sm h-8 px-3 text-sm`, `default h-9 px-4 text-base`, `lg h-10 px-5 text-base`, `icon size-8`, `icon-sm size-7`, `icon-xs size-6`, `icon-lg size-9`. Añade la prop `loading?: boolean`: muestra `Loader2 animate-spin`, pone `disabled` y `aria-busy`. Mantén `asChild` y los data-attrs actuales.
- **Input**: `h-9 rounded-lg border-input bg-background px-3 text-base shadow-xs placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15`, con `aria-invalid` en rojo.
- **SearchInput**: Input con icono `Search` a la izquierda (`pl-9`), variante `filled` (`bg-muted border-transparent`) y botón de limpiar `X` (icon-xs ghost, `aria-label="Limpiar búsqueda"`) cuando hay valor. Props: `value/defaultValue`, `onSearch(value)` al pulsar Enter, `onClear`. **Sin** atajo ⌘K (post-MVP).
- **Badge**: variantes `neutral, outline, success, danger, warning, info, brand, inverse, soon`, tamaños `sm h-5 px-1.5 text-2xs` y `md h-6 px-2 text-xs`, prop `dot?: boolean`. Mantén `default`/`secondary`/`outline` como alias para no romper `ad-card.tsx`.
- **Tabs**: variantes en `TabsList` vía `data-variant`: `underline` (por defecto en detalle), `pill`, `segmented` (3M/6M/TODO). Clases en §7.
- **Select**: trigger `h-9 rounded-lg`; content `rounded-lg shadow-pop`; item `h-8 rounded-md text-sm` con `Check text-primary`.
- **MultiSelect** (MVP básico, §4-MVP): `Popover` + `Command`. Props `{ options: {value,label,icon?}[]; value: string[]; onChange(v: string[]): void; placeholder?: string; searchPlaceholder?: string; emptyText?: string; className?: string }`. El trigger tiene el mismo aspecto que `SelectTrigger` y resume "España, Francia +2". Items con `Check` y pie con "Limpiar". Sin chips dentro del trigger.
- **Dialog**: overlay `bg-black/40 backdrop-blur-[2px]`; content `rounded-2xl p-6 shadow-pop`; tamaños por `className` (`sm:max-w-md` / `sm:max-w-lg` / `sm:max-w-5xl`). **Sheet**: `side="left"` para el menú móvil y `right` sin estilos flotantes (el Drawer de 560 px es post-MVP).
- **Sonner**: `toastOptions.classNames` con `toast: "rounded-xl border bg-popover text-popover-foreground shadow-pop"`; iconos success en `text-primary` y error en `text-destructive`; duración 4 s.
- **Skeleton**: `animate-pulse rounded-md bg-muted` (sin cambios de API).
- **Table** (shadcn): `TableHeader` `bg-muted/60 h-10`, `TableHead` `px-3 text-xs font-medium text-muted-foreground`, `TableRow` `hover:bg-muted/40`, `TableCell` `px-3 text-sm`. Añade `SortableTableHead` con `{ label; sortKey; currentSort?; onSort }` e iconos `ArrowUpDown`/`ArrowUp`/`ArrowDown` y `aria-sort`. **Sin TanStack** (post-MVP).
- **lib/format.ts**: `formatCompact(n)` (es-ES compact, 1 decimal: "1,2 mil", "3,4 M"), `formatNumber(n)` ("1.279"), `formatCurrency(n, currency = "EUR")`, `formatPercent(n)` ("12 %"), `formatDate(iso)` ("24 ene 2026"), `formatDateRange(from, to, today?)` ("24 ene 2026 – Hoy"), `daysBetween(a, b)`. Con tests en vitest.

## Criterios de aceptación
- [ ] Todos los usos existentes de Button/Badge siguen compilando sin cambios en los call-sites.
- [ ] Existen `table, popover, command, tooltip, toggle-group, progress, scroll-area, multi-select, search-input` en `components/ui`.
- [ ] `/design` (del prompt 01) muestra todas las variantes de Button y Badge, Tabs ×3, MultiSelect funcionando y una Table de ejemplo ordenable.
- [ ] `tests/format.test.ts` cubre los 7 helpers (incluido "Hoy").
- [ ] Ningún hex en los componentes.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
rg -n "#[0-9a-fA-F]{6}" src/components/ui   # debe salir vacío
```

## NO tocar
- `components/layout/*`, `components/ads/*` y páginas (prompts 03–09). Excepción: arreglos mínimos de tipos si cambió una prop.
- No añadas `recharts` aquí (se añade en el 06).
- API, `lib/{supabase,shopify,ai}`, middleware, workers, supabase, mocks.
