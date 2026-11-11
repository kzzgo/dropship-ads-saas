Trabajas en /workspace/saas-mvp. Crea la rama chore/log-callback-edge-cases desde origin/main (git fetch; git checkout -B chore/log-callback-edge-cases origin/main).

Tres edge cases (Code Auditor):

a) log.ts ~150-152: pasar scrubText también a los valores de las claves *Id/_id, conservando SOLO los UUID y los gid de Shopify. Ejemplo: paymentId:"sk_live_…" DEBE salir redactado; un UUID o un gid://shopify/... se conserva.

b) log.ts ~92: redactar bien los valores JSON con comillas escapadas. Ejemplo: "password":"a\"b c" no debe filtrar nada (el valor completo, incluidas las comillas escapadas internas, debe redactarse).

c) shopify/callback (route.ts ~113-117 y ~91):
   - Un 200 sin access_token, o con un body que no sea JSON, debe responder provider_error 502 vía apiError.
   - Un error de red en el fetch (~91) también provider_error 502 vía apiError.

Añade tests vitest de los tres casos (a, b y c).
PROHIBIDO: tocar migraciones, branding, logos, brand.ts, landing. Sin force-push, sin merge, sin capturas. No imprimas tokens.
Verificación: npm run build, npm run lint (baseline 4e/8w), vitest en apps/web; pytest en workers si aplica.
Commit, push -u origin HEAD, gh pr create --base main --title 'chore: log scrub Id/JSON escapado + callback 502 edge cases' --body '...'
Espera CI verde (frontend, workers; rls si se dispara) con gh pr checks / gh run watch; itera en la misma rama si falla.
Al final: URL del PR, hash, resultados build/lint/tests, URLs de checks verdes, desviaciones.
