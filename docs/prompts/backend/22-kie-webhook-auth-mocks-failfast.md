Trabajas en /workspace/saas-sec. La rama `fix/kie-webhook-auth-and-mocks-failfast` ya está creada desde origin/main y está checked out. No crees otra rama. No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-docs`).

Objetivo: autenticar el webhook de kie y fallar al arrancar en producción si faltarían las env de Supabase o se servirían mocks. Abre un PR contra main. NO mergees. Sin force-push. Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, brand.ts, landing, ni migraciones 0001–0016. Preferir HMAC para no añadir migración; solo si es estrictamente imprescindible una migración, llámala 0017 y decláralo en el PR (en principio no hace falta: `generations` no tiene columna de token).

Contexto (Code Auditor, 11 nov; HEAD de main al crear la rama):

A) Webhook de kie SIN autenticación
- `apps/web/src/app/api/generator/webhooks/kie/route.ts`: POST sin auth, sin firma, sin zod ni rate limit. Usa `createServiceClient()` y `syncGenerationFromKie`. Hoy responde `{ ok: true, matched: false|true }`, lo que revela si el `taskId` existe, y en 400 devuelve `NextResponse.json({ error: "missing taskId" })` en vez de `apiError`.
- `apps/web/src/lib/ai/run-generation.ts` (~70-73) construye `callBackUrl` así: `${callbackBase}/api/generator/webhooks/kie` (sin token). `launchGeneration` ya recibe `generation` (tiene `generation.id`, uuid).

B) Mocks silenciosos en producción
- `apps/web/src/lib/data/source.ts` `shouldUseMocks()` devuelve true si `NEXT_PUBLIC_USE_MOCKS === "true"` o faltan `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`. En producción eso sirve mocks en silencio.
- `apps/web/src/instrumentation.ts` `register()` ya valida `LOG_HASH_SALT` solo si `NODE_ENV === "production"` (lanza si falta). Sigue ese patrón.

Helpers existentes (reutilizar, no reinventar):
- Errores: `apiError` / `apiErrorBody` / `zodFields` en `lib/server/api-error.ts`. Códigos útiles: `unauthorized` (401), `invalid_json` / `validation_failed` (400), `rate_limited` (429), `internal_error` (500). El cliente solo ve `error`, `code`, `requestId`, `fields?`.
- Zod: añadir el schema del body en `lib/server/schemas.ts` (el payload de kie varía; hoy se acepta `data.taskId` o `taskId`).
- HMAC: en `lib/shopify/hmac.ts` hay `timingSafeEqual` con comparación de hex de igual longitud (`safeEqualHex`). Puedes extraer un helper genérico o escribir uno equivalente en un módulo propio del generador/webhook (no acoples el webhook de kie al paquete de Shopify si no aporta). Usa `crypto.timingSafeEqual` SIEMPRE; si las longitudes no coinciden, devuelve false (sin lanzar).
- Rate limit: no hay helper compartido. El patrón in-memory está en `apps/web/src/app/api/shopify/stats/route.ts` (Map + ventana). Reúsalo o extrae un helper pequeño. Comenta explícitamente la limitación en serverless (vale por instancia, no es global). Clave razonable: IP (`x-forwarded-for` / `x-real-ip` / fallback).
- Tests de rutas: mira `apps/web/tests/shopify-callback.test.ts` (mock de `createServiceClient`, `NextRequest`, vitest). Tests HMAC: `apps/web/tests/hmac.test.ts`.

---

## A) Autenticar el webhook de kie

Diseño obligatorio (HMAC, sin migración):
1. Token por generación: `HMAC-SHA256(KIE_WEBHOOK_SECRET, generationId)` (hex o base64url; sé consistente). Incluye `generationId` y el token en la query de `callBackUrl`, p.ej. `${callbackBase}/api/generator/webhooks/kie?generationId=<uuid>&token=<hmac>`. Así puedes verificar el HMAC ANTES de tocar la base de datos.
2. En `launchGeneration`, si no hay `KIE_WEBHOOK_SECRET` o no hay URL pública, no adjuntes `callBackUrl` (el poll sigue funcionando). No imprimas el secreto. En producción `instrumentation.ts` ya habrá abortado si falta el secreto.
3. En el POST del webhook, orden recomendado:
   - Rate limit básico (in-memory) con el comentario serverless. Si se excede: `apiError("rate_limited", log)`.
   - Validar query (`generationId` uuid + `token` no vacío). Token ausente, mal formado o HMAC incorrecto → `apiError("unauthorized", log)` con cuerpo genérico 401. Comparación con `timingSafeEqual`.
   - Validar el body con zod (`lib/server/schemas.ts`). JSON inválido → `invalid_json` 400. Body/taskId inválido → `validation_failed` 400. Mensajes genéricos; no filtrar detalles.
   - Solo después de un HMAC válido: `createServiceClient`, buscar la fila (por `generation.id` y, si viene, que `kie_task_id` coincida con el taskId del body). Si no hay fila o no coincide, NO reveles que el taskId no existe.
   - Respuesta de éxito uniforme: p.ej. `{ ok: true }` (mismo cuerpo y status si la fila existe o no). PROHIBIDO el campo `matched` o cualquier señal que distinga “existe / no existe”.
   - Si `syncGenerationFromKie` lanza: `apiError("internal_error", log, { cause })` (el detalle solo al log).
4. Añade `KIE_WEBHOOK_SECRET` (vacío, con comentario tipo `openssl rand -base64 32`, sin valor real) a `apps/web/.env.example` y también a `/.env.example` de la raíz, junto a `LOG_HASH_SALT` (ahí viven el resto de secretos de servidor).
5. Valida `KIE_WEBHOOK_SECRET` en `instrumentation.ts` igual que `LOG_HASH_SALT`: solo en producción, si falta → throw con mensaje claro (sin imprimir valores).
6. Tests vitest (archivo nuevo, p.ej. `apps/web/tests/kie-webhook.test.ts`):
   - Token válido + body válido + fila encontrada → 200 `{ ok: true }` y se llama a `syncGenerationFromKie`.
   - Token ausente o incorrecto → 401 `unauthorized`, cuerpo genérico. No se llama al service client ni a sync.
   - Body inválido / JSON inválido / sin taskId (con token válido) → 400 (`invalid_json` o `validation_failed`).
   - Token válido pero taskId/generación no encontrada → misma respuesta 200 `{ ok: true }` que el caso encontrado (sin `matched`, sin filtrar existencia).
   - Los 401/400 no revelan si el taskId existe.
   Mockea supabase y `syncGenerationFromKie`. Fija `KIE_WEBHOOK_SECRET` de test con `vi.stubEnv` / `process.env` y límpialo en afterEach. No uses secretos reales.

## B) Fail-fast de mocks en producción

- En `instrumentation.ts` `register()` (o una función pura exportada y llamada desde ahí, para poder testearla sin arrancar Next): si `NODE_ENV === "production"` y (faltan `NEXT_PUBLIC_SUPABASE_URL` o `NEXT_PUBLIC_SUPABASE_ANON_KEY`, o `NEXT_PUBLIC_USE_MOCKS === "true"`), lanza un Error claro. Esto evita servir mocks en silencio.
- NO hagas que `shouldUseMocks()` lance. Durante `next build` CI usa `NODE_ENV=production` y `NEXT_PUBLIC_USE_MOCKS=true` (ver `.github/workflows/ci.yml`) para no hablar con un Supabase real en la generación estática. Si `shouldUseMocks()` lanza o devuelve siempre `false` en production, el build de CI se rompe. El fail-fast es al arrancar el servidor (`register`), no en el render/build.
- Tests vitest de esa función: producción sin env de Supabase lanza; producción con `NEXT_PUBLIC_USE_MOCKS=true` lanza; producción con env de Supabase y mocks=false no lanza; fuera de producción no lanza aunque falten env. También el caso de `KIE_WEBHOOK_SECRET` / `LOG_HASH_SALT` ausentes en prod.
- Build de CI: las env dummy actuales del job `frontend` son:
  ```
  NEXT_PUBLIC_SUPABASE_URL: https://placeholder.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY: dummy-anon-key
  NEXT_PUBLIC_APP_URL: http://localhost:3000
  NEXT_PUBLIC_USE_MOCKS: "true"
  ```
  Verifica el build con exactamente esas variables (`npm run build` en `apps/web`). Solo toca `.github/workflows/ci.yml` si el build falla de verdad (p.ej. si `register()` llega a ejecutarse en el build y exige `KIE_WEBHOOK_SECRET` o `LOG_HASH_SALT`): en ese caso añade solo dummies imprescindibles, sin quitar `NEXT_PUBLIC_USE_MOCKS=true` del job salvo que sea estrictamente necesario y entonces solo en el step de Build, no en tsc/vitest.

## Verificación (obligatoria, en apps/web)

1. `npx tsc --noEmit`
2. `npx vitest run` (hoy hay 212 tests en main; los nuevos tienen que pasar; no rompas los existentes)
3. `npm run lint` — no empeorar la baseline (4 errores, 8 warnings). No hace falta arreglar esos 4.
4. `npm run build` con las env dummy de CI (arriba).
5. Commit claro (uno o pocos commits; no incluyas el prompt de docs, ya está en main). `git push -u origin fix/kie-webhook-auth-and-mocks-failfast` (push normal, NUNCA `--force`).
6. `gh pr create --base main --title 'fix: autenticar webhook de kie y fail-fast de mocks en prod' --body '...'` El body debe listar:
   - el esquema del token (HMAC-SHA256 de generationId, query params, timingSafeEqual, sin migración);
   - que la respuesta ya no revela si el taskId existe;
   - rate limit in-memory y su limitación serverless;
   - fail-fast en `instrumentation.ts`;
   - la nueva variable `KIE_WEBHOOK_SECRET` (hay que añadirla al checklist de deploy);
   - verificación (tsc, vitest, lint, build con env dummy).
7. No mergees. Al final reporta: URL/número del PR, sha HEAD, resultados de tsc/vitest/lint/build, si tocaste ci.yml o alguna migración, y cualquier desviación.

PROHIBIDO: force-push, merge, capturas, imprimir tokens, editar 0001–0016, branding/landing, tocar otros worktrees, abrir más de esta rama/PR.
