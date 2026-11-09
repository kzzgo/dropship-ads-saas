Trabajas en /workspace/saas-mvp. Crea la rama chore/ci-and-safe-errors desde origin/main (git fetch; git checkout -B chore/ci-and-safe-errors origin/main). Si chore/cleanup-2026-11-09 ya está en remote y aún no mergeada, NO la merges aquí: parte de origin/main limpio.
Tareas:
1) .github/workflows/ci.yml en pull_request y push a main:
   - job web: Node 22, working-directory apps/web, npm ci, npx tsc --noEmit, npx vitest run. Lint (npm run lint) con continue-on-error: true por la baseline.
   - job workers: Python 3.12, pip install de requirements (busca requirements*.txt en workers/), pytest. Los tests que necesitan env de Supabase se saltan si falta (usa pytest.importorskip / skipif o similar; no fallar el job por falta de secretos).
2) apps/web/src/lib/server/log.ts: logger JSON estructurado con request id, ruta y hash (no plaintext) del user id. NADA de PII ni secretos en logs.
3) apps/web/src/lib/server/api-error.ts: mapa estable de códigos de error al estilo de la ruta shopify/stats («Error interno»). Sustituir el error.message crudo que llega al cliente en las rutas: keys, generator, onboarding, shopify/install, profile y presets. Al cliente: código + mensaje genérico. Al log: detalle.
4) Validación zod en los bodies de: keys, onboarding, shopify/install y presets. Si zod no está en package.json, añádelo con la versión ya usada en el monorepo o una estable reciente.
5) Tests vitest para el mapa de errores y la validación zod.
PROHIBIDO: tocar supabase/migrations, branding, logos, brand.ts, landing.
Verificación: npm run build, npm run lint (no empeorar 4e/8w), vitest run en apps/web; pytest en workers si aplica.
Commit, push -u origin HEAD, gh pr create --base main --title 'chore: CI mínimo, errores API seguros, logger y zod' --body '...'
Sin force-push, sin merge, sin capturas. No imprimas tokens.
Al final: URL del PR, hash, build/lint/tests, desviaciones.
