Trabajas en /workspace/saas-mvp. Crea la rama chore/callback-errors-and-rls-tests desde origin/main (git fetch; git checkout -B chore/callback-errors-and-rls-tests origin/main).
NO merges el PR #39 (fix/ci-main); parte de origin/main limpio. Si necesitas api-error/log.ts, ya están en main desde #38.

Tareas:
1) shopify/callback:
   - Sustituir cualquier `DB lookup: ${message}` por api-error + createRequestLogger/log.ts (cliente: código + mensaje genérico; log: detalle + requestId).
   - En ~línea 104: NO devolver al cliente el body de Shopify (`Token exchange falló: ${text}`). Mismo patrón seguro.

2) shopify/stats (~líneas 59, 100, 104): pasar los console.error por createRequestLogger (mismo logger que el resto de rutas).

3) Tests RLS con 2 usuarios (A y B):
   - advertisers (migraciones 0014/0015): anon SIN select; authenticated según la policy REAL (léelas; no inventes).
   - collections: A no ve ni modifica lo de B.
   Local: Postgres 18 en /workspace/.tools (o el binario disponible), DB temporal limpia, aplicar migraciones 0001–0015, luego los tests.
   En CI normal (sin Postgres): skipIf/skipif si falta DATABASE_URL u env equivalente.
   Job OPCIONAL en ci.yml (o workflow aparte) con service postgres que aplique 0001–0015 y ejecute solo esos tests RLS: solo si es viable. Si no (auth.users de Supabase, roles supabase_auth_admin, extensiones, etc.), documenta por qué en el body del PR y en un comentario del test; no fuerces un job que falle siempre.

PROHIBIDO: editar supabase/migrations/*, branding, logos, brand.ts, landing.
Verificación: npm run build, npm run lint (baseline 4e/8w), vitest en apps/web; pytest en workers.
Commit, push -u origin HEAD, gh pr create --base main --title 'chore: shopify/callback errores seguros + tests RLS advertisers/collections' --body '...'
Sin force-push, sin merge, sin capturas. No imprimas tokens.
Si el CI del PR corre (habrá workflow de main; el job se llama frontend o web según lo que haya en main), espera a ver el resultado con gh run watch. Si falla por causas de tu cambio, arregla en la misma rama. Si falla por el bug conocido del job `web` en main (ya arreglado en #39 pendiente de merge), documenta y no intentes rehacer todo el fix de CI aquí.
Al final: URL del PR, hash, build/lint/tests, si hay job RLS opcional o por qué no, desviaciones.
