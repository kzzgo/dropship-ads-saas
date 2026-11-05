# Componentes v1 — especificación (paleta v3 WinSignal · B/N + metal verde)

> **Rebrand v3 definitivo (CMO, 05/11/2026):** las clases no cambian de nombre (decisión CTO). **Todo es monocromo** (negro/blanco/grises + glows blancos);
> la **única** excepción cromática es la variante **`action`** (metal verde "Metal Signal": gradiente #E8FF8A → #C8F54A → #8FCE00, texto #09090B).
> Valores: `primary` = #F5F5F5 con texto #09090B (neutro: checkbox, slider, foco de input, chips, barras) · `brand`, `brand-lime` = #F5F5F5 (alias neutros) ·
> `brand-subtle` = #141414 · `ring` = #F5F5F5 (ink, /50; el foco no es verde) · `inverse` = #F5F5F5 / #09090B · `border` = blanco 11 % · superficies `:root` dark.
> Toda clase que antes pedía "lime/fucsia" para un CTA pasa a **`variant="action"`**. Verde fuera de `action`: solo semántico (`success`, Δ+) y `chart-1`. Ver README §4.

> **Alcance acordado con Frontend (05/11/2026).** Cada sección lleva etiqueta **[MVP]**, **[MVP parcial]** o **[POST-MVP]**.
> El scaffold actual (`apps/web/src/components/ads/ad-filters.tsx`) usa un **panel lateral de filtros con Selects**: se mantiene en el MVP.
> Prompts de implementación: `docs/prompts/designer/` (MVP 01–09, post-MVP en `90-post-mvp.md`).
>
> | Componente | Alcance | Nota MVP |
> |---|---|---|
> | Button, Input/Search, Badge/Tag, Tabs, Toast, Skeleton, Modal (Dialog), Data table, KPI card, Charts, Sidebar, Topbar, Empty/Error, Range slider | MVP | — |
> | PlatformBadge (SVG Facebook/Instagram/Meta; TikTok "Próximamente") | MVP | §8 |
> | AdCardSkeleton | MVP | §17 |
> | Select | MVP | Selects del panel lateral del scaffold |
> | MultiSelect básico (Popover + Command) | MVP | solo dentro del panel lateral (§4-MVP) |
> | Fila de chips de filtros activos removibles + botón "Limpiar" | MVP | encima del grid (§4-MVP) |
> | Date range | MVP parcial | **solo Select con presets**: 7 / 30 / 90 días / Todo (§5-MVP) |
> | Ad detail | MVP parcial | ruta `/ads/[id]` **o** Dialog grande (`sm:max-w-5xl`), no Drawer |
> | Pricing card, Paywall/upgrade banner | MVP solo UI | Stripe es fase 2: CTA sin checkout real |
> | Filter bar con chips-dropdown y preset tabs (§4) | POST-MVP | `90-post-mvp.md` |
> | Date range con Calendar (§5) | POST-MVP | `90-post-mvp.md` |
> | Drawer flotante 560 px para ad detail (§16) | POST-MVP | `90-post-mvp.md` |
> | Búsqueda global ⌘K (§2) | POST-MVP | `90-post-mvp.md` |
> | Shop row / Store card (§10), Shops explorer, Tracker | POST-MVP | sin datos de tiendas de terceros en el MVP |

Convenciones: medidas en px (equivalente Tailwind entre paréntesis). Todo componente acepta `className` y usa `cn()` de shadcn. Variantes con `cva`. Base shadcn indicada en cada uno. **[V]/[P]/[I]** = verificado / medido en captura / inferido.

---

## 1. Button  (base: shadcn `button`)  [MVP]

```ts
type ButtonProps = {
  variant?: "action" | "primary" | "lime" | "inverse" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  size?: "xs" | "sm" | "md" | "lg" | "icon-sm" | "icon";
  loading?: boolean; leftIcon?: LucideIcon; rightIcon?: LucideIcon; asChild?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>
```

Base: `inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0`

| Variante | Clases | Uso |
|---|---|---|
| **action** | ver bloque `action` abajo | **Única variante con color.** CTA principal de pantalla, Guardar, Conectar con Shopify, Generar |
| primary (`default`) | `bg-primary text-primary-foreground hover:bg-primary/90` → **blanco** #F5F5F5 con texto #09090B (estilo desmodus) | botón sin variante: "Reintentar", "Volver", estados vacíos, login secundario |
| lime (alias heredado) | = `action` (mantener la clave en cva para no romper; no usar en código nuevo) | — |
| inverse [P] | `bg-inverse text-inverse-foreground hover:bg-inverse/90` | "Más filtros", "Añadir al tracker" |
| secondary [P] | `bg-secondary text-secondary-foreground hover:bg-secondary/80` | "Shop now/Learn more" en ad card, "Guardar en favoritos" |
| outline | `border border-input bg-background shadow-xs hover:bg-accent` | Exportar CSV, carpetas |
| ghost | `hover:bg-accent hover:text-accent-foreground` | icon buttons topbar, ⋯ |
| destructive | `bg-destructive text-destructive-foreground hover:bg-destructive/90` | Eliminar |
| link | `text-foreground underline-offset-4 hover:underline h-auto px-0` | "Ver todo →" |

| Tamaño | Alto | Padding | Texto | Clase |
|---|---|---|---|---|
| xs | 24 | 8 | 12 | `h-6 px-2 text-xs rounded-md` |
| sm | 32 | 12 | 13 | `h-8 px-3 text-sm` |
| md (default) | 36 | 16 | 14 | `h-9 px-4 text-base` |
| lg | 40 | 20 | 14 | `h-10 px-5 text-base` |
| icon-sm | 28×28 | — | — | `size-7 [&_svg]:size-3.5` |
| icon | 32×32 | — | — | `size-8` |

### Variante `action` — "Metal Signal" (opción A, activa)  `.btn-action`

Tokens (tokens.v4.css): `--action` (gradiente 180°: `--action-highlight` #E8FF8A 0 % → `--action-face` #C8F54A 42 % → `--action-mid` #8FCE00 100 %), `--action-foreground` #09090B, `--action-border` blanco 18 %, `--action-glow` #C8F54A 35 %, `--shadow-action`, `--shadow-action-hover`. Utilidad `bg-action` (`@utility`, es `background-image`).

Clases exactas (cva, se añaden a la base del `button.tsx` actual, que ya trae `rounded-lg border border-transparent bg-clip-padding … focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50`):

```ts
action:
  "bg-action border-action-border text-action-foreground font-semibold shadow-action " +
  "transition-[filter,box-shadow] duration-150 " +
  "hover:brightness-106 hover:shadow-action-hover " +
  "active:brightness-95 active:shadow-action " +
  "focus-visible:border-action-border focus-visible:ring-ring/50 " +
  "disabled:brightness-75 disabled:saturate-50 disabled:shadow-none " +
  "aria-expanded:brightness-106 [&_svg]:text-action-foreground",
```

- `border-action-border` sustituye a `border-transparent` (tailwind-merge resuelve el conflicto porque viene después). `bg-clip-padding` se mantiene: el borde blanco 18 % queda sobre el gradiente.
- No usar `bg-action/90` (es una imagen, no un color): el hover es `brightness-106` + glow 36 px, tal como el brief.
- Texto #09090B: 15,74:1 sobre #C8F54A, 10,42:1 sobre #8FCE00 (peor caso, parte inferior), 18,10:1 sobre #E8FF8A → AA/AAA en todo el gradiente.
- `default` se queda **neutro** (blanco sobre negro): hay ~30 `<Button>` sin variante en la app (Reintentar, not-found, onboarding…) y teñirlos todos rompería la regla monocroma. Los botones de acción se marcan **explícitamente** con `variant="action"`. `link` = `text-foreground underline-offset-4 hover:underline` (neutro). `lime` = alias de `action`.
- Máximo **un** botón `action` por zona visible (topbar, cabecera de página, footer de modal). Las secundarias son `outline` / `ghost` / `inverse` (blanco).

**Dónde se usa `action` (MVP, rutas reales de `apps/web/src`):**

| Pantalla / componente | Botón |
|---|---|
| `app/(app)/ads/page.tsx` (banner de cuota) | "Mejorar plan" |
| `components/layout/plan-usage-card.tsx` | "Mejorar plan" (la barra de progreso pasa a `bg-foreground`) |
| `components/ads/save-to-collection.tsx` | "Guardar" del diálogo y "Mejorar plan" (el trigger "Guardar en colección/Guardado" es `outline`/`secondary`) |
| `components/collections/collection-name-dialog.tsx` | "Guardar" / "Crear" |
| `app/(app)/settings/keys/page.tsx` | "Guardar" |
| `components/shopify/connect-shopify-card.tsx` | "Conectar con Shopify" (deja de usar `bg-platform-shopify`; el logo de Shopify puede ir como icono) |
| `app/(app)/ads/[id]/page.tsx` | "Generar variante" |
| `components/generator/generator-client.tsx` | "Generar imagen" |
| login / onboarding / pricing | CTA principal ("Entrar", "Continuar", "Empezar gratis") |

Todo lo demás es monocromo: chips activos `bg-brand-subtle border-border-strong text-foreground`, checkbox/slider/progress en `primary` (blanco), badges neutros, avatar `bg-secondary`, barras de tabla `bg-foreground/80`.

### Opción B "Metal Chrome" (documentada, NO activa)

Mismas clases; solo cambian tokens: `--action-highlight` #FFFFFF, `--action-face` #E8EAED, `--action-mid` #B8BCC1, `--action-border` #3DDC84 (filo verde), `--action-glow` #3DDC84 30 %. Texto #09090B 16,51:1 sobre #E8EAED. Bloque comentado en tokens.v4.css.

Estados: hover/focus/disabled como base; `loading` → `Loader2 animate-spin` sustituye `leftIcon`, `aria-busy`, `disabled`.

---

## 2. Input / Search  (base: shadcn `input`)  [MVP] (atajo ⌘K = POST-MVP)

```ts
type InputProps = { size?: "sm"|"md"|"lg"; leftIcon?: LucideIcon; rightSlot?: ReactNode; invalid?: boolean } & InputHTMLAttributes
type SearchInputProps = InputProps & { shortcut?: string /* "⌘K" */; onClear?: () => void; debounceMs?: number /* 300 */ }
```

- Input: `flex h-9 w-full rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 disabled:opacity-50`
- Tamaños: sm `h-8 text-sm` · md `h-9` · lg `h-10`.
- invalid: `border-destructive focus-visible:ring-destructive/15` + `<p class="mt-1 text-xs text-destructive">`.
- **Search topbar [P]**: `h-9 w-[400px] rounded-lg bg-muted border-transparent pl-9 pr-16 text-sm` + icono `Search size-4 text-muted-foreground absolute left-3`; a la derecha `kbd` `⌘K` (`text-2xs rounded border bg-background px-1.5 py-0.5 text-muted-foreground`) o `X` para limpiar cuando hay valor. Placeholder: "Buscar anuncios, marcas, palabras clave…". Debounce 300 ms, Enter = buscar inmediato.

---

## 3. Select / Multiselect  (base: shadcn `select` / `popover`+`command`)  [MVP] (Multiselect básico solo en panel lateral)

```ts
type Option = { value: string; label: string; icon?: ReactNode /* bandera, logo */; count?: number }
type SelectProps = { options: Option[]; value?: string; onChange(v: string): void; placeholder?: string; size?: "sm"|"md" }
type MultiSelectProps = { options: Option[]; value: string[]; onChange(v: string[]): void; placeholder?: string; searchable?: boolean /* true si >8 */; maxVisibleChips?: number /* 2 */ }
```
- Trigger: igual que Input md + `ChevronDown size-4 opacity-50` a la derecha.
- Content: `rounded-lg border bg-popover p-1 shadow-pop min-w-[220px] max-h-[320px]`.
- Item: `h-8 px-2 rounded-md text-sm flex items-center gap-2 data-[highlighted]:bg-accent`; seleccionado → `Check size-4 ml-auto text-primary`; `count` a la derecha `text-xs text-muted-foreground tabular`.
- Multiselect: `Command` con `CommandInput` (h-9) arriba, items con `Checkbox` (16 px, `data-[state=checked]:bg-primary border-primary`), pie `flex justify-between p-2 border-t`: [Limpiar] ghost xs · [Aplicar] primary xs. Trigger muestra hasta 2 chips + "+3".

---

## 4. Filter bar y Filter chips  [V captura]  [POST-MVP] (en MVP: §4-MVP)

```ts
type FilterDef = { id: string; label: string; icon: LucideIcon; type: "multiselect"|"range"|"date"|"toggle"; options?: Option[]; min?: number; max?: number; unit?: string; locked?: boolean /* plan */ }
type FilterBarProps = { filters: FilterDef[]; values: Record<string, unknown>; onChange(id, v): void; visibleCount?: number /* 10 */; onReset(): void; presets?: Preset[] }
type FilterChipProps = { def: FilterDef; value?: unknown; onChange(v): void; onClear(): void }
```

**Preset tabs (fila 1)**: `flex gap-2 overflow-x-auto` de pills: `h-8 px-3 rounded-full text-sm font-medium border border-border bg-background hover:bg-accent`; activo `bg-inverse text-inverse-foreground border-inverse`; emoji/icono a la izquierda 14 px. [V: "Tous les shops" activo negro]

**FilterPanel (fila 2)**: card `rounded-xl border bg-background p-4 space-y-3`. Cabecera `text-xs font-medium uppercase tracking-wide text-muted-foreground` "Filtros" + segmentos. Chips en `flex flex-wrap gap-2`. "N más" `text-sm text-muted-foreground hover:text-foreground`. Grupos separados por `border-l pl-4` (p. ej. "Tiendas" | "Páginas/Anunciantes" [P layout 2026]).

**FilterChip** (trigger de Popover):
- Vacío: `h-8 pl-2.5 pr-2 rounded-full border border-border bg-background text-sm font-medium gap-1.5 hover:bg-accent` · icono `size-3.5 text-muted-foreground` · `ChevronDown size-3.5`.
- Con valor: `border-primary/40 bg-brand-subtle text-foreground` + texto resumen ("Tráfico: 10K–1M") + botón `X size-3.5` (clear, `aria-label="Quitar filtro"`).
- Abierto: `ring-2 ring-primary/20`.
- Locked: `opacity-60` + `Lock size-3` y al abrir muestra Paywall mini.
- Popover contenido: `w-[320px] rounded-xl p-4 shadow-pop`; título `text-sm font-semibold` "Filtrar por alcance"; cuerpo según tipo; pie `flex justify-between pt-3 border-t` [🗑 Limpiar] [Aplicar].
- "Más filtros +": Button `inverse sm rounded-full`.

**Fila 3**: `flex items-center justify-between` — Sort (`Button outline sm` + `ArrowDownWideNarrow` "Relevancia ▾") · contador `text-sm text-muted-foreground` · ToggleGroup vista (grid/lista) `h-8 rounded-lg bg-muted p-0.5`, item `size-7 rounded-md data-[state=on]:bg-background data-[state=on]:shadow-xs`.

Sincronizar filtros con la URL (`useSearchParams`, `nuqs`).

## §4-MVP. Panel lateral de filtros + fila de filtros activos  [MVP]

**Panel lateral** (scaffold `AdFiltersPanel`: se re-estiliza; se conserva su lógica de URL `setParam/setMany/clearAll`):
- Contenedor `w-72 shrink-0 rounded-xl border bg-card p-4 space-y-4 lg:sticky lg:top-4 self-start lg:max-h-[calc(100vh-var(--topbar-height)-2rem)] overflow-y-auto`; en `<lg` se oculta y se abre en `Sheet` (side left) desde Button outline sm "Filtros (n)".
- Cabecera `flex items-center justify-between`: `text-sm font-semibold` "Filtros" + Button ghost xs "Limpiar".
- Campo: `space-y-1.5`; label `text-xs font-medium text-muted-foreground`; control `Select` (`h-9 w-full`).
- **MultiSelect básico** (países; formatos opcional): trigger con el mismo aspecto que `SelectTrigger`; contenido `Popover` (`w-[--radix-popover-trigger-width] p-0`) + `Command` (`CommandInput` "Buscar país…", `CommandItem` con `Check size-4 text-primary` si está seleccionado, pie con "Limpiar"); el trigger muestra "España, Francia +2". Sin chips dentro del trigger. En URL: `countries=ES,FR` (coma).
- Fecha: `Select` de presets (§5-MVP).
- Días activos: Range slider (§6), 0–60 (tope spec ad-search).
- Ordenar: `Select` (`days_active` "Días activos" · `recent` "Más recientes" · `engagement` "Engagement").

**ActiveFiltersRow** (encima del grid, solo si hay ≥ 1 filtro activo):
```ts
type ActiveFilter = { key: string; label: string; value: string; display: string } // {key:"countries", label:"País", value:"ES", display:"España"}
type ActiveFiltersRowProps = { filters: ActiveFilter[]; total: number; onRemove(f: ActiveFilter): void; onClear(): void }
```
- `flex flex-wrap items-center gap-2 mb-4`; primero `text-sm text-muted-foreground tabular` "148 resultados".
- Chip: `h-7 pl-2.5 pr-1 rounded-full border border-primary/40 bg-brand-subtle text-xs font-medium inline-flex items-center gap-1` → "País: España" + botón `size-5 rounded-full hover:bg-background/60 grid place-items-center` con `X size-3` y `aria-label="Quitar filtro País: España"`.
- Un chip por valor en multiselect; `q` se muestra como "Texto: …".
- Al final Button ghost xs "Limpiar" (`text-muted-foreground hover:text-foreground`). Quitar un chip resetea `page`.

## §5-MVP. Date range = Select de presets  [MVP]
`Select` con **Últimos 7 días · Últimos 30 días · Últimos 90 días · Todo** (`range=7d|30d|90d|all`, por defecto `all`), que se traduce a `dateFrom` (hoy − N días) al llamar a `listAds`. Sustituye a los inputs "Desde/Hasta" del scaffold. En integración real la spec ad-search limita a 60 días (`// INTEGRATION(ad-search): recortar a 60 días`).

---

## 5. Date range  (base: shadcn `popover` + `calendar` mode="range")  [POST-MVP] (en MVP: §5-MVP)

```ts
type DateRangeProps = { value?: { from: Date; to?: Date }; onChange(v): void; presets?: { label: string; days: number }[]; maxDate?: Date }
```
- Trigger como FilterChip con `CalendarDays`; resumen "24 ene – 30 ene 2026".
- Popover `w-auto p-0 flex`: columna presets `w-40 border-r p-2` (Hoy, Últimos 7 días, 30 días, 90 días, Este año, Todo) items `h-8 px-2 rounded-md text-sm hover:bg-accent`, activo `bg-accent font-medium`; 2 calendarios lado a lado `p-3`. Día seleccionado `bg-primary text-primary-foreground rounded-md`; rango `bg-brand-subtle`; hoy `font-semibold underline`. Pie Aplicar/Limpiar. Locale `es`, semana empieza lunes.

---

## 6. Range slider  [V captura "Filter by Ad Reach"]  [MVP]

```ts
type RangeSliderProps = { min: number; max: number; step?: number; value: [number, number]; onChange(v): void; format?: (n:number)=>string; withInputs?: boolean /* true */; scale?: "linear"|"log" /* log para alcance/tráfico */ }
```
- Inputs Min/Max arriba: grid 2 col gap-3, label `text-xs text-muted-foreground`, Input sm `tabular`.
- Slider (shadcn `slider`): track `h-1 rounded-full bg-muted`, range `bg-primary`, thumbs `size-4 rounded-full border-2 border-primary bg-background shadow-xs focus-visible:ring-4 ring-primary/20`.
- Debajo opcional "Periodo": ToggleGroup 4 segmentos `h-8 text-xs` (Hoy · Media 7d · Media 30d · Todo); activo `bg-inverse text-inverse-foreground` (blanco) [P: "All Time" lima en la referencia].

---

## 7. Tabs  (base: shadcn `tabs`)  [MVP]

```ts
type TabsVariant = "underline" | "pill" | "segmented"
```
- **underline** (Shop detail): list `h-10 border-b gap-6`, trigger `h-10 px-0 text-sm font-medium text-muted-foreground border-b-2 border-transparent data-[state=active]:text-foreground data-[state=active]:border-foreground`; con contador `ml-1.5 text-muted-foreground tabular`.
- **pill** (top nav layout 2026 / presets): trigger `h-8 px-3 rounded-lg text-sm font-medium text-muted-foreground data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs`; list `bg-muted p-1 rounded-xl`.
- **segmented** (3M | 6M | TODO en gráficos): list `h-7 rounded-md bg-muted p-0.5`, trigger `h-6 px-2 text-xs rounded-[5px] data-[state=active]:bg-background data-[state=active]:shadow-xs`.

---

## 8. Badge / Tag  [MVP]

```ts
type BadgeProps = { variant?: "neutral"|"outline"|"success"|"danger"|"warning"|"info"|"brand"|"new"|"soon"|"inverse"; size?: "sm"|"md"; dot?: boolean; icon?: ReactNode }
```
Base: `inline-flex items-center gap-1 rounded-md font-medium tabular whitespace-nowrap`. sm `h-5 px-1.5 text-2xs` · md `h-6 px-2 text-xs`.

| Variante | Clases |
|---|---|
| neutral | `bg-muted text-foreground` |
| outline (contador topbar [P]) | `border bg-background text-foreground` → "Tiendas **1 255 771**" (`font-semibold`) |
| success (Δ+) [P] | `bg-success-subtle text-success-strong` + `ArrowUp size-3` |
| danger (Δ−) [P] | `bg-danger-subtle text-danger` + `ArrowDown size-3` |
| brand / new [P] | `bg-brand text-brand-foreground rounded-full` ("Nuevo") |
| soon [P] | `bg-sidebar-accent text-sidebar-muted rounded-full` ("Pronto") |
| inverse | `bg-inverse text-inverse-foreground` |

Especializados:
- **PlatformBadge** `{ platform: "meta"|"tiktok"|"google"|"pinterest"|"shopify" }`: icono SVG 14 px a color de marca + label opcional; contenedor `size-5 rounded-md bg-muted grid place-items-center` en modo icon-only.
- **CountryBadge** `{ code: "US"; pct?: number }`: bandera 16×12 `rounded-[2px] ring-1 ring-black/5` + `text-xs` "59 %". Stack de banderas: `flex -space-x-1` máx. 3 + "+27".
- **ActiveStatus** `{ active: boolean; days: number }` [V captura]: `size-1.5 rounded-full bg-success` (activo) / `bg-muted-foreground` (inactivo) + `text-xs text-muted-foreground` "112 días".
- **CategoryChip** [P layout 2026]: `h-6 px-2 rounded-full border bg-background text-xs gap-1` + icono 12 px.

---

## 9. Ad card  [V captura Ads explorer]  [MVP]

> **Adaptación al modelo `Ad` del repo (`apps/web/src/types/index.ts`) [MVP].** El mock no tiene alcance/gasto/duplicados. Fila de métricas del card = **días activos** (`daysActive`), **engagement** (`engagementScore`, 0–100) y **likes** (`likes`, compacto). `platforms` = `facebook|instagram` → PlatformBadge FB/IG. `pageName` + logo del `Advertiser`. Fecha: `firstSeenAt – lastSeenAt` ("Hoy" si `lastSeenAt` = hoy). CTA = `CTA_LABELS[ad.cta]`, dominio = host de `landingUrl`. Campos futuros del contrato Data (`eu_total_reach`, `variants_count`, `score_total`) se añaden como opcionales cuando FE conecte `/api/ads/search` (`// INTEGRATION(ad-search)`). "Guardar en favoritos" = `SaveToCollection`.

```ts
type Ad = {
  id: string; platform: "meta"|"tiktok"|"google"; page: { name: string; avatarUrl: string; liveAds: number; reach: number; rank?: string /* "#2/7" */ };
  media: { type: "video"|"image"|"carousel"; url: string; posterUrl?: string; aspect: "1:1"|"4:5"|"9:16"|"16:9" };
  copy: string; headline?: string; ctaLabel?: string /* "Comprar" */; destinationDomain?: string;
  startDate: string; endDate?: string /* undefined = Hoy */; activeDays: number; isActive: boolean; duplicates: number;
  metrics: { reach: number; spend: number; cpm?: number }; countries?: string[]; saved?: boolean;
}
type AdCardProps = { ad: Ad; onOpen(id): void; onSave(id, folderId?): void; onDownload(id): void; onHide?(id): void; locked?: boolean; density?: "default"|"compact" }
```

Estructura (ancho fluido 240–300 px; todo `p-3` salvo media a sangre):
```
┌ rounded-xl border bg-card shadow-card overflow-hidden ──────────┐
│ [Métricas] fila de 3 pills: (👁 53,4M)($ 480,2K)(🗓 4,3K)       │  h-6 px-2 rounded-md border text-2xs tabular, gap-1.5, + PlatformBadge izq.
│ [avatar 32] ∞ Pawaviva Furry  #2/7                       [⋯]  │  avatar size-8 rounded-full ring-1 ring-border; nombre text-sm font-semibold truncate; rank text-2xs muted
│             7 ads activos · 👁 164,7M                           │  text-2xs text-muted-foreground
│ ● 112 días                                                     │  ActiveStatus
│ 24 ene 2026 – Hoy                     ⧉ 1 279 Duplicados       │  text-xs muted; nº duplicados text-primary font-semibold
│ 🐶 Convierte a tu amigo peludo en…            … Ver más        │  text-sm line-clamp-2; "Ver más" text-muted-foreground
├ MEDIA (a sangre) aspect según ad, max-h 360, bg-muted ─────────┤  object-cover; vídeo: botón play size-12 rounded-full bg-black/40 backdrop-blur text-white centrado
├ pawaviva.com                                                   │  text-2xs muted truncate
│ 🎁 Regalo de Navidad para…   [Comprar]                         │  headline text-sm font-semibold line-clamp-2; CTA Button secondary xs
│ Compra 2 y llévate 10 %…                                       │  text-xs muted line-clamp-2
├ footer border-t p-2 ───────────────────────────────────────────┤
│ [🔖]  Guardar en favoritos                               [▾]   │  SplitButton: secondary sm w-full; ▾ abre selector de carpeta
└────────────────────────────────────────────────────────────────┘
```
- Hover card: `hover:shadow-pop transition-shadow`; vídeo hace preview muted on hover (si no `prefers-reduced-motion`).
- Acciones ⋯ (DropdownMenu): Ver detalle · Descargar media · Copiar texto · Ver tienda · Abrir en biblioteca de Meta ↗ · Ocultar anunciante.
- **Guardado** [V captura]: footer button `bg-primary text-primary-foreground` texto "Guardado" + `BookmarkCheck`.
- Locked: media `blur-md`, overlay `bg-background/60` + Lock + "Mejora tu plan".
- Click en media/título → `onOpen` (Drawer). Download → `Download` en ⋯ y en drawer.
- Skeleton: ver §20.

---

## 10. Shop row / Store card  [V captura Shops]  [POST-MVP]

```ts
type Shop = { domain: string; name: string; screenshotUrl: string; faviconUrl?: string; country: string; createdAt: string;
  categories: string[]; bestSellers: { imageUrl: string; title: string }[]; productCount: number;
  monthlyVisits: number; visitsTrend: number[] /* 12 puntos */; visitsDelta: number;
  markets: string[]; activeAds: number; adsTrend: number[]; platform: "shopify"; tracked?: boolean }
```
**ShopRow** (fila de DataTable, alto 88 px [P]):
| Columna | Ancho | Contenido / clases |
|---|---|---|
| Tienda | 300 | screenshot `w-24 h-14 rounded-md object-cover object-top border` + bandera 14 px absoluta abajo-dcha; texto: `text-sm font-semibold` nombre + `Bookmark size-3.5` toggle; dominio `text-xs text-muted-foreground underline` + icono Shopify 12 px; fecha `text-xs muted` "20/05/2021 (4 años y 7 meses)" |
| Más vendidos | 220 | 3 thumbs `size-12 rounded-md border bg-muted object-contain` gap-1.5; debajo `text-xs font-medium` "380 productos" |
| Nicho | 200 | CategoryChip ×2, `flex flex-col gap-1` |
| Visitas/mes | 180 | `text-sm font-semibold tabular` "9,6 M" + Sparkline 120×32 (verde si delta≥0, rojo si <0) |
| Mercado | 90 | banderas apiladas (principal 20 px + 2 de 14 px) |
| Ads activos | 160 | PlatformBadge Meta + `text-sm font-semibold tabular` "560" + Sparkline |
| Acciones | 48 | ⋯ (Seguir, Ver tienda ↗, Copiar dominio, Exportar) |

Fila: `h-[88px] border-b hover:bg-muted/40 cursor-pointer` → navega a `/shops/[domain]`.

**StoreCard** (móvil / vista grid): `rounded-xl border bg-card p-3 space-y-3`; screenshot `aspect-[16/9] rounded-lg`; cabecera nombre+dominio; fila de 3 KPIs mini (Visitas · Ads · Productos) `grid grid-cols-3 text-center`, valor `text-sm font-semibold`, label `text-2xs muted`; sparkline ancho completo h-10; footer [Seguir] outline sm + [Ver] primary sm.

---

## 11. Data table  (base: shadcn `table` + TanStack Table v8)  [MVP]

> **MVP:** shadcn `table` simple (sin TanStack): sorting por query param `sort`, paginación con `page`. TanStack, selección y bulk actions → POST-MVP.

```ts
type DataTableProps<T> = { columns: ColumnDef<T>[]; data: T[]; loading?: boolean; sorting?: SortingState; onSortingChange?; 
  pagination?: { page: number; pageSize: 25|50|100; total: number }; onPaginationChange?; rowHref?: (row:T)=>string; 
  selectable?: boolean; stickyHeader?: boolean /* true */; emptyState?: ReactNode; density?: "compact"|"default"|"comfortable" }
```
- Contenedor: `rounded-xl border bg-card overflow-hidden`; scroll horizontal `overflow-x-auto`.
- Header: `sticky top-0 z-10 bg-muted/60 backdrop-blur h-10 border-b`; th `px-3 text-xs font-medium text-muted-foreground text-left whitespace-nowrap` con icono opcional de columna 14 px [P layout 2026].
- Sorting: th clicable `hover:text-foreground`, icono `ArrowUpDown size-3.5 opacity-40` → `ArrowUp`/`ArrowDown size-3.5 text-foreground` cuando activo; `aria-sort`.
- Filas: densidad compact `h-11` (BrandTracker [P]) · default `h-14` · comfortable `h-[88px]` (Shops); td `px-3 text-sm`; cifras `text-right tabular font-medium`; `hover:bg-muted/40`; seleccionada `bg-brand-subtle`.
- Checkbox de selección 16 px primera columna; barra de acciones bulk flotante `fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl bg-inverse text-inverse-foreground px-4 h-12 shadow-pop` ("3 seleccionadas · Guardar · Exportar").
- Paginación (pie `h-12 px-4 border-t flex items-center justify-between`): izquierda `text-sm muted` "1–25 de 1 255 771"; centro Select "25 por página" sm; derecha botones icon-sm outline `ChevronsLeft ChevronLeft` · página `text-sm` · `ChevronRight ChevronsRight`.
- **Sparkline** `{ data:number[]; trend?: "up"|"down"|"auto"; width?:120; height?:32; area?: boolean }`: recharts LineChart, `stroke-width 1.5`, sin ejes ni tooltip, color `hsl(var(--chart-up))` / `hsl(var(--chart-down))`; con `area` gradiente 20 %→0 %.
- Delta cell: Badge success/danger sm "↑ 22 %".

---

## 12. Metric / KPI card  [V captura Shop analytics]  [MVP]

```ts
type KpiCardProps = { label: string; value: number|string; format?: "compact"|"currency"|"percent"|"int"; delta?: number /* % */; deltaPeriod?: string /* "vs mes anterior" */; icon?: LucideIcon; sparkline?: number[]; locked?: boolean; loading?: boolean; href?: string }
```
- `rounded-xl border bg-card p-4 flex flex-col gap-2 min-h-[104px]`.
- Label `text-xs font-medium text-muted-foreground flex items-center gap-1.5` (icono 14 px).
- Valor `text-3xl font-semibold tabular tracking-tight` + delta Badge sm al lado (`items-baseline gap-2`), p. ej. **825K** `−16 %`.
- Sparkline opcional abajo `h-10 w-full`.
- Variante `mini` (drawer): `p-3 rounded-lg bg-muted/50 border-0`, valor `text-lg font-semibold`.
- Loading: Skeleton label `h-3 w-20`, valor `h-8 w-28`.

---

## 13. Charts  (shadcn `chart` + recharts)  [MVP]

```ts
type TimeSeriesChartProps = { data: { date: string; value: number }[]; type?: "area"|"bar"|"line"; ranges?: ("3M"|"6M"|"1A"|"TODO")[]; range?: string; onRangeChange?; valueFormat?; height?: number /* 260 */; title: string; footer?: ReactNode; showPointLabels?: boolean }
```
- Card `rounded-xl border bg-card p-4`; header `flex justify-between items-center mb-4`: título `text-sm font-semibold` + Tabs segmented (3M · 6M · TODO).
- **Area** (tráfico) [V captura]: `stroke hsl(var(--chart-1)) strokeWidth 2`, `type="monotone"`, fill gradient `chart-1` 25 %→0 %, puntos `r=3 fill white stroke chart-1` (mostrar con `showPointLabels` si ≤ 12 puntos, labels `text-2xs fill-muted-foreground` "966K").
- **Bar** (ads activos/día): `fill hsl(var(--chart-1))`, `radius [2,2,0,0]`, barSize auto.
- Ejes: `tick fontSize 11 fill hsl(var(--muted-foreground))`, sin líneas de eje; grid horizontal `stroke hsl(var(--border)) strokeDasharray="3 3"`.
- Tooltip: `rounded-lg border bg-popover px-2.5 py-1.5 text-xs shadow-pop` "Visitas: **598 068**"; cursor línea vertical `stroke hsl(var(--border))`.
- Footer: `pt-3 mt-3 border-t flex justify-between text-xs` "Países visitantes" + CountryBadges.
- Serie múltiple: chart-1…chart-5 en orden.

---

## 14. Sidebar nav  (base: shadcn `sidebar`)  [V captura]  [MVP]

```ts
type NavItem = { label: string; href: string; icon: LucideIcon; badge?: "new"|"soon"|number; locked?: boolean; children?: NavItem[] }
type SidebarProps = { sections: { title?: string; items: NavItem[] }[]; footerItems: NavItem[]; user: { name: string; email: string; avatarUrl?: string; plan: string }; collapsed?: boolean; onToggle(): void }
```
- Contenedor `w-60 shrink-0 h-screen bg-sidebar text-sidebar-foreground flex flex-col px-3 py-4`; colapsado `w-[72px] px-2`.
- Header `h-10 flex items-center justify-between mb-4`: Logo (cuadro 32 `rounded-lg bg-logo-gradient` + glifo) + nombre `text-lg font-semibold`; toggle `PanelLeftClose size-[18px] text-sidebar-muted hover:text-sidebar-foreground`.
- Título sección `px-2 mt-4 mb-1 text-xs font-medium text-sidebar-muted` ("Resumen", "Análisis", "Favoritos", "Equipo").
- Item `h-9 px-2 rounded-lg flex items-center gap-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground`; icono `size-[18px]`; activo `bg-sidebar-accent text-sidebar-foreground` (+ opcional barra 2 px `bg-brand` izquierda — **no** en la referencia, no usar); badge "Nuevo" `ml-auto` Badge brand sm; "Pronto" → item `opacity-50 pointer-events-none` + Badge soon.
- Grupos colapsables (Favoritos → Anuncios/Tiendas/Carpetas): `ChevronRight size-4 ml-auto transition-transform data-[state=open]:rotate-90`; hijos `pl-8 h-8 text-sm`; "+ Nueva carpeta" `text-sidebar-muted`.
- Footer `mt-auto pt-3 border-t border-sidebar-border space-y-0.5`: Afiliados, Feature request, "Consigue 1 mes gratis" (icono `Gift text-foreground`), y bloque usuario `h-12 px-2 rounded-lg hover:bg-sidebar-accent flex gap-2.5`: Avatar 32 `rounded-lg`, nombre `text-sm font-medium` + email `text-2xs text-sidebar-muted truncate`, `ChevronsUpDown` → menú (Ajustes, Facturación, Tema, Cerrar sesión).
- Colapsado (rail 2026 [P]): items `flex-col h-14 w-14 gap-1 justify-center rounded-xl text-2xs`, icono 20 px; Tooltip a la derecha.

---

## 15. Topbar  [V captura]  [MVP]

```ts
type TopbarProps = { title: string; count?: number; countLabel?: string; search?: SearchInputProps; actions?: ReactNode; backHref?: string; breadcrumb?: { label: string; href?: string }[] }
```
- `h-14 px-6 flex items-center gap-4 border-b bg-background sticky top-0 z-20`.
- Izquierda: (opcional `Button ghost icon` ← back) + `h1 text-2xl font-semibold tracking-tight` + Badge outline md con contador.
- Centro: SearchInput `flex-1 max-w-[400px] mx-auto`.
- Derecha `flex items-center gap-2`: icon buttons ghost (EyeOff "Ocultar vistos", HelpCircle, Bell con dot `size-2 bg-brand absolute`), CTA `action` sm ("Mejorar plan") o `inverse`.
- Móvil: `Menu` icon abre Sidebar en Sheet; search colapsa a icono.

---

## 16. Modal / Drawer  (base: shadcn `dialog`, `sheet`)  [MVP: Modal/Dialog] · [POST-MVP: Drawer 560 px]

```ts
type ModalProps = { open; onOpenChange; title: string; description?: string; size?: "sm"|"md"|"lg"; footer?: ReactNode; children }
type DrawerProps = { open; onOpenChange; side?: "right"; width?: 480|560|720; title?: ReactNode; headerActions?: ReactNode; children }
```
- Overlay `fixed inset-0 bg-black/40 backdrop-blur-[2px]` (anim fade 150 ms).
- Modal: `rounded-2xl border bg-background p-6 shadow-pop` ancho sm 400 · md 520 · lg 720; header `space-y-1.5` título `text-lg font-semibold`, desc `text-sm muted`; footer `flex justify-end gap-2 pt-4`; cerrar `X` icon-sm `absolute right-4 top-4`.
- Drawer (Ad detail, Shop quick view) [P captura]: `fixed right-2 top-2 bottom-2 w-[560px] rounded-2xl bg-background shadow-pop flex flex-col` (flota como el panel); header `h-14 px-5 border-b flex items-center gap-3` + acciones; body `flex-1 overflow-y-auto p-5 space-y-5`; secciones separadas `border-t pt-5`. Navegación ↑/↓ o `J/K` entre ads; URL `?ad=ID`.
- Insight box [P]: `rounded-xl border border-primary/30 bg-brand-subtle p-4 flex gap-3` + `Lightbulb size-5 text-primary`.

---

## 17. Empty / Loading skeleton / Error  [MVP]

```ts
type EmptyStateProps = { icon?: LucideIcon; title: string; description?: string; action?: ReactNode; variant?: "default"|"search"|"locked" }
type ErrorStateProps = { title?: string /* "Algo ha fallado" */; description?: string; onRetry?(): void; code?: string }
```
- Empty: `flex flex-col items-center justify-center text-center py-16 px-6 gap-3`; icono en `size-12 rounded-2xl bg-muted grid place-items-center` (icono 24 muted); título `text-md font-semibold`; desc `text-sm muted max-w-sm`; acción Button md. Textos: "Sin resultados con estos filtros" + [Limpiar filtros]; "Aún no has guardado anuncios" + [Explorar anuncios].
- Skeleton (shadcn): `animate-pulse rounded-md bg-muted`. **AdCardSkeleton**: card con fila `h-6` ×3 pills, círculo `size-8` + 2 líneas `h-3 w-32/w-20`, 2 líneas copy, bloque media `aspect-[4/5]`, botón `h-8`. **TableRowSkeleton**: thumb `w-24 h-14` + 3 líneas + barras `h-4 w-16` por columna. Mostrar 10 cards / 10 filas. Nunca spinner de página completa.
- Error: como Empty con icono `AlertTriangle` en `bg-danger-subtle text-danger`; botón [Reintentar] outline; código `text-2xs muted mono`. Error inline en card: `rounded-lg bg-danger-subtle text-danger text-sm p-3`.

---

## 18. Toast  (base: `sonner`)  [MVP]

```ts
toast.success("Guardado en “Carpeta por defecto”", { action: { label: "Deshacer", onClick } })
toast.error("No se pudo descargar el vídeo")  ·  toast.loading("Generando…")  ·  toast("Exportación lista", { description })
```
- Posición `bottom-right`, `offset 24`, duración 4 s (error 6 s), máx. 3 visibles.
- Estilo: `rounded-xl border bg-popover text-popover-foreground shadow-pop px-4 py-3 text-sm w-[360px]`; icono 16: success `CheckCircle2 text-primary`, error `XCircle text-destructive`, info `Info text-info`; acción Button xs secondary.

---

## 19. Pricing card  [V pricing]  [MVP solo UI]

```ts
type Plan = { id: "starter"|"pro"|"business"|"enterprise"; name: string; tagline: string; prices: { monthly: number; quarterly: number; yearly: number } | null; currency: "€"; features: { label: string; value: string|boolean }[]; highlighted?: boolean; cta: string }
type PricingCardProps = { plan: Plan; period: "monthly"|"quarterly"|"yearly"; current?: boolean; onSelect(id): void }
```
Datos verificados: Starter 49/41/34 € · Pro 89/76/62 € · Business 159/135/111 € (+29 $/asiento, 3 incluidos) · Enterprise a medida. Lookups: 5/sem · 30/sem · ilimitado; Brandtracker 2 · 10 · 20.

- Toggle periodo: ToggleGroup pill `h-10 rounded-full bg-muted p-1`; items `h-8 px-4 rounded-full text-sm` + Badge brand sm "−15 %"/"−30 %".
- Card `rounded-2xl border bg-card p-6 flex flex-col gap-5 w-full max-w-[340px]`; destacada `border-2 border-primary shadow-pop relative` + Badge `absolute -top-3 left-6` brand "Más popular".
- Nombre `text-lg font-semibold`; tagline `text-sm muted min-h-10`; precio `text-4xl font-semibold tabular` + `text-sm muted` "€/mes, facturado anualmente"; ahorro Badge success.
- CTA Button lg w-full: primary (destacada) / outline (resto) / "Plan actual" disabled.
- Features `space-y-2.5 text-sm` con `Check size-4 text-primary` o `Minus size-4 text-muted-foreground`; valores a la derecha `font-medium tabular`.
- Enterprise: `bg-sidebar text-sidebar-foreground border border-border-strong shadow-glow-white` + CTA `inverse` (blanco) "Contactar ventas" (el `action` de la fila es el "Empezar gratis" del plan destacado).

---

## 20. Paywall / Upgrade banner  [MVP solo UI]

```ts
type PaywallBannerProps = { variant: "inline"|"overlay"|"sidebar"|"quota"; title: string; description?: string; feature?: string; requiredPlan?: "pro"|"business"; usage?: { used: number; limit: number; period: string }; onUpgrade(): void; onDismiss?(): void }
```
- **inline** (arriba de resultados): `rounded-xl border border-border-strong bg-brand-subtle px-4 py-3 flex items-center gap-3`; icono `Sparkles size-5 text-foreground`; texto `text-sm` **título** + desc muted; Button `action` sm "Mejorar a Pro" `ml-auto`; X dismiss ghost icon-sm.
- **overlay** (sobre contenido bloqueado: filas 26+, filtros avanzados, métricas): contenedor `relative`; contenido `blur-sm pointer-events-none select-none`; overlay `absolute inset-0 grid place-items-center bg-gradient-to-b from-background/0 via-background/80 to-background`; card central `rounded-2xl border bg-background p-6 shadow-pop max-w-sm text-center space-y-3` + `Lock` en `size-10 rounded-xl bg-muted`.
- **sidebar**: tarjeta en footer del sidebar `rounded-xl bg-sidebar-accent p-3 space-y-2`: `text-sm font-semibold` "Plan Starter", Progress `h-1.5 bg-white/10 [&>div]:bg-foreground` "23/30 búsquedas esta semana", Button `action` xs w-full "Mejorar plan".
- **quota** (al agotar): Modal md con título "Has alcanzado tu límite semanal", uso, comparativa mini Starter vs Pro y CTA `action`.

---

## 21. Extras usados en pantallas  [MVP]

- **ProductCard**: `rounded-xl border bg-card overflow-hidden w-full`; imagen `aspect-square bg-muted object-cover` + Badge inverse sm `absolute top-2 right-2` "#1"; cuerpo `p-2.5 space-y-1`: título `text-sm font-medium line-clamp-2`, precio `text-sm font-semibold tabular`, meta `text-2xs muted` "Creado: 30 ene 2025".
- **Avatar** página/marca: `size-8 rounded-full` (páginas Meta) / `rounded-lg` (tiendas, marcas) con fallback iniciales `bg-muted text-xs font-semibold`.
- **Progress** (cuotas): `h-1.5 rounded-full bg-muted`, indicador `bg-primary`; ≥ 90 % `bg-warning`, 100 % `bg-destructive`.
- **Stepper** (Connect Shopify): círculos `size-7 rounded-full border-2 text-xs font-semibold`; completado `bg-primary border-primary text-primary-foreground` + Check; actual `border-primary text-primary`; línea `h-0.5 flex-1 bg-border` (completada `bg-primary`).
- **Logo** `components/brand/logo.tsx`: `<div className="size-8 rounded-lg bg-logo-gradient grid place-items-center"><Glyph className="size-5 text-black"/></div>` + `BRAND_NAME`.
