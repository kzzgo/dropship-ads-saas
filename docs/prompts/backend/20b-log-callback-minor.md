Trabajas en /workspace/saas-mvp sobre la rama chore/log-callback-edge-cases (PR #42 abierto).
git fetch; git checkout chore/log-callback-edge-cases; git pull. Si origin/main avanzó y no hay conflictos, merge origin/main (sin force-push). Si hay conflictos, aborta y reporta.

Cambios menores (Code Auditor — MERGEAR CON CAMBIO MENOR):

1) log.ts — formatos permitidos SOLO para valores de claves *Id/_id:
   - Se conservan tal cual: UUID, gid://shopify/… y ^\d{1,20}$.
   - Todo lo demás sigue pasando por scrubText.
   - Arreglar que un numérico de 9–12 dígitos NO salga como [phone] en esas claves (debe conservarse por la regla ^\d{1,20}$).
   - Corregir el comentario ~línea 150 para que describa el comportamiento real.
   - Tests: shopifyOrderId "450789469" se conserva; job_… opaco sale redactado.

2) Sanear antes de truncar: el detail se sanea PRIMERO y después se aplica slice(0,200) (no al revés).

3) Fetch del token exchange en shopify/callback con AbortSignal.timeout(~10s); un timeout → provider_error 502 vía apiError.

4) Si la petición del callback es una navegación del navegador, ante un provider_error redirigir a la página de ajustes/conexión de Shopify con ?shopify_error=provider en vez de devolver JSON crudo. Mira qué hace hoy el callback en los demás errores y sé coherente; si ya redirige en otros casos, usa el mismo patrón.

5) Test del 502 cuando !tokenRes.ok.

PROHIBIDO: migraciones, branding, logos, brand.ts, landing. Sin force-push, sin merge del PR, sin capturas. No imprimas tokens.
Verificación: build, lint (baseline 4e/8w), vitest. Push normal a la misma rama. Espera CI verde (frontend + workers) con gh pr checks / gh run watch; itera si falla.
Al final: hash nuevo, URLs de checks verdes, resumen y desviaciones.
