# 18b — Segunda pasada Amicro: dashboard, magnetic compartido y limpieza

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`, PR #47 (https://github.com/kzzgo/dropship-ads-saas/pull/47). Es una sesión de **continuación** sobre el HEAD actual de esa rama (no partas de main ni de `feat/landing-v4`). Conserva lo que ya funciona de la pasada 18 (landing de partículas, CTAs magnéticos de marketing, reveal, blur-text, tilt/card-hover, spotlight, loaders, `AdHistoryChart` mono, `motion`, `lib/motion.ts`).

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees el PR ni `#35`. Sin force-push, sin capturas, sin vídeo, sin imprimir tokens. No toques `BRAND_NAME`, `brand.ts`, `public/brand`, `favicon.svg` ni `pulse-mark-mono.svg`. Nada de orbe, ondas ni ribbons. Nada de números, series o clientes inventados.

`git fetch`. Confirma que estás en `feat/ui-amicro`. Si `origin/main` avanzó (hay prompts 18a/18b de docs) y el merge es limpio, `git merge origin/main`. Si `origin/feat/ui-amicro` avanzó, `git pull --ff-only`.

## Estado actual (no lo deshagas)

- Landing: base de partículas `e591f69` / main, con `<ParticleNetwork />`. Sin `wave-field`, `ribbon-orb` ni `hero-waves`.
- Amicro en uso (en `apps/web/src/components/amicro/`): `magnetic-button`, `pulse-dots`, `ios-spinner`, `scroll-reveal`, `blur-text`, `tilt-card`, `spotlight`, `card-hover`, `skeleton`, más `hooks/use-reduced-motion.ts` y `lib/motion.ts` (`EASE = [0.16, 1, 0.3, 1]`, `DUR` 0.2 / 0.3 / 0.35).
- `MagneticButton` ya es un wrapper (`motion.span`) alrededor del hijo, no un `<button>` de stock. Hoy solo envuelve los CTAs de marketing (hero, nav, CTA final). El `Button variant="action"` del resto de la app no es magnético.
- `AdHistoryChart` ya está en estilo mono con snapshots reales. No lo reescribas salvo que haya un bug; no lo sustituyas por un dither con datos de demo.
- En el árbol commiteado **ya no están** `glow-button`, `text-shimmer`, `word-reveal`, `fade-up` ni `fluid-skeleton`. Comprueba igual que no queden archivos, imports ni restos en el lockfile. Si aparece alguno sin usos, bórralo.

## Alcance

### 1) Dashboard: KpiCard en estilo mono (preferido) o dither, datos reales

Usos actuales:

- `components/ads/ad-detail/ad-kpis.tsx`: alcance, etc., más minis de `days_active` y `variants_count` (datos del anuncio).
- `app/(app)/shopify/page.tsx`: Ventas, Pedidos, AOV de `getShopifyStats` (reales si hay tienda).
- `components/shopify/shopify-states.tsx`: skeletons de carga (`KpiCard loading`).
- `components/shopify/roas-locked-card.tsx`: ROAS bloqueado (fase 2, **no hay ROAS real**). No le pongas un chart ni cifras inventadas; como mucho el mismo look visual, sigue bloqueado.

`KpiCard` (`components/common/kpi-card.tsx`) hoy usa el `Skeleton` de shadcn. Pásalo al look mono de Amicro (referencia: `MonoRoundedKpiCardChart` en el repo MIT de Amicro, o un meter/gauge mono si el dato es un solo número). Paleta blanco/negro; verde metálico solo en CTAs, no en las series. Usa `@/components/amicro/skeleton` en el estado `loading`. Conserva props (`label`, `value`, `delta`, `mini`, `children`, `hint`).

### 2) Charts dither (o mono) solo donde haya stats reales

Candidatos reales:

- `stats.topProducts` (cantidad/revenue reales, máx. 10): un bar/donut/dither **solo si hay productos**. Empty state si la lista está vacía. No inventes una serie temporal: `StoreStats` no trae histórico diario, solo agregados del rango 7d/30d + top products. No fabriques puntos intermedios.
- `PlanUsageCard` (`searchesToday` / `searchesLimit` reales): un meter/gauge mono opcional, sin inventar el límite.
- `AdHistoryChart` ya cubre el alcance por snapshot: déjalo en mono. Un dither-growth solo tendría sentido si encaja el tipo de dato **y** usa los mismos snapshots; no es obligatorio.

Instala un chart dither del registro (`dither-growth-chart`, `dither-donut-chart`, `uptime-chart`, `activity-heatmap`) **solo si lo vas a usar de verdad** con esos datos, por URL raw de GitHub si `@amicro/` falla. Si no encaja, no lo instales. Unifica imports a `motion/react`.

### 3) Business card: tilt y skeleton de Amicro

`components/profile/business-card.tsx` sigue con `useTilt` casero y `Skeleton` de shadcn. Sustituye el tilt por `@/components/amicro/tilt-card` (adaptado: sin aspect/max-width/degradado de stock, tilt contenido, glare sutil, off con reduced-motion) y el skeleton de carga por `@/components/amicro/skeleton`. Conserva el look glass, `isOwner`, share/edit y el resto de la API.

`hooks/use-tilt.ts` y `tests/use-tilt.test.ts`: si el hook queda sin usos, elimina hook y test (vitest debe seguir en verde). Si aún se usa, déjalos y no rompas el test.

### 4) Card spreads / carrusel 3D solo donde encajen de verdad

No fuerces un `card-arc-5` ni un cover-flow sobre un grid responsive de N colecciones o anuncios. Si no hay un conjunto fijo de 3–7 ítems con contenido nuestro que quede natural, no lo añadas y documéntalo como fuera de alcance. Un `tilt-card` o `card-hover` suave en `CollectionCard` sí puede encajar; un carrusel 3D, solo si lo justificas en el resumen.

### 5) `magnetic-button` en todo `variant="action"` compartido

Aplícalo a todos los `Button variant="action"` de la app (onboarding, generator, profile, shopify, `PlanUsageCard`, save-to-collection, dialogs, login, keys, ads, etc.) **si y solo si** no rompe `asChild`/`Slot`, `focus-visible`, teclado, `loading` ni `disabled`. Lo más limpio: que el propio `Button` (cuando `variant` es `action` o su alias) lleve el tirón magnético, para no tener que envolver cada call site. Reutiliza la lógica ya adaptada de `magnetic-button.tsx` (wrapper, reduced-motion, puntero no fino). Los CTAs de marketing que ya van envueltos no deben quedar con doble wrapper. Conserva verde metálico y los hovers actuales de `action`.

Si en algún call site concreto rompe el foco o `asChild`, déjalo sin magnético y lístalo en el PR.

### 6) Pulido de las adaptaciones

Revisa los componentes Amicro adaptados (`magnetic-button`, `tilt-card`, `card-hover`, `scroll-reveal`, `blur-text`, `spotlight`, `skeleton`, `pulse-dots`, `ios-spinner`) y las integraciones:

- Foco visible y orden de tabulación; el wrapper magnético no debe tragar el foco ni el click del hijo.
- `prefers-reduced-motion` apaga tilt, magnético, blur-in y loops no esenciales.
- Transiciones de 200–350 ms con ease `[0.16, 1, 0.3, 1]` (`lib/motion.ts`). No alargues springs de hover más de lo necesario.

### 7) Borrar código muerto de Amicro

Confirma con `rg` que no quedan `glow-button`, `text-shimmer`, `word-reveal`, `fade-up`, `fluid-skeleton` ni otros componentes de `components/amicro/` sin imports. Bórralos si aparecen. No reinstales el catálogo. No instales `@amicro/utils`.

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

Commits pequeños (`feat(ui): …`). `git push` normal a `origin feat/ui-amicro` (sin force). Actualiza el cuerpo del PR #47 con `gh pr edit 47 --body …` (no abras otro PR): mapeo nuevo, dependencias si se añadieron, qué se borró, qué quedó fuera, tsc/vitest/lint/build. No mergees.

Al final resume: SHA de HEAD, URL del PR, resultados de verificación, CI si ya hay checks nuevos, qué entró y qué quedó fuera.
