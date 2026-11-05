# Designer-01 — Tokens, tema, fuente Inter y components.json

**Rama sugerida:** `feat/design-tokens` · **Depende de:** nada · **Ejecutar antes de:** `frontend/01-layout.md`

## Objetivo
Sustituir el tema oklch provisional de `apps/web` por los tokens del sistema de diseño (paleta tipo TrendTrack, **light por defecto**, densidad de 13 px), cargar **Inter** con `next/font` y dejar la marca centralizada para que el rebranding sea editar un solo bloque CSS y una constante.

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
1. **globals.css**: copia literal de `tokens.v4.css`. Conserva los imports actuales (`tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`) y `@custom-variant dark`, que ya están en el archivo. No añadas hex fuera del bloque `:root`/`.dark`.
2. **layout.tsx**:
   - `import { Inter, Geist_Mono } from "next/font/google"`.
   - `const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })`. Mantén `Geist_Mono` con `variable: "--font-geist-mono"`.
   - En `<html lang="es">` **quita la clase `dark`** (el MVP es solo light) y aplica `${inter.variable} ${geistMono.variable} h-full antialiased`.
   - `<body className="min-h-full flex flex-col bg-background text-foreground">` se queda igual.
   - `metadata.title`: `` `${BRAND_NAME} — Anuncios ganadores para dropshippers` `` y `description` en español, usando `@/lib/brand`.
   - `Toaster`: `position="bottom-right"`. Quita `richColors` para que los toasts usen los tokens (iconos de color, fondo popover).
3. **components.json**: mantén `style: "radix-nova"`, `tailwind.css: "src/app/globals.css"`, `cssVariables: true` y los aliases. Pon `baseColor: "stone"`, porque los neutros verificados (#E7E5E4, #78716C) son stone. Es solo metadata para futuros `shadcn add`; no regeneres componentes.
4. **lib/brand.ts**:
   ```ts
   export const BRAND_NAME = "AdRadar";
   export const BRAND_TAGLINE = "Encuentra los anuncios que están ganando";
   export const BRAND_SUPPORT_EMAIL = "soporte@adradar.example"; // INTEGRATION(brand): email real
   ```
5. **Página `/design`** en el grupo `(dev)`, fuera de `(app)`. Si Next 16 no admite route groups sin layout, crea `src/app/(dev)/layout.tsx` mínimo. Muestra: swatches de `primary, brand-lime, brand-subtle, inverse, canvas, sidebar, success, danger, warning, info, platform-facebook, platform-instagram`, la escala tipográfica (`text-2xs … text-4xl`), `bg-brand-gradient`, `bg-logo-gradient`, `shadow-card` y `shadow-pop`. Debe dar 404 en producción: `if (process.env.NODE_ENV === "production") notFound()`.

## Criterios de aceptación
- [ ] `globals.css` es idéntico a `docs/specs/design/tokens.v4.css` (`diff` vacío).
- [ ] La app se ve en **light**: fondo blanco, texto #19191B. El primario es verde #2DCA02 con texto **negro** encima.
- [ ] `document.documentElement` no tiene la clase `dark`.
- [ ] La fuente computada del body es Inter y el texto base mide 13 px (`text-sm`).
- [ ] Las clases `bg-brand-lime`, `bg-inverse`, `text-2xs`, `rounded-xl`, `shadow-card`, `bg-sidebar`, `bg-platform-facebook` generan CSS (se ven en `/design`).
- [ ] `rg -n "#[0-9a-fA-F]{3,8}" apps/web/src --glob '!**/globals.css'` no encuentra hex nuevos (los existentes en `lib/mocks` y los SVG se pueden quedar).
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && diff src/app/globals.css ../../docs/specs/design/tokens.v4.css && npm run typecheck && npm run lint && npm test && npm run build
```
Manual: `npm run dev` → `/design` y `/login` (debe verse claro y en Inter).

## NO tocar
- Componentes `src/components/ui/*` (los ajusta el prompt 02) ni `src/components/layout/*` (los ajusta el 03).
- API routes, `lib/{supabase,shopify,ai}`, middleware, mocks, workers, supabase.
- No instales `next-themes` ni ningún toggle de tema (el MVP es solo light; `next-themes` ya está en deps y no se usa).
