Trabajas en /workspace/saas-mvp. Crea la rama chore/log-scrub-and-rls-hardening desde origin/main (git fetch; git checkout -B chore/log-scrub-and-rls-hardening origin/main).
Asume que #40 (callback + RLS) YA está en main. Si al hacer checkout ves que origin/main aún NO tiene los archivos de #40 (rls.yml, test_rls.py, apply_migrations.sh, cambios en shopify/callback y stats), PARA y reporta: no inventes esos archivos encima.

Contenido (hallazgos Code Auditor):

1) log.ts scrubbing fino:
- No escanear extras cuya clave acabe en Id ni los UUID.
- No tratar como teléfono una tira de >12 dígitos sin separadores (epoch ms, gid Shopify).
- Redactar JSON stringificado y formato `clave: valor` / `clave=valor` con regex: ["']?(sensible)["']?\s*[:=]\s*"?[^",&\s]+
- Redactar cabeceras Authorization (Bearer|Token), x-api-key, X-Shopify-Access-Token, y pass=/pwd=.
- Usar Key \(.*?\)=\(.*?\) no greedy.
- Límite de palabra en key=.
- isSensitiveKey: NO marcar primaryKey, keyId, key_version, tokenCount; SÍ marcar cookie(s), pwd, pass, jwt, session, signature, hmac, ip, ownerId.

2) LOG_HASH_SALT:
- Validarla al arrancar en instrumentation.ts (error solo en producción).
- El logger NO debe lanzar si falta: user:null + warn.

3) run-generation.ts ~167: guardar código provider_failed, NO el failMsg crudo de kie.
   error-codes.ts: ProviderError con status tipado (no depender del texto del mensaje).

4) ci.yml: cancel-in-progress solo para pull_request.
   CONTRACTS.md ~641: corregir lo de «422 validación».

5) apply_migrations.sh: aplicar TODOS los .sql de supabase/migrations en orden (ls | sort).
   rls.yml: RLS_REQUIRED=1 (el test FALLA si falta la URL), paths que incluyan workers/requirements.txt, y concurrency.

6) Migración NUEVA 0016_revoke_truncate.sql: REVOKE TRUNCATE ON tablas públicas FROM anon, authenticated. NO editar migraciones ya aplicadas.
   Validar con DOBLE ejecución en Postgres 18 local (/workspace/.tools).
   Test RLS: authenticated no puede TRUNCATE. Añadir también tests: authenticated sin sub; saved_ads; collection_items.

7) callback: provider_error con status 502 en el fallo del token exchange.
   stats: respuestas mediante apiError (code + requestId).

8) Tests log-scrub: JSON, `clave: valor`, cabeceras, y que se conserven UUID e ids.

PROHIBIDO: editar migraciones 0001–0015, branding, logos, brand.ts, landing. Sin force-push, sin merge, sin capturas. No imprimas tokens.
Verificación: build, lint (baseline 4e/8w), vitest, pytest. Tras push, espera CI verde con gh run watch / gh pr checks; itera en la misma rama si falla.
PR: gh pr create --base main --title 'chore: log scrub fino, hardening RLS, 0016 revoke truncate' --body '...' (menciona que 0016 hay que aplicarla en staging).
Al final: URL del PR, hash, build/lint/tests, URL del CI verde, confirmación de 0016 y del doble-run, desviaciones.
