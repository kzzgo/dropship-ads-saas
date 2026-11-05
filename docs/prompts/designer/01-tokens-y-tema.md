# Designer-01 — Tokens (dark por defecto), fuente Geist y components.json

**Rama sugerida:** `feat/design-tokens` · **Depende de:** nada · **Ejecutar antes de:** `frontend/01-layout.md`

## Objetivo
Sustituir el tema oklch provisional de `apps/web` por los tokens del sistema de diseño (marca **Winsignal**, paleta Desmodus dark: **dark es `:root`, sin variante light**; densidad de 13 px), **mantener Geist** (la fuente actual de la app) y dejar la marca centralizada para que el rebranding sea editar un solo bloque CSS y una constante. Si este prompt ya se aplicó con los tokens antiguos, el delta lo hace `10-rebrand-winsignal.md`.

## Leer antes de tocar código
- `docs/specs/design/tokens.v4.css`: **fuente de verdad**. Es el reemplazo completo de `globals.css`.
- `docs/specs/design/README.md` §3 Tipografía, §4 Color, §11 Adaptación al repo.
- `apps/web/AGENTS.md` y `apps/web/node_modules/next/dist/docs/` (busca `next/font`).
- Estado actual: `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`, `apps/web/components.json`, `apps/web/src/components/ui/sonner.tsx`, `apps/web/src/components/layout/logo.tsx`.

## Archivos
| Acción | Ruta |
|---|---|
| editar (reemplazo completo) | `apps/web/src/app/globals.css` ← contenido de `docs/specs/design/tokens.v4.css` |
| editar | `apps/web/src/app/layout.tsx` |
| editar | `apps/web/components.json` |
| crear | `apps/web/src/lib/brand.ts` |
| crear | `apps/web/src/app/(dev)/design/page.tsx` (página interna de muestra, opcional pero recomendada) |

## Especificación
1. **globals.css**: copia literal de `tokens.v4.css`. Ya incluye los imports (`tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`) y redefine `@custom-variant dark (&:where(*))`, de modo que las clases `dark:*` de las primitivas shadcn **siempre** aplican. No hay bloque `.dark`: no lo crees. No añadas colores fuera de `:root`.
2. **layout.tsx**:
   - Fuente **Geist** con el paquete `geist` (decisión CTO, sin CDN): `import { GeistSans } from "geist/font/sans"` y `import { GeistMono } from "geist/font/mono"`. Exponen `--font-geist-sans` y `--font-geist-mono`, las variables que lee `@theme`. Si este prompt ya se aplicó con Inter, el cambio lo hace el 10.
   - En `<html lang="es">` **quita la clase `dark`**: el tema oscuro ya vive en `:root`, así que la clase sobra. Aplica `${GeistSans.variable} ${GeistMono.variable} h-full antialiased`.
   - `<body className="min-h-full flex flex-col bg-background text-foreground">` se queda igual.
   - `metadata.title`: `` `${BRAND_NAME} — Anuncios ganadores para dropshippers` `` y `description` en español, usando `@/lib/brand`.
   - `Toaster`: `position="bottom-right"`. Quita `richColors` para que los toasts usen los tokens (iconos de color, fondo popover).
3. **components.json**: mantén `style: "radix-nova"`, `tailwind.css: "src/app/globals.css"`, `cssVariables: true` y los aliases. Pon `baseColor: "stone"`, porque los neutros verificados (#E7E5E4, #78716C) son stone. Es solo metadata para futuros `shadcn add`; no regeneres componentes.
4. **lib/brand.ts**:
   ```ts
   export const BRAND_NAME = "Winsignal";
   export const BRAND_TAGLINE = "Encuentra la señal. Ignora el ruido.";
   export const BRAND_SUPPORT_EMAIL = "soporte@winsignal.example"; // INTEGRATION(brand): dominio real pendiente
   ```
5. **Página `/design`** en el grupo `(dev)`, fuera de `(app)`. Si Next 16 no admite route groups sin layout, crea `src/app/(dev)/layout.tsx` mínimo. Muestra: swatches de `primary, brand-lime, brand-subtle, inverse, canvas, sidebar, success, danger, warning, info, platform-facebook, platform-instagram`, la escala tipográfica (`text-2xs … text-4xl`), `bg-brand-gradient`, `bg-logo-gradient`, `shadow-card` y `shadow-pop`. Debe dar 404 en producción: `if (process.env.NODE_ENV === "production") notFound()`.

## Criterios de aceptación
- [ ] `globals.css` es idéntico a `docs/specs/design/tokens.v4.css` (`diff` vacío).
- [ ] La app se ve en **dark**: fondo #09090B, texto #FAFAFA, cards #121214. El primario es violeta #A855F7 con texto **#09090B** encima (5,03:1).
- [ ] `document.documentElement` no tiene la clase `dark` y `globals.css` no contiene ningún selector `.dark`.
- [ ] La fuente computada del body es Geist y el texto base mide 13 px (`text-sm`, reajuste de escala aprobado por el CTO).
- [ ] Las clases `bg-brand-lime`, `bg-inverse`, `text-2xs`, `rounded-xl`, `shadow-card`, `bg-sidebar`, `bg-platform-facebook` generan CSS (se ven en `/design`).
- [ ] `rg -n "#[0-9a-fA-F]{3,8}" apps/web/src --glob '!**/globals.css'` no encuentra hex nuevos (los existentes en `lib/mocks` y los SVG se pueden quedar).
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && diff src/app/globals.css ../../docs/specs/design/tokens.v4.css && npm run typecheck && npm run lint && npm test && npm run build
```
Manual: `npm run dev` → `/design` y `/login` (debe verse oscuro y en Geist).

## NO tocar
- Componentes `src/components/ui/*` (los ajusta el prompt 02) ni `src/components/layout/*` (los ajusta el 03).
- API routes, `lib/{supabase,shopify,ai}`, middleware, mocks, workers, supabase.
- No instales ni actives `next-themes` ni ningún toggle de tema (el MVP es **solo dark**; `next-themes` ya está en deps y no se usa).
