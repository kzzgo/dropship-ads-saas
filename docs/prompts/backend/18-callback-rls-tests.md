Trabajas en /workspace/saas-mvp. Crea la rama chore/callback-errors-and-rls-tests desde origin/main (git fetch; git checkout -B chore/callback-errors-and-rls-tests origin/main). Si hay PRs abiertos de CI fix, NO los merges; parte de origin/main.

Tareas:
1) apps/web: la ruta shopify/callback todavía puede devolver `DB lookup: ${message}` al cliente. Sustituir por api-error + log.ts (mismo patrón que keys/generator/onboarding/shopify/install/profile/presets): al cliente código + mensaje genérico; al log el detalle. Incluye request id.

2) Tests RLS con 2 usuarios (A y B):
   - advertisers (migraciones 0014/0015): anon SIN select; authenticated según la policy real (lee las migraciones y el schema; no inventes policies).
   - collections: el usuario A no ve ni modifica lo de B.
   Cómo correrlos en local: Postgres 18 en /workspace/.tools (o el binario que ya haya), aplicar migraciones 0001–0015 sobre una DB temporal limpia, luego los tests. Si /workspace/.tools no tiene el server, búscale o documenta el comando exacto que usaste.
   En el suite normal de CI (vitest/pytest sin Postgres): saltar con skipIf / skipif si falta env (DATABASE_URL o similar).
   Si es viable: añade un job OPCIONAL en ci.yml (o workflow aparte) con service container postgres, aplica migraciones 0001–0015 y ejecuta solo esos tests RLS. Si no es viable en este repo (explica por qué: p.ej. auth.users de Supabase, roles supabase_auth_admin, extensiones, etc.), déjalo documentado en el body del PR y en un comentario del test; no fuerces un job que vaya a fallar siempre.

PROHIBIDO: tocar migraciones existentes (no editar supabase/migrations/*), branding, logos, brand.ts, landing.
Verificación: npm run build, npm run lint (baseline 4e/8w sin empeorar), vitest run en apps/web; pytest en workers.
Commit, push -u origin HEAD, gh pr create --base main --title 'chore: shopify/callback errores seguros + tests RLS advertisers/collections' --body '...'
Sin force-push, sin merge, sin capturas. No imprimas tokens.
Al final: URL del PR, hash, resultados build/lint/tests, si el job RLS opcional existe o por qué no, desviaciones.
