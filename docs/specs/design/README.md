# Sistema de diseño v3 — Catchr (layout tipo TrendTrack · look desmodus.co B/N)

> **v3 DEFINITIVO (brief CMO v3, 05/11/2026):** marca **Catchr** (C mayúscula, sin «e»), tema **solo dark** (paleta en `:root`),
> **monocromo** negro/blanco con glows blancos sutiles; **única excepción cromática: los botones de acción** en metal verde
> "Metal Signal" (`--action`: #E8FF8A → #C8F54A → #8FCE00, texto #09090B). Opción B "Metal Chrome" documentada, inactiva.
> Logo **Pulse Mark mono** blanco (`currentColor`) sobre chip negro, sin gradientes de color (`logo-catchr.svg`, `logo/`).
> Fuente de verdad: brief CMO v3 + `tokens.v4.css` (oklch). La referencia HSL `tokens.css` está en `docs/_archive/design-v3/`. Estilo: `desmodus-research.md`. Violeta/fucsia de v2: **descartados**.
> Layout, densidad, componentes y medidas siguen siendo los de v1 (base TrendTrack, §0 y §2 conservan la investigación).
> Todo está tokenizado: el rebranding se hace cambiando el bloque **MARCA** de `tokens.v4.css`, el logo
> (`apps/web/src/components/layout/logo.tsx`) y `BRAND_NAME` (`apps/web/src/lib/brand.ts`). Ningún componente usa hex literales.

Archivos de esta carpeta:

| Archivo | Qué es |
|---|---|
| `README.md` | Esta guía: principios, layout, tipografía, color, estados, accesibilidad, mapa de pantallas + wireframes |
| `tokens.v4.css` | **Repo (Tailwind v4):** reemplazo completo de `apps/web/src/app/globals.css`, colores oklch, dark en `:root` |
| `tokens.css` | **Archivado** en [`docs/_archive/design-v3/tokens.css`](../../_archive/design-v3/tokens.css): referencia v3, variables formato shadcn (HSL sin `hsl()`) |
| `logo-catchr.svg`, `logo/` | Pulse Mark mono (glifo de `/workspace/branding/catchr-pulse-mark-mono-v3.svg` en `currentColor`): glifo, chip, horizontal "Catchr", favicon SVG/PNG/ICO, apple-icon, icon-512 |
| `desmodus-research.md` | Investigación de desmodus.co (paleta, fuentes, estilo) |
| `tailwind.config.ts` | **Archivado** en [`docs/_archive/design-v3/tailwind.config.ts`](../../_archive/design-v3/tailwind.config.ts): `extend` con tokens, fuentes, radios, sombras (Tailwind v3 + shadcn) |
| `components.md` | Especificación de cada componente: props, variantes, estados, medidas, clases |
| [`logo-catchr.md`](logo-catchr.md) | Spec del wordmark `catchr` (minúsculas) a paths: Geist 600, tracking −0.025em, ascendentes = glifo, gap 12 u, viewBox 177×64; referencia en `logo/reference/` |
| [`glass.md`](glass.md) | Addendum v3: tokens/utilidades glass (`glass`, `glass-metal`), radar de la landing, hover tilt + `useTilt`, business card del perfil · preview en [`docs/_archive/design-v3/`](../../_archive/design-v3/) (`glass-preview.html/.png`) |
| `preview.html` / `preview.png` | **Archivados** en [`docs/_archive/design-v3/`](../../_archive/design-v3/): página autocontenida (Tailwind CDN) con paleta v3 B/N + botones metal, tipografía y componentes + mock de Ads explorer y tabla de tiendas |
| `refs/` | Capturas de **trendtrack.io** (producto de un tercero) usadas como referencia de UX. Ver [`refs/README.md`](refs/README.md). No incluye CSS fuente (`app1.css`, `page.css`, `shared.css`): esos archivos no están en el repo. |

Leyenda de fiabilidad usada en todo el sistema: **[V]** verificado en el CSS real · **[P]** medido por píxel en capturas oficiales · **[I]** inferido / decisión nuestra.

---

## 0. Qué se ha verificado (fuentes)

- `app.trendtrack.io/en/login` → Next.js (Turbopack) + **Tailwind v4 + shadcn/ui**. Su `:root` contiene exactamente los tokens shadcn copiados en `docs/_archive/design-v3/tokens.css` (p. ej. `--primary: 107 98% 40%` = **#2DCA02**, `--foreground: 240 3% 10%`, `--radius: .5rem`). Fuente de la app: **Inter** (`--font-inter`, next/font). Existe `.dark` completo. **[V]**
- Clases arbitrarias en el CSS de la app: `bg-[#2DCA02]`, `from-[#9CFD00] to-[#00F537]` (gradiente de marca), `bg-[#FE2C55]`/`bg-[#25F4EE]` (TikTok), `text-[#a1a1aa]`, `bg-[#18181b]`, `bg-[#0b0b0c]`. **[V]**
- Web marketing (Webflow): variables `--brand--green #72FD4E`, `--brand--green-lt #9CFD00`, `--brand--green-dk #0CED1E`, `--brand--green-st #37FF8F`, `--neutral--black #010808`, `--neutral--carbon #161D1D`, `--neutral--dark #0F0F10`, `--neutral--light #FBFBFB`, `--system--red #F34E52`, `--system--green #16A34A`, `--system--blue #007AFF`. Fuentes web: **Instrument Sans 600** (titulares), **Geist 400/500/600** (cuerpo), **Geist Mono** (cifras), Tiempos (acentos serif). **[V]**
- Logo: cuadrado 18×18 con radio ~3.1px, gradiente horizontal **#72FD4E → #AAFE24** y glifo "T" negro (`refs/logo.svg`). **[V]**
- Capturas de **trendtrack.io** (producto de un tercero; servidas en sus páginas /features), usadas como referencia de UX: Ads explorer, filtros avanzados, Shops table, Shop analytics, BrandTracker, y la versión 2026 con icon-rail (`refs/`; ver [`refs/README.md`](refs/README.md)). **[P]**
- Pricing: Starter 49/41/34 €, Pro 89/76/62 €, Business 159/135/111 € (mensual / trimestral −15 % / anual −30 %), Enterprise "Custom Pricing". **[V]**

No verificado (detrás de login): pantalla Home/dashboard interno real, Settings/Billing, conexión Shopify (TrendTrack no la ofrece; es nuestra), generador de ads (TrendTrack solo tiene "Free Hook Generator" público). Estas pantallas están **diseñadas [I]** siguiendo el mismo lenguaje.

---

## 1. Principios

1. **Densidad de datos, cero ruido.** Interfaz de analista: texto 13 px, tablas compactas, negro puro. Jerarquía por luminancia (negro → #0A0A0A → #121212 → #1A1A1A, texto #F5F5F5 / #C4C4C4 / #9A9A9A), no por color.
2. **El verde metálico es solo acción.** `variant="action"` (gradiente `bg-action`) en el CTA principal, Guardar, Conectar con Shopify y Generar; nada más lleva color de marca. `primary` y `ring` son **blanco** (checkbox, slider, foco, chips, botón por defecto). El verde restante es semántico (`success`, Δ+) o `chart-1`.
3. **Glows, no sombras.** Bordes hairline blancos al 11 % (`border`) y 24 % (`border-strong`); realce con `shadow-glow-white` (halo blanco 8 %). Sombras oscuras casi nulas.
4. **Sidebar negro puro, panel paper.** Fondo/sidebar #000; el panel flotante de contenido es `bg-canvas` (#0A0A0A, paper) con cards #121212; se separa por hairline y radio.
5. **Píldoras para filtrar, rectángulos para actuar.** Chips/filtros/tabs = `rounded-full`; botones/inputs = `rounded-lg`; tarjetas = `rounded-xl`.
6. **Todo número es tabular** (`tabular-nums`) y se abrevia: 1.2K, 3.4M, 480.2K $.
7. **Tokenizado al 100 %:** nada de hex en JSX; solo clases semánticas (`bg-primary`, `text-muted-foreground`, `bg-platform-meta`).

---

## 2. App shell

Medidas **[P]** (escaladas desde capturas 1440 px):

```
┌──────────────┬──────────────────────────────────────────────────────────────┐
│ SIDEBAR 240  │ ┌─ panel contenido (bg-background, rounded-2xl, m-2) ───────┐ │
│ bg-sidebar   │ │ TOPBAR 56px: Título + Badge contador │ Search 400 │ acciones│ │
│ (negro)      │ ├──────────────────────────────────────────────────────────┤ │
│ Logo 32+txt  │ │ Preset tabs (pills)                                       │ │
│ ── Overview  │ │ Filter bar (chips dropdown) + "Más filtros"               │ │
│  Inicio      │ │ Sort + vista (grid/lista) + contador                      │ │
│ ── Análisis  │ │ ────────────────────────────────────────────────────────  │ │
│  Tiendas     │ │ CONTENIDO (grid de cards / data table) scroll interno     │ │
│  Anuncios    │ │                                                           │ │
│  Productos   │ │                                                           │ │
│  Tracker     │ │                                                           │ │
│  Generador   │ │                                                           │ │
│ ── Favoritos │ │                                                           │ │
│  Carpetas ▸  │ │                                                           │ │
│ ──────────── │ │                                                           │ │
│  Afiliados   │ │                                                           │ │
│  Upgrade     │ │                                                           │ │
│ [avatar] user│ └───────────────────────────────────────────────────────────┘ │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

- Body: `bg-sidebar` (negro). El panel de contenido flota: `m-2 ml-0 rounded-2xl bg-background overflow-hidden` y ocupa `h-[calc(100vh-16px)]`, scroll interno en `<main>`.
- Sidebar: `w-60` (240 px) expandido, `w-[72px]` colapsado (icon rail con label debajo 11 px, como layout 2026). Botón colapsar `PanelLeftClose` arriba a la derecha del logo.
- Topbar: `h-14 px-6 flex items-center gap-4 border-b`. Izquierda: `h1 text-2xl font-semibold` + Badge contador (`Shops 1 255 771`). Centro: Search `w-[400px]`. Derecha: icon buttons 32 px + CTA.
- Breakpoints: `<1024px` sidebar pasa a Sheet (hamburger en topbar); `<640px` grid de ads 1 col, tabla → lista de StoreCards.
- Ancho máx. contenido: fluido (herramienta de datos). Formularios/settings: `max-w-3xl`.

### Grid
- Ads grid: `grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]` → 4 columnas con sidebar abierto a 1440 px, 5 con sidebar colapsado o ≥1600 px (TrendTrack muestra 5 cards de ~228 px a 1440 [P]; nosotros priorizamos legibilidad del copy).
- KPIs: `grid grid-cols-2 lg:grid-cols-4 gap-4`.
- Detalle: `grid grid-cols-12 gap-4` (KPIs 4×3, gráfico 8 + lateral 4).

### Espaciado (escala 4 px)
`1=4 · 1.5=6 · 2=8 · 3=12 · 4=16 · 5=20 · 6=24 · 8=32 · 10=40 · 12=48`. Padding página `px-6 py-4`; padding card `p-3` (ad card) / `p-4` (KPI, paneles) / `p-6` (modales). Gap entre bloques de página `space-y-4`.

---

## 3. Tipografía

| Rol | Familia | Tamaño / LH | Peso | Clase |
|---|---|---|---|---|
| H1 página | Geist | 24/32, −0.01em | 600 | `text-2xl font-semibold` |
| H2 sección/drawer | Geist | 20/28 | 600 | `text-xl font-semibold` |
| H3 card | Geist | 16/24 | 600 | `text-md font-semibold` |
| Cuerpo app (default) | Geist | 13/20 | 400 | `text-sm` |
| Cuerpo formularios/botones | Geist | 14/22 | 500 | `text-base font-medium` |
| Label/cabecera tabla | Geist | 12/16 | 500 | `text-xs font-medium text-muted-foreground` |
| Meta/badges | Geist | 11/16 | 500 | `text-2xs font-medium` |
| KPI | Geist | 30/36, −0.015em | 600 | `text-3xl font-semibold tabular` |
| Cifras (tablas) | Geist tabular | 13 | 500 | `text-sm font-medium tabular` |
| Marketing H1 (auth/pricing) | Geist (display, como Desmodus) | 38–68 / 1.1 | 600 | `text-4xl font-semibold` |

Carga: paquete **`geist`** (aprobado por el CTO) → `import { GeistSans } from "geist/font/sans"` y `import { GeistMono } from "geist/font/mono"`, que exponen `--font-geist-sans` / `--font-geist-mono` (next/font local, sin CDN). Sustituye a `Inter` + `Geist_Mono` de `next/font/google` que hay hoy en `apps/web/src/app/layout.tsx` (prompt designer/10). Wordmark «Catchr»: Geist 600, tracking −0.02em. Martian Mono para métricas = opcional.

---

## 4. Color

Valores en `tokens.v4.css` (oklch, verificados hex → oklch → hex) y `docs/_archive/design-v3/tokens.css` (HSL). v1 (verde TrendTrack) y v2 (violeta/fucsia) quedan **sustituidos**. Resumen v3:

| Token | Hex | oklch | Uso |
|---|---|---|---|
| `background` / `sidebar` | #000000 | oklch(0.0000 0 0) | fondo global, sidebar, topbar |
| `canvas` (paper) | #0A0A0A | oklch(0.1448 0 0) | panel de contenido flotante |
| `card` | #121212 | oklch(0.1822 0 0) | surface |
| `popover` / `secondary` / `muted` / `accent` / `sidebar-accent` | #1A1A1A | oklch(0.2178 0 0) | elevated, hover neutro |
| `brand-subtle` | #141414 | oklch(0.1913 0 0) | "Guardado", banners, chips activos |
| `brand-soft` | #1F1F1F | oklch(0.2393 0 0) | hover de chips |
| `foreground` / `primary` / `ring` / `sidebar-ring` / `inverse` / `brand` / `brand-lime` | #F5F5F5 | oklch(0.9702 0 0) | ink; botón default y chips activos blancos |
| `ink-secondary` / `brand-bright` / `chart-3` | #C4C4C4 | oklch(0.8203 0 0) | texto secundario fuerte |
| `muted-foreground` / `brand-neon` / `chart-4` | #9A9A9A | oklch(0.6862 0 0) | texto secundario |
| `chart-5` | #5C5C5C | oklch(0.4748 0 0) | serie terciaria |
| `*-foreground` sobre claro / `action-foreground` | #09090B | oklch(0.1408 0.0044 285.82) | texto sobre blanco y sobre metal |
| `action-highlight` | #E8FF8A | oklch(0.9588 0.1446 118.36) | brillo superior del metal (0 %) |
| `action-face` / `chart-1` | #C8F54A | oklch(0.9082 0.1965 123.25) | cara del metal (42 %), serie principal de gráficos |
| `action-mid` | #8FCE00 | oklch(0.7789 0.2049 128.43) | cara inferior (100 %) |
| `border` / `input` / `sidebar-border` | #FFFFFF 11 % | oklch(1 0 0 / 0.11) | hairline (≈ #1C1C1C sobre #000, #252525 sobre paper) — del brief, no hace falta derivar #262626 |
| `border-strong` | #FFFFFF 24 % | oklch(1 0 0 / 0.24) | hairline fuerte, hover de cards, chips activos |
| `action-border` | #FFFFFF 18 % | oklch(1 0 0 / 0.18) | borde del botón metal |
| `action-glow` | #C8F54A 35 % | oklch(0.9082 0.1965 123.25 / 0.35) | halo del metal |
| `glow-white` | #FFFFFF 55 % | oklch(1 0 0 / 0.55) | brillo interior (inset) |
| `success` / `danger` / `destructive` / `warning` / `info` / `promo` | #22C55E / #F34E52 / #EF4444 / #F59E0B / #007AFF / #F97316 | — | **intactos**; `*-subtle` oscuros |
| `platform-*` | #0866FF, #1877F2, #E4405F, #FE2C55/#25F4EE, #4285F4, #95BF47 | — | **intactos** |

Compuestos: `--action` = `linear-gradient(180deg, action-highlight 0%, action-face 42%, action-mid 100%)` (utilidad `bg-action`); `--shadow-action` = `inset 0 1px 0 blanco 55 %, inset 0 -1px 0 negro 25 %, 0 0 24px #C8F54A 25 %`; hover `--shadow-action-hover` (inset 65 %, glow 36 px 40 %) + `brightness(1.06)`; `--shadow-glow-white` = `0 0 0 1px blanco 11 %, 0 0 24px blanco 8 %`. Opción B "Metal Chrome" (inactiva): cara #E8EAED (oklch(0.9364 0.0046 258.33)), inferior #B8BCC1, borde #3DDC84 (oklch(0.7930 0.1803 154.00)), texto #09090B.

**Contrastes (WCAG):**

| Par | Ratio |
|---|---|
| #09090B sobre #C8F54A / #8FCE00 / #E8FF8A (metal A) | **15,74 / 10,42 / 18,10 : 1** (AAA en todo el gradiente) |
| #09090B sobre #E8EAED (metal B) | 16,51 : 1 |
| #09090B sobre #F5F5F5 (botón default/inverse) | 18,25 : 1 |
| #F5F5F5 sobre #000 / #0A0A0A / #121212 / #1A1A1A | 19,26 / 18,16 / 17,18 / 15,96 : 1 |
| #9A9A9A sobre #000 / #0A0A0A / #121212 / #1A1A1A | 7,46 / 7,04 / 6,66 / 6,19 : 1 (AA) |
| #C4C4C4 sobre #121212 | 10,74 : 1 |
| ring #F5F5F5 sobre #000 / #0A0A0A | 19,26 / 18,16 : 1; con `ring-ring/50` ≈ #7B7B7B → 4,96 / 5,01 : 1 (≥ 3:1 no-texto) |
| hairline 11 % (#1C1C1C) / 24 % (#3D3D3D) sobre #000 | 1,23 / 1,93 : 1 (decorativo; los controles se identifican por texto/relleno) |
| #F5F5F5 sobre #EF4444 (destructive) | 3,45 : 1 → solo texto ≥ 14 px semibold |

**Reglas:** nada de hex en JSX; el verde sólo vía `variant="action"` o `chart-1` (el foco es blanco). Texto sobre metal y sobre blanco siempre #09090B. Un único `action` por zona visible. Sin gradientes de color fuera del botón (logo, favicon y OG son mono).

### Dark mode
**Solo dark** (decisión CTO, invierte "MVP solo light" de v1): la paleta oscura vive en `:root`, sin variante light ni bloque `.dark`, sin `next-themes`. `@custom-variant dark (&:where(*))` deja activas las clases `dark:*` de las primitivas shadcn.

---

## 5. Estados (aplican a todo componente interactivo)

| Estado | Tratamiento |
|---|---|
| Hover | superficies: `hover:bg-accent`; primario: `hover:bg-primary/90`; filas: `hover:bg-muted/50` |
| Active/pressed | `active:scale-[0.98]` (solo botones) |
| Focus | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` (inputs: `ring-primary/30 border-primary`) |
| Selected | chips/tabs: `bg-inverse text-inverse-foreground`; items de menú: `bg-accent` + check |
| Disabled | `disabled:opacity-50 disabled:pointer-events-none` |
| Loading | spinner `Loader2 animate-spin size-4` reemplaza icono; texto se mantiene; `aria-busy` |
| Locked (plan) | icono `Lock size-3.5`, contenido `blur-sm select-none`, overlay con PaywallBanner |
| Error | borde `border-destructive`, texto `text-xs text-destructive` debajo |

## 6. Accesibilidad
- Contraste AA en texto (≥ 4.5:1); `muted-foreground` #78716C sobre blanco = 4.8:1 ✔.
- Todo icon-only button con `aria-label` + Tooltip.
- Navegación completa por teclado (Radix/shadcn lo da); `Esc` cierra drawer/modal; foco atrapado.
- Vídeos de ads: `muted` por defecto, sin autoplay con sonido, controles visibles; respetar `prefers-reduced-motion` (sin autoplay en hover).
- Gráficos: `aria-label` con resumen ("Visitas mensuales 9,6 M, +12 %"); color nunca es el único indicador (flechas ↑↓ + signo).
- Banderas acompañadas de código ISO en `title`/`sr-only`.
- Objetivos táctiles ≥ 32 px en desktop, ≥ 40 px en móvil.

## 7. Iconografía
- **Lucide** (`lucide-react`), `stroke-width 1.75`, tamaños: 14 (`size-3.5`) en chips/badges, 16 (`size-4`) en botones/menú, 18 (`size-[18px]`) en sidebar, 20 en topbar.
- Mapeo: Inicio `House`, Tiendas `Store`, Anuncios `Megaphone`, Productos `Package`, Tracker `Radar`, Favoritos `Bookmark`, Carpetas `Folder`, Generador `Sparkles`, Ajustes `Settings`, Billing `CreditCard`, Shopify `ShoppingBag`, Filtros `SlidersHorizontal`, Orden `ArrowDownWideNarrow`, Ocultar `EyeOff`, Descargar `Download`, Más `MoreHorizontal`, Duplicados `Copy`, Alcance `Eye`, Gasto `DollarSign`, Fecha `CalendarDays`, Tráfico `TrendingUp`, Países `Globe`, Nicho `Shapes`.
- Logos de plataforma (Meta, TikTok, Google, Shopify): SVG propios en `components/icons/platforms.tsx` (no Lucide), 14–16 px.
- Banderas: `country-flag-icons` o emoji fallback, 16×12 `rounded-[2px]`.

---

## 8. Mapa de pantallas del MVP

Rutas (App Router):

```
app/
  (auth)/login/page.tsx            Login
  (auth)/signup/page.tsx           Signup
  (app)/layout.tsx                 AppShell (Sidebar + panel)
  (app)/page.tsx                   Dashboard / Inicio
  (app)/ads/page.tsx               Ads explorer   (+ ?ad=ID abre AdDetail drawer)
  (app)/ads/[id]/page.tsx          Ad detail (página completa, deep-link)
  (app)/shops/page.tsx             Shops explorer
  (app)/shops/[domain]/page.tsx    Shop detail
  (app)/products/page.tsx          Products
  (app)/tracker/page.tsx           Tracker / Favoritos (tabs: Tiendas seguidas · Ads guardados · Carpetas)
  (app)/generator/page.tsx         Ad generator
  (app)/settings/[tab]/page.tsx    Settings (perfil · equipo · billing · integraciones)
  (app)/connect/shopify/page.tsx   Connect Shopify (onboarding)
```

### 8.1 Login / Signup [I]
```
┌──────────────────────────────┬───────────────────────────────┐
│ [logo] Marca                 │                               │
│                              │  Panel bg-sidebar (negro)      │
│  Bienvenido de nuevo  (4xl)  │  con captura del producto      │
│  Pilla los ganadores…       │  inclinada + glow blanco       │
│  [G  Continuar con Google]   │  "+1,2M tiendas analizadas"    │
│  ──── o ────                 │  testimonios (avatar + ★)     │
│  Email  [______________]     │                               │
│  Contraseña [__________] 👁  │                               │
│  [   Iniciar sesión   ] prim │                               │
│  ¿No tienes cuenta? Regístrate│                              │
└──────────────────────────────┴───────────────────────────────┘
```
Form `max-w-[400px]`, inputs `h-10`, botón `h-10 w-full`. Signup añade Nombre y check de términos. Bajo 1024 px el panel derecho desaparece.

### 8.2 Dashboard / Inicio [I]
```
Topbar: "Hola, Clem 👋"          [Search global ⌘K]       [Mejorar plan (action)]
┌ KPI ─────┐┌ KPI ─────┐┌ KPI ─────┐┌ KPI ─────────┐
│Tiendas   ││Ads guard.││Créditos  ││Tienda Shopify│
│seguidas 12││  148     ││ 23/30 sem││ Conectada ●  │
└──────────┘└──────────┘└──────────┘└──────────────┘
┌ Ads ganadores de la semana (carrusel 5 AdCards) ─────── Ver todo → ┐
┌ Tiendas en crecimiento (DataTable 5 filas compacta) ─── Ver todo → ┐
┌ Productos en tendencia (grid 6 ProductCards) ┐┌ Actividad del tracker ┐
│                                              ││ lista de eventos     │
└──────────────────────────────────────────────┘└──────────────────────┘
```

### 8.3 Ads explorer [V captura]
```
Topbar: Anuncios [1 204 838]      [🔍 Buscar anuncios, marcas, palabras…]   [👁‍🗨] [?]
Tabs preset (pills): [● Todos] [🔥 Nuevos] [Escalando] [Solo seguidas]          [+]
FilterPanel (card): FILTROS [Ads][EU/UK][Página][Tienda] ▾
   chips: [CPM ▾] [Alcance ▾] [Crecim. alcance ▾] [Gasto ▾] [Plataforma ▾] [País ▾]
          [Formato ▾] [Idioma ▾] [Días activo ▾] [CTA ▾] [+ Más filtros]
Fila: [↓ Relevancia ▾]   148 resultados          [⚙] [⊞ grid | ☰ lista]
Grid auto-fill 240px: AdCard × N   (infinite scroll, skeleton 10 cards)
Botón flotante "↑ Arriba" abajo-izquierda tras scroll > 1200px.
Click card → AdDetail Drawer (derecha, 560px).
```

### 8.4 Ad detail (Drawer y página) [P captura "Contextual drawer"]
```
┌ Drawer 560px ────────────────────────────────┐
│ [×]  [avatar] Pawaviva Furry · Meta  [Guardar][⬇][↗]│
│ ┌ media 16:9/9:16 (player) ┐                 │
│ └──────────────────────────┘                 │
│ Copy completo · Titular · CTA · URL destino   │
│ ── Métricas (grid 2×2 KPI mini) ────────────  │
│ Alcance 164,7M | Gasto est. 480,2K $ | Días activo 112 | Duplicados 1 279 │
│ ── Segmentación: países (banderas+%) · edad/género barras │
│ ── Tienda: StoreRow mini → Ver tienda         │
│ ┌ Insight (bg-brand-subtle, 💡) ─────────────┐ │
│ │ "Este anuncio escala: +38 % alcance 7d"    │ │
│ └───────────────────────────────────────────┘ │
│ ── Otros ads de esta página (carrusel)        │
└───────────────────────────────────────────────┘
```

### 8.5 Shops explorer [V captura]
```
Topbar: Tiendas [1 255 771]   [🔍 Buscar tiendas, palabras clave…]  [👁‍🗨][+]  [Ver demo]
Presets: [● Todas] [💎 Gemas semanales] [📈 Top escalando] [🏆 Líderes DTC] [🔥 Récord ads] [🚀 Récord tráfico] [Mis filtros]
Filtros: [Tráfico▾][Ads activos▾][Nicho▾][Fecha creación▾][Productos▾][Origen▾][País visitantes▾][Tema Shopify▾][Píxeles▾] [Más filtros +](inverse)
[↓ Relevancia ▾]                                    [Exportar CSV] [☰|⊞]
DataTable:
| Tienda (thumb 96×56 + bandera, nombre, dominio🛍, fecha) | Más vendidos (3 thumbs 48 + "380 productos") |
| Categoría (chips) | Visitas/mes (valor + sparkline 120×32) | Mercado (banderas) | Ads activos (Meta + nº + sparkline) | ⋯ |
Paginación: 25/50/100 por página · « 1 2 3 … »
```

### 8.6 Shop detail [P captura "Shop Analytics"]
```
[←] [S] Stepprs 🛍 [🔖][🔗]                                [Seguir tienda ▾]
meta: 🌐 stepprs.com ↗ · ec0012-2.myshopify.com · 📅 feb 2024 (2 años) · 🇺🇸 US · English · USD · Apparel +1 · tema SHRINE PRO
Tabs (underline): Analítica · Tiendas similares · Ads Meta 4 229 · Emails 28
┌ Visitas mensuales 825K −16% ┐┌ Trustpilot ★★★½ 3.4 · 2K reseñas ┐┌ Redes: TikTok 112K · IG 95K ┐
┌ Tráfico en el tiempo (area chart, 3M|6M|TODO) ─┐┌ Ads activos en el tiempo (bars) ─┐
│ footer: países visitantes 🇺🇸59% 🇬🇧10%…        ││ footer: países objetivo          │
┌ Productos: 23  [Más vendidos | Últimos publicados] — fila horizontal ProductCard 120px ┐
┌ Píxeles / Apps Shopify (tabs) — grid 2 col de chips con logo ─────────────────────────┐
```

### 8.7 Products [I, basado en "Best sellers" verificado]
```
Topbar: Productos [312 450]  [🔍 Buscar productos…]
Filtros: [Precio ▾ (range)] [Nicho ▾] [Fecha publicación ▾] [Tráfico tienda ▾] [País ▾] [Ads activos ▾]
Grid auto-fill 200px de ProductCard: imagen 1:1, nombre 2 líneas, precio, tienda (favicon+dominio), "Creado: 30 ene 2025", badge "#1 más vendido", ads activos.
```

### 8.8 Tracker / Favoritos [V captura BrandTracker + Folders]
```
Topbar: Tracker              [🔍 Buscar marcas…]       [? ] [+ Añadir al tracker] (inverse)
Carpetas: [📁 Todas] [📁 Carpeta por defecto] [📁 Carpeta 2] [+] [⇄]
Tabs: Tiendas seguidas · Ads guardados · Productos guardados      vista [▤|⊞|☰]
DataTable: Marca(logo 32+nombre) | Añadida | Ads (● 198 activos · 7 020 inactivos) | Formatos (🎥55 🖼81 ⧉62) | Ads nuevos (n + Δ badge) | Tráfico (n + Δ badge) | ⋯
Ads guardados = grid AdCard (estado "Guardado" blanco: `bg-brand-subtle border-border-strong`).
```

### 8.9 Ad generator [I]
```
┌ Columna izquierda 400px (form) ──────┐┌ Resultados ───────────────────────────┐
│ 1. Producto: [Select tienda Shopify] ││ Tabs: Hooks · Copys · Guiones · Imágenes│
│    o URL de producto [_________]     ││ Cards de resultado (texto editable,    │
│ 2. Inspiración: [+ Ad guardado]      ││ [Copiar] [Regenerar] [⭐ Guardar])     │
│ 3. Plataforma: (Meta)(TikTok)(Google)││ Imagen: grid 2×2 1:1/4:5/9:16          │
│ 4. Tono: [Select]  Idioma: [ES ▾]    ││ Empty: ilustración + "Genera tu        │
│ 5. Ángulos: chips multiselect        ││ primer anuncio"                         │
│ [✨ Generar (3 créditos)] primary    ││                                         │
│ Créditos: 23/30 · barra progreso     ││                                         │
└──────────────────────────────────────┘└─────────────────────────────────────────┘
```

### 8.10 Settings / Billing [I + pricing V]
```
Topbar: Ajustes
Tabs verticales (w-56): Perfil · Equipo · Plan y facturación · Integraciones · API
Plan y facturación:
 ┌ Plan actual: Pro · 89 €/mes · renueva 05/12/2026  [Cambiar plan] [Cancelar]┐
 ┌ Uso: Búsquedas 23/30 sem (Progress) · Tracker 4/10 · Créditos IA 1 200/5 000 ┐
 Toggle [Mensual | Trimestral −15% | Anual −30%]
 PricingCard × 3 (Starter 49 € · Pro 89 € [Popular] · Business 159 €) + Enterprise "A medida"
 Tabla facturas (fecha, importe, estado badge, PDF ⬇)
```

### 8.11 Connect Shopify [I]
```
Centrado max-w-xl, card p-8:
 [logo marca] ⇄ [logo Shopify]
 "Conecta tu tienda Shopify"
 Beneficios (3 filas check blanco): importa productos para el generador · compara con competidores · métricas propias
 Input: [ mitienda ].myshopify.com
 [Conectar con Shopify] (bg-platform-shopify text-white, h-10 w-full)
 Permisos solicitados (Accordion): read_products, read_orders…
 Stepper 3 pasos arriba: 1 Dominio → 2 Autorizar → 3 Listo
 Estado éxito: check grande verde + "Tienda conectada" + [Ir al generador]
```

---

## 9. Contenido / formato (es-ES)
- Números: `Intl.NumberFormat('es-ES', { notation:'compact', maximumFractionDigits:1 })` → "1,2 M", "480,2 mil". En tablas densas se admite el formato corto anglosajón (1.2M) si se prefiere paridad con TrendTrack — **decisión: usar es-ES compact**.
- Moneda: `€` por defecto, `$` para gasto publicitario estimado (dato fuente en USD).
- Fechas: `dd MMM yyyy` ("24 ene 2026"); rangos "24 ene 2026 – Hoy"; antigüedad "(4 años y 7 meses)".
- Tono: tuteo, directo, verbos de acción ("Guardar", "Ver tienda", "Exportar CSV").

## 10. Implementación rápida
1. `npx shadcn@latest init` (style new-york, base color stone, CSS variables ON).
2. Reemplazar `globals.css` variables por `docs/_archive/design-v3/tokens.css`; reemplazar `docs/_archive/design-v3/tailwind.config.ts`.
3. `npx shadcn@latest add button input select command popover dropdown-menu tabs badge card table dialog sheet tooltip toast sonner skeleton slider calendar progress separator avatar scroll-area toggle-group checkbox switch accordion`.
4. Charts: `recharts` (shadcn `chart`), sparklines con `recharts` `<LineChart>` sin ejes.
5. Tailwind **v4** (es el caso del repo): usar directamente `tokens.v4.css`. Equivalente mínimo si se partiera de `docs/_archive/design-v3/tokens.css`:
```css
@theme inline {
  --color-background: hsl(var(--background)); --color-foreground: hsl(var(--foreground));
  --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground));
  --color-brand: hsl(var(--brand)); --color-brand-lime: hsl(var(--brand-lime));
  --color-canvas: hsl(var(--canvas)); --color-inverse: hsl(var(--inverse)); --color-inverse-foreground: hsl(var(--inverse-foreground));
  --color-muted: hsl(var(--muted)); --color-muted-foreground: hsl(var(--muted-foreground));
  --color-border: hsl(var(--border)); --color-sidebar: hsl(var(--sidebar-background));
  /* …mismo patrón para el resto de tokens de docs/_archive/design-v3/tailwind.config.ts */
  --radius-lg: var(--radius); --radius-xl: .75rem; --radius-2xl: 1rem;
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui;
}
```

---

## 11. Adaptación a `apps/web` (repo saas-mvp) — 05/11/2026

- **Tailwind v4.3** CSS-first (`@import "tailwindcss"`, sin `tailwind.config`), shadcn `style: "radix-nova"`, `components.json` en `apps/web/`, `globals.css` en `apps/web/src/app/`. Usar **`tokens.v4.css`** (reemplazo completo de `globals.css`); `tokens.css` + `tailwind.config.ts` quedan como referencia v3 en `docs/_archive/design-v3/`.
- **Marca: Catchr** (C mayúscula, resto minúscula; sustituye a AdRadar; brief CMO v3 definitivo, 05/11/2026). Nombre, tagline y email en `apps/web/src/lib/brand.ts`; los hex viven **solo** en `tokens.v4.css`. Monocromo + `variant="action"` (metal verde) para CTA/Guardar/Conectar Shopify/Generar. Logo Pulse Mark mono en `docs/specs/design/logo-catchr.svg` y `docs/specs/design/logo/`. Investigación de estilo: `desmodus-research.md`.
- **Solo dark** (decisión CTO; invierte la anterior "MVP solo light"): la paleta oscura es `:root`, no hay variante light ni bloque `.dark`, ni `className="dark"` en el root layout; `@custom-variant dark (&:where(*))` mantiene activas las clases `dark:*` de shadcn.
- **Fuente**: **Geist** vía paquete `geist` (`GeistSans`/`GeistMono` → `--font-geist-sans`/`--font-geist-mono`); hoy la app carga `Inter` + `Geist_Mono` de `next/font/google`, el prompt 10 lo cambia. Martian Mono = opcional/post-MVP.
- **Pantallas MVP del repo** (rutas reales): `/ads`, `/ads/[id]`, `/collections`, `/shopify`, `/generator`, `/billing`, `/login`, `/onboarding`, `/settings/keys` (backend). Shops explorer, Shop detail, Products explorer avanzado y Tracker de §8 = **post-MVP**.
- **Alcance MVP vs post-MVP de componentes**: ver tabla al inicio de `components.md`.
- Prompts de implementación: `docs/prompts/designer/00-README.md`.
