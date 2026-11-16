# 18c — Correcciones del auditor en #47 (licencia, bundle, a11y)

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47), sobre el HEAD actual (`a6ae647` o el que esté en `origin/feat/ui-amicro`). Es una sesión de continuación: no partas de main ni de `feat/landing-v4`, no deshagas el trabajo de Amicro que ya funciona.

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). El arreglo de `docs/prompts/frontend/18-ui-amicro.md` (URL pinada al SHA) ya lo hace el CTO en `saas-docs`; no lo reedites aquí salvo que aún apunte a `/main/` en esta rama tras un merge. No mergees el PR ni `#35`. Sin force-push, sin capturas, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `brand.ts`, `public/brand`, `favicon.svg` ni `pulse-mark-mono.svg`. Nada de orbe, ondas ni números inventados.

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/feat/ui-amicro` avanzó, `git pull --ff-only`. Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.

## 0) Cifras de bundle ANTES de cambiar código

En `apps/web`, corre el build de CI y guarda la tabla de rutas (Size / First Load JS), al menos de la landing `/` y de una ruta de la app (p. ej. `/login` o `/ads`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
NEXT_PUBLIC_APP_URL=http://localhost:3000 \
NEXT_PUBLIC_USE_MOCKS=true \
npm run build
```

Copia las cifras tal cual del output. Las necesitarás para el cuerpo del PR (antes vs después). No hace falta un commit con este build.

## 1) Licencia

Verificado en upstream (16 nov 2026):

- Repo: https://github.com/Subhan-code/Amicro--Micro-transitions-
- `LICENSE` MIT. Copyright **exacto** (hay dos espacios entre SYED y SUBHAN): `Copyright (c) 2026 SYED  SUBHAN UDDIN`. Copia el texto MIT completo, no lo reescribas.
- SHA fijado: **`73a6d5c2b28b30ad6f6d98550bb6175cbf51132b`**. Es el `HEAD` / `refs/heads/main` actual (`git ls-remote`); los componentes se instalaron desde raw `/main/`, así que este es el origen a pinar. Úsalo en forma completa (no solo el corto).

Crea **`THIRD_PARTY_NOTICES.md` en la raíz del monorepo** (junto a `apps/`, no solo en `apps/web`) con:

- el texto MIT completo de Amicro y el copyright anterior;
- la URL del repo;
- el SHA de origen `73a6d5c2b28b30ad6f6d98550bb6175cbf51132b`;
- mención del registry shadcn `@amicro` (`apps/web/components.json`, clave `registries["@amicro"]`, hoy en la línea 25: `https://amicro.vercel.app/r/{name}.json`) **sin atribuirle una versión** (el registry no versiona; no inventes un número).

Añade una cabecera de **una línea** a cada `apps/web/src/components/amicro/*.tsx` (hoy: `blur-text`, `card-hover`, `ios-spinner`, `magnetic-button`, `pulse-dots`, `scroll-reveal`, `skeleton`, `spotlight`, `tilt-card`), por ejemplo:

```ts
/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
```

## 2) Bundle: Button no debe cargar `motion` en todas las rutas

Hoy `apps/web/src/components/ui/button.tsx` es `"use client"` e importa estáticamente `PulseDots` (que importa `motion`) y `useMagnetic` (que importa `useSpring`). Cualquier ruta que use `Button` (aunque sea `outline`/`ghost`) arrastra `motion`.

Haz esto:

- **`PulseDots` a CSS puro:** keyframes CSS, color `currentColor`, sin `motion` ni hooks. Respeta `prefers-reduced-motion` (estático u opacidad fija). Puede vivir en `globals.css` o un CSS module; quita el `"use client"` si ya no hace falta.
- **Tirón magnético solo en `variant="action"` (y el alias `lime`).** Sácalo a un componente o hook en un módulo aparte, montado **solo** en esas variantes, cargado con `next/dynamic` o con `LazyMotion` + `m` de `motion/react`, de modo que las demás variantes **no importen `motion` ni creen `useSpring`**. Conserva `asChild`/`Slot`, `focus-visible`, teclado, `loading`, `disabled`, el verde metálico y los hovers actuales. Se apaga con reduced-motion, puntero no fino, `disabled` y `loading`.
- **Valora si `Button` puede volver a ser server-compatible:** lo ideal es que `button.tsx` no lleve `"use client"` y que la parte cliente (magnético) viva en un hijo client, solo cuando hace falta. Si no es viable sin romper la API, déjalo como client component pero **sin** import estático de `motion`. Explica la decisión en el PR.
- Tras los cambios, vuelve a correr el mismo `npm run build` y anota First Load JS de las mismas rutas. Pon antes y después en el cuerpo del PR.

## 3) Accesibilidad de `blur-text`

Hoy el titular pone el texto en `aria-label` del `<span>` y anima los caracteres. El auditor pide: el **texto real en `sr-only`** y la copia animada con **`aria-hidden`**, para que el `<h1>` (u otro heading) se lea completo. No uses solo `aria-label` en un span dentro del heading. Conserva la animación, el agrupado por palabras, el SSR visible y reduced-motion (sin animar).

## Menores

- **Rango magnético** (`useMagnetic` en `magnetic-button.tsx`, default `range = 56`): es demasiado amplio y tapa el enlace «Ver cómo funciona» del hero. Redúcelo (o limita el desplazamiento máximo) para que no interfiera con el link de al lado. Cachea `getBoundingClientRect` en `pointerenter` (y actualízalo si hace falta en `pointerleave`/resize/scroll), no lo llames en cada `pointermove`. Al volver a 0, **quita el `transform` residual** de verdad (`el.style.transform = ""` cuando x/y están en reposo, también al salir del rango y en el cleanup).
- **`BusinessCard`:** al quitar `.glass-tilt` se perdió el shadow de hover (`box-shadow: var(--shadow-glass-hover)` en `globals.css`). Recupéralo (p. ej. `hover:` con `--shadow-glass-hover`, sin reintroducir el tilt casero). En `TiltCard`, **no montes `motion.article` / no crees springs** cuando el tilt está apagado (`disabled`, reduced-motion o puntero no fino): renderiza un `<article>`/`<div>` plano.
- **Indentación** de `hero.tsx` y `sections.tsx`: el `<Button>` del CTA quedó con un indent de más respecto al `<a>` hermano (compáralo con `origin/main`). Alinea el JSX, sin cambiar el markup.

## Verificación y entrega

En `apps/web`, igual que CI:

```bash
npx tsc --noEmit
npx vitest run
npm run lint   # baseline aceptada: 4 errores y 8 warnings; no la empeores
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
NEXT_PUBLIC_APP_URL=http://localhost:3000 \
NEXT_PUBLIC_USE_MOCKS=true \
npm run build
```

Commits pequeños (`feat(ui): …`, `docs: …`). `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit 47 --body …` (no abras otro PR): licencia/SHA, decisión sobre Button server-compatible, **First Load JS antes y después** de `/` y de la ruta de la app, tsc/vitest/lint/build, y lo que quede fuera. No mergees.

Al final resume: SHA de HEAD, URL del PR, resultados de verificación, `gh pr checks 47`, y las cifras de bundle antes y después.
