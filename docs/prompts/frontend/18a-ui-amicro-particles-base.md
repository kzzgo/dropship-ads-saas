# 18a — Corrección: landing de partículas (antes de ondas), Amicro encima

Trabajas en `/workspace/saas-ui`, rama `feat/ui-amicro`. Es una sesión de **continuación/corrección** después de `docs/prompts/frontend/18-ui-amicro.md`. No empieces de cero: conserva el trabajo de Amicro que ya esté bien (components/amicro, `motion`, registry, Button/loaders/charts de la app) y corrige la **base de la landing**.

No toques los otros worktrees (`/workspace/saas-mvp`, `saas-landing-v4`, `saas-sec`, `saas-rls`, `saas-grants`, `saas-docs`). No mergees `#35` ni `feat/landing-v4`. La app y el dashboard siguen partiendo de `origin/main`.

## Base de la landing (SHA verificado)

k pidió partir de «51aa2bd, o el último commit anterior a 683024e». Eso **no cuadra** con el historial de `feat/landing-v4`. Compruébalo si quieres, pero no uses esos dos SHAs como base:

- `51aa2bd5c61e9fb9a3f03b80de0f7a19c4d9f03b` (`feat(landing): v4 minimal con campo de ondas`) **introdujo las ondas**: borra `particle-network.tsx` y añade `wave-field.tsx`. No es la versión de partículas.
- `683024e159a9c7c76e18d0b90dfa4bcae9d8ba32` (`feat(landing): ribbons + orb estilo desmodus…`) **introdujo ribbons y orbe**: añade `ribbon-orb.tsx`, borra `wave-field.tsx`.
- `683024e~1` = `9acdc4e` (merge de `origin/main`) sigue teniendo `wave-field.tsx` y **no** tiene partículas.

La última base con **partículas sutiles y sin ondas, ribbons ni orbe** es el padre de `51aa2bd`:

- **SHA: `e591f6990372a10763151f5ba10bc590c7e23e45`**
- Fecha: 2026-11-05 20:03:54 +0100 (Europe/Madrid)
- Mensaje: `docs(design): landing v4 minimal — ondas sci-fi + 4 secciones`
- Es un commit de docs; los archivos de marketing son los de just before waves. El último commit de *código* de esa landing fue `75127884dc9e6b0869609c2d7406ae8e6d4f0092` (`chore: rebrand WinSignal → Catchr`, #33). Ambos tienen el mismo árbol de marketing.

En esa base existen `particle-network.tsx` y el hero lo monta (`<ParticleNetwork />`). No existen `wave-field.tsx`, `ribbon-orb.tsx`, `fx/hero-waves.tsx` ni `producto.tsx`. No hay orbe.

Además, el árbol de `apps/web/src/app/(marketing)` y `apps/web/src/components/marketing` en `origin/main` es **idéntico** a `e591f69`. Por eso el prompt 18 («partir de la UI de main») ya usaba la landing correcta. Esta corrección es para dejarlo explícito, revertir cualquier archivo traído de `feat/landing-v4` / ondas / ribbons / orbe, y reaplicar Amicro encima de esa base.

## Qué tienes que hacer

1. `git fetch`. Confirma que estás en `feat/ui-amicro` en `/workspace/saas-ui`. Si la rama ya tiene commits o un PR, sigue sobre ella (push normal, sin force-push, sin rebase destructivo). Si `origin/main` avanzó y el merge es limpio, `git merge origin/main`.
2. Inventario de la landing actual:

   ```bash
   ls apps/web/src/components/marketing apps/web/src/components/marketing/fx apps/web/src/app/\(marketing\)
   ```

   Deben existir `particle-network.tsx` y no deben existir `wave-field.tsx`, `ribbon-orb.tsx`, `fx/hero-waves.tsx` ni ningún orbe. Si alguno de esos archivos de ondas/ribbons/orbe está, bórralo y quita sus imports.
3. Restaura la landing desde la base de partículas **solo donde haga falta**. No tires el trabajo de Amicro ya aplicado (wrappers, imports a `components/amicro`, motion en CTAs, reveal/tilt/spotlight adaptados). Procedimiento seguro:

   ```bash
   # Árbol de referencia (no hace checkout de la rama):
   git ls-tree -r --name-only e591f6990372a10763151f5ba10bc590c7e23e45 \
     -- 'apps/web/src/app/(marketing)' 'apps/web/src/components/marketing'
   ```

   - Si un archivo de marketing se contaminó con v4 (ondas, ribbons, orbe, `producto.tsx` de aquella época, tipografía gigante Detecta/Decide/Actúa, etc.), restáuralo desde `e591f69`:

     ```bash
     git checkout e591f6990372a10763151f5ba10bc590c7e23e45 -- \
       ruta/al/archivo
     ```

     y vuelve a aplicar encima el cambio de Amicro de ese archivo.
   - Si la landing sigue siendo la de main/`e591f69` más Amicro (lo esperado si solo corriste el 18), no hagas un checkout masivo que pise tus ediciones. Déjala y sigue.
   - `ParticleNetwork` se queda. `SignalRadar` (Quiet Radar con `PulseMark`) se queda: no es el orbe de desmodus; no lo conviertas en orbe ni lo sustituyas por `radar-sweep` a lo grande. No toques `BRAND_NAME`, `brand.ts`, `public/brand`, `favicon.svg` ni `pulse-mark-mono.svg`.
4. Aplica (o reaplica) el estilo Amicro **encima** de esa landing de partículas, según el mapeo del prompt 18: CTAs magnéticos/spring/press (verde metálico solo en `action`), `scroll-reveal`/`fade-up` en lugar del reveal casero, `blur-text`/`word-reveal` en el titular, `tilt-card` en WhyUs, `spotlight` en el layout, `card-hover`/`tilt-card` (o un spread solo si acepta 3 o 4 ítems nuestros) en Benefits / HowItWorks / Señales, loaders compartidos. Ease `[0.16, 1, 0.3, 1]`, 200–350 ms, `prefers-reduced-motion`. Nada de números inventados; la sección Señales sigue marcada como ejemplo ilustrativo. Nada de orbe.
5. La app (ads, generator, shopify, profile, charts) sigue sobre el código de `origin/main` + Amicro del 18. No traigas UI de `feat/landing-v4` al dashboard.
6. Verificación en `apps/web`, igual que CI:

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

7. Commits pequeños (`feat(ui): …`). `git push` normal a `origin feat/ui-amicro` (sin force). Si el PR del 18 ya existe, actualízalo (el push basta; puedes editar el cuerpo con `gh pr edit` para anclar la base `e591f69` y lo que se corrigió). Si no existe, ábrelo contra `main` con `gh pr create` como en el 18, listando mapeo, dependencias, pendientes, CI y el SHA de la base de la landing.

PROHIBIDO: capturas, vídeo, merge, force-push, imprimir tokens.

Al final resume: URL del PR, SHA de HEAD, SHA usado como base de la landing (`e591f69…`), confirmación de que hay partículas y no hay ondas/ribbons/orbe, resultados de tsc/vitest/lint/build, componentes Amicro usados y dónde, pendientes, y cualquier desviación.
