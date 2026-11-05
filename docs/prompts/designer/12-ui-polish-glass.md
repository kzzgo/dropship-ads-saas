# 12 · UI polish: glass, Quiet Radar, partículas, tilt, business card, sin confetti

> Rama: `feat/ui-polish-glass`, apilada sobre `feat/user-profile` (PR A), porque la business card existe solo allí. Fuente de verdad: **`docs/specs/design/glass.md`** (§a–§d + §b.1). Léela entera antes de empezar. Reglas generales: `00-README.md`. Referencia visual del radar aprobado: `/workspace/branding/landing-v3` (`index.html`, `styles.css`, `screenshots/`).

## Restricciones (no negociables)
- Monocromo B/N v3. El verde metálico #C8F54A→#8FCE00 se usa **solo** en `variant="action"` (y `chart-1`). Nada de violeta. El borde metal del cristal es plata/gris, nunca verde.
- **No cambies** el copy ni el tagline del CMO (titulares, subtítulos, CTAs, meta).
- **Pulse Mark = logo** (glass.md §b.1). Usa solo la geometría oficial: los paths de `docs/specs/design/logo/winsignal-pulse-mark-mono.svg` o el SVG inline de §b, en monocromo `#F5F5F5` sobre un chip con gradiente `#1A1A1A→#0A0A0A` (glow blanco permitido). **Nunca** lo pintes verde ni metal, y no dibujes arcos a mano. En el hero el chip ocupa ~22 % del diámetro del radar y no compite con el H1. El wordmark se escribe siempre «WinSignal». La alternativa "Halo + osciloscopio" **no se usa**.
- Sin dependencias nuevas.

## 1. Tokens y utilidades glass (§a)
Pega en `src/app/globals.css` (o en el archivo de tokens que usa la app) el bloque de §a: variables `:root`, `@theme inline`, `@utility glass`, `glass-subtle`, `glass-strong` y `glass-metal`, `.glass-metal-mask`, y los fallbacks `@supports not (backdrop-filter)` y `prefers-reduced-transparency`. No uses cristal en tablas densas, inputs ni en el grid de ads.

## 2. Quiet Radar en el hero (§b + §b.1)
- Sustituye en `src/components/marketing/hero.tsx` (y en el CSS de `src/app/(marketing)/landing.css`) el SVG antiguo del hero: los anillos que giran, la cuña de barrido en la esquina (`transform-origin: 0 0`, el bug: hoy rota sobre la esquina y asoma como un triángulo arriba a la izquierda) y los arcos dibujados a mano.
- Pon en su lugar el markup y el CSS de "Quiet Radar" de §b. El barrido es un `conic-gradient` que rota alrededor del **centro real** (`inset: 0`, `border-radius: 50%`, `transform-origin: 50% 50%`). Anillos estáticos de 1 px, glow suave, blips. El chip del Pulse Mark va centrado (~22 % del diámetro) con un pulso de escala 1→1,03.
- Todo en CSS. Con `prefers-reduced-motion: reduce`, el barrido y los pulsos se quedan quietos.
- Comprueba que el centro del barrido coincide con el centro del chip en desktop (1440) y en móvil (390).

## 3. Fondo de partículas más sutil
En `src/components/marketing/particle-network.tsx`:
- reduce los nodos un ~40-50 % en todas las densidades/breakpoints;
- baja la opacidad de los nodos;
- haz las conexiones más tenues y muy ocasionales (distancia de enlace menor y/o probabilidad baja, alpha máximo ≈ la mitad del actual).
Mantén el respeto a reduced-motion y la pausa fuera de viewport si ya existen.

## 4. Cards de cristal con tilt + glare (§c)
- Crea `src/hooks/use-tilt.ts` a partir de la referencia de §c, tipado (genérico `T extends HTMLElement`) y sin `any`. Tilt ≤ 4º por defecto, máximo forzado a 4. Solo se activa con `(hover: hover) and (pointer: fine)`, **sin** `prefers-reduced-motion: reduce` y con `pointerType === "mouse"`. Usa requestAnimationFrame y resetea en pointerleave.
- Añade el CSS `.glass-tilt` de §c.
- Aplícalo a las cards destacadas de la landing (features/KPIs de marketing) con `glass` + `glass-tilt`. No lo pongas en la app densa.
- Test `tests/use-tilt.test.ts` (vitest; usa jsdom/happy-dom si ya están; si no, testea la función pura de cálculo extraída del hook): rx/ry dentro de ±max, 0 en el centro, sin tilt con reduced-motion o con pointer coarse, y reset en leave.

## 5. Business card del perfil (§d)
Ajusta el componente existente `src/components/profile/business-card.tsx` (de PR A) a §d:
- `glass-metal`, 360 × 220 (min-h, crece con la bio), `rounded-2xl`, `p-5`;
- avatar de 64 px con ring, nombre, @username, bio `line-clamp-3`, fila con tienda + iconos de red de 32 px (TikTok y X como SVG propios monocromo en `components/icons/brand-icons.tsx`) y footer con hairline;
- botones: "Editar" `outline`, "Compartir" `inverse` (navigator.share → copiar enlace + toast). **No** uses `action`, salvo "Completar perfil" en el estado vacío del dueño;
- estados de la tabla de §d: sin avatar, sin redes, sin bio, vacío del dueño, skeleton, bio larga y URL inválida.
- En /settings/profile se ve **sin** tilt (el tilt es solo para la vista pública). Si la bio de PR A permite 280 caracteres, la card la corta visualmente con `line-clamp-3`; no cambies la validación ni la migración.

## 6. Quitar el confetti del login
Elimina por completo: `src/components/auth/login-celebration.tsx`, `src/lib/login-celebration.ts`, `tests/login-celebration.test.ts`, su uso en `src/app/(app)/layout.tsx`, `src/components/auth/login-form.tsx` y `src/app/auth/callback/route.ts` (flags, query params o cookies de "celebración"), y la dependencia `canvas-confetti` (y `@types/canvas-confetti`) de `package.json` + `package-lock.json` (`npm uninstall`). Al terminar, `grep -ri confetti src tests package.json` debe salir vacío. El login y el callback se comportan igual que antes, sin la celebración.

## 7. Aceptación
- `npm run typecheck`, `npm test` y `npm run build` en verde; `npm run lint` sin errores nuevos (hay 5 preexistentes).
- grep vacío: `confetti`; colores violeta; verde fuera de `action`/`chart-1`; cualquier otro nombre de marca que no sea «WinSignal».
- El barrido gira sobre el centro y el mark es el oficial, mono, en su chip.
- Commit en la rama actual solo de lo que cambies. No hagas push.
