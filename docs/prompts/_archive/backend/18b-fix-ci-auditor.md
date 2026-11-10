Trabajas en /workspace/saas-mvp sobre la rama fix/ci-main (PR #39 ya abierto, CI ya verde con el rename web→frontend).
git fetch; git checkout fix/ci-main; git pull. Si origin/main avanzó y no hay conflictos, merge origin/main (sin force-push).

El rename a `frontend` + `pull_request: {}` + node-version "22" ya arregló el workflow file issue. Ahora amplía ESTE MISMO PR con los hallazgos del Code Auditor. Un solo commit (o pocos) y push normal. Itera hasta que el CI del PR vuelva a quedar verde. NO merges.

### 1) ci.yml
- Añadir paso `npm run build` con env dummy (NEXT_PUBLIC_* / lo mínimo para que next build no falle por env).
- Añadir `concurrency:` (group por ref, cancel-in-progress: true).
- Si existen tags de actions/checkout, setup-node, setup-python que ya no usen Node 20 runtime, súbelos; si no hay, déjalos en v4/v5 y documenta la warning de Node 20 en el body del PR.

### 2) Errores del generator en cliente (español)
- Mapear códigos (launch_failed, missing_keys, validation_failed, sync_failed, …) a texto en español en:
  - apps/web/.../run-card.tsx (~línea 55)
  - toast de apps/web/.../generator-client.tsx (~línea 111)
- Si es seguro y hay señal clara, guardar un código más específico (p.ej. invalid_claude_key) en el backend en vez de launch_failed genérico.

### 3) fields en 400
- Que el cliente lea `fields` en las respuestas 400 de: keys/page, onboarding-flow, e import de presets (generator-client.tsx ~141).

### 4) log.ts scrubbing
- Anclar SENSITIVE_KEY con límites de palabra (hoy 'iv' y 'key' redactan active y monkeyCount).
- En scrubText: redactar `(token|password|secret|key|cookie)=\S+`, `Cookie: …`, valores Postgres `Key (…)=(…)`, teléfonos, IPs, keys de kie cortas.
- Añadir `user_?id` y `shop` a las claves sensibles.
- LOG_HASH_SALT obligatoria en producción; añadirla a .env.example.
- Tests vitest de TODOS esos casos.

### 5) Validación
- presets/route.ts ~55: si falla formData() → validation_failed.
- runs/route.ts ~33: el error de `kind` debe atribuirse a kind, no a presetId.

### 6) Limpieza / docs
- Quitar `interface Product` sin uso en types/index.ts ~52.
- Actualizar docs/CONTRACTS.md con el shape `{error, code, requestId, fields?}`.

PROHIBIDO: migraciones, branding, logos, brand.ts, landing. Sin force-push, sin merge, sin capturas. No imprimas tokens.
Verificación local en apps/web: build, lint (baseline 4e/8w), vitest. Tras el push, `gh run watch` del CI del PR hasta verde; si falla, itera en la misma rama.
Al final: hash, URL del run verde, resumen de cambios y desviaciones. El título del PR puede actualizarse con gh pr edit si ayuda: 'fix(ci): frontend job + build, errores ES, log scrub, fields'.
