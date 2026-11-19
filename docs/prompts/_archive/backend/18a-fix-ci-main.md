Trabajas en /workspace/saas-mvp. Crea la rama fix/ci-main desde origin/main (git fetch; git checkout -B fix/ci-main origin/main).

Contexto: el workflow CI (.github/workflows/ci.yml) en main (commit 38e8202) FALLÓ.
- Run fallido: https://github.com/kzzgo/dropship-ads-saas/actions/runs/42672207290
- Solo corrió el job `workers` (verde). El job `web` NUNCA apareció (0 check runs de web).
- El run del PR #38 (https://github.com/kzzgo/dropship-ads-saas/actions/runs/42672024942) dice "This run likely failed because of a workflow file issue" y tuvo 0 jobs.
- actionlint local pasa. El YAML parece válido. Actions están enabled.

Tu tarea: diagnosticar y arreglar ci.yml para que AMBOS jobs (frontend/web y workers) se ejecuten y el workflow salga verde.
Pistas a probar (elige las mínimas que funcionen):
- Renombrar el job `web` a `frontend` (por si hay conflicto raro).
- Citar node-version como "22".
- Simplificar o quitar temporalmente `cache: npm` / cache-dependency-path si sospechas del setup-node.
- Asegurar `pull_request: {}` en vez de `pull_request:` nulo.
- Añadir `name:` a los steps.
- Verificar que apps/web/package-lock.json existe y que `npm ci`, `npx tsc --noEmit`, `npx vitest run` pasan en local (apps/web). Lint con continue-on-error se mantiene por la baseline 4e/8w.
- No tocar workers salvo lo necesario para que el YAML sea coherente.

Verifica en local: en apps/web, npm ci (si hace falta), tsc --noEmit, vitest run, build. Lint no debe empeorar la baseline.
Commit, push -u origin HEAD, abre PR con:
  gh pr create --base main --title 'fix(ci): hacer que el job frontend arranque y el workflow pase' --body '...'
Sin force-push, sin merge, sin capturas. No imprimas tokens.
Después del push, mira con `gh run list --branch fix/ci-main --workflow ci.yml` y `gh run watch` hasta ver el resultado. Si sigue fallando, itera EN LA MISMA rama (commits adicionales, push normal) hasta que el check del PR esté verde. No merges.
Al final: URL del PR, hash, URL del run verde, resumen del diagnóstico y del arreglo.
