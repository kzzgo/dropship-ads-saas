Trabajas en /workspace/saas-sec, rama `fix/kie-webhook-auth-and-mocks-failfast` (PR #44, ya mergeada con origin/main; no crees otra rama ni otro PR). No mergees el PR. Sin force-push. Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, brand.ts, landing, ni migraciones. No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-docs`).

Objetivo: aplicar los cambios menores del Code Auditor sobre #44 en el MISMO PR, con un commit (o pocos) y `git push -u origin fix/kie-webhook-auth-and-mocks-failfast` (push normal, NUNCA `--force`).

Si al empezar `git status` no está limpio o la rama no incluye origin/main, PARA y reporta.

## 1) Rate limit (medium): no contar peticiones legítimas antes del auth

Hoy el webhook cuenta todas las peticiones por IP *antes* de verificar el HMAC, y si falta la IP caen en un único bucket `"unknown"` que un atacante puede agotar para bloquear a kie.

Cambia la política:
- NO cuentes las peticiones con HMAC válido en el bucket de fallos por IP.
- Cuenta solo fallos de autenticación (token ausente, mal formado o HMAC incorrecto) por IP, p.ej. clave `fail:<ip>`.
- Tras un HMAC válido puedes (y debes) limitar por `generationId` (p.ej. `ok:<generationId>`) para frenar replays de un callback válido.
- Si la IP es desconocida (`x-forwarded-for` / `x-real-ip` ausentes): aplica el límite de fallos al bucket `fail:unknown`, PERO nunca bloquees una petición con HMAC válido por culpa de ese bucket. Las válidas no se ven afectadas por el agotamiento de `unknown`.
- Orden recomendado en el POST: content-length → parseo de query + HMAC → si falla auth, rate-limit de fallos por IP (o `unknown`) y luego 401/429 → si el HMAC es válido, rate-limit por generationId (nunca por el bucket unknown) → JSON/zod → BD/sync.
- Sigue usando `apiError`. Comenta la limitación serverless (in-memory por instancia).

## 2) (low) `lib/server/rate-limit.ts`

- Tope duro de claves (p.ej. 10_000): si se supera, no crezcas el Map sin control (rechaza o evicta; documenta el criterio).
- Purga por intervalo (guarda el timestamp de la última purga; recorre el Map solo cada N segundos), no un barrido O(n) en cada request.
- Si la clave ya está limitada, NO apiles el timestamp de esa petición (no almacenes hits de requests ya rechazadas por el límite).
- Extrae lo que haga falta para poder testear cap, purga e “no guardar timestamps de ya-limitados” sin reloj de pared frágil (permite inyectar `now` si ayuda).

## 3) Separación de dominio del HMAC

Cambia la firma a `HMAC-SHA256(secret, "kie-webhook:" + generationId)` (mismo encoding hex, `timingSafeEqual`). Actualiza `signKieWebhookToken` / `verifyKieWebhookToken` y los tests. Los tokens antiguos en vuelo recibirán 401 y el poll los completa: es aceptable; menciónalo en el commit/PR.

## 4) Content-Length antes de `req.json()`

Si `Content-Length` está presente y es > ~64 KiB (65536), responde 413 con `apiError` *antes* de `req.json()`. Añade un código nuevo en `API_ERRORS`, p.ej. `payload_too_large: { status: 413, message: "Cuerpo demasiado grande" }`. Si el header falta, no rechaces solo por eso; no hace falta cambiar el resto del parseo. Test: header > 64KiB → 413 y no se llama a `req.json()` / service client.

## 5) Warn si falta `KIE_WEBHOOK_SECRET`

En `launchGeneration`, cuando no adjuntes `callBackUrl` por falta de secreto, `writeLog("warn", { event: "..." })` (mira el patrón de `log_hash_salt_missing` en `lib/server/log.ts` y los warn ya existentes en `run-generation.ts`). El log no debe incluir el secreto, ni tokens, ni URLs con token, ni valores de env.

## 6) `startup-checks.ts`: más env obligatorias en producción

Además de lo que ya exiges (`LOG_HASH_SALT`, `KIE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, y `NEXT_PUBLIC_USE_MOCKS !== "true"`), exige en producción (nombres EXACTOS del código):
- `SUPABASE_SERVICE_ROLE_KEY` (la usa `createServiceClient` en `lib/supabase/server.ts`)
- `ENCRYPTION_KEY` (la usa `lib/crypto.ts`; `ENCRYPTION_KEY_VERSION` / `ENCRYPTION_KEY_V{n}` son opcionales, no las hagas obligatorias)

Actualiza `startup-checks.test.ts` y cualquier `stubEnv` de tests (p.ej. `log-scrub.test.ts`) para que sigan pasando. Mensajes de error claros, sin valores. `shouldUseMocks()` sigue sin lanzar. No toques `ci.yml` salvo que `npm run build` con las env dummy de CI falle de verdad.

## 7) Tests (vitest), además de mantener los existentes en verde

- Token ausente → 401; no se llama a `createServiceClient` ni a `syncGenerationFromKie`.
- Token de 64 caracteres que no es hex → 401; tampoco se llama al service client.
- HMAC inválido → 401; service client no llamado.
- `launchGeneration`: con secreto y URL pública, `createKieTask` recibe un `callBackUrl` que incluye `generationId` y un token que `verifyKieWebhookToken` acepta (con el nuevo prefijo `kie-webhook:`); sin secreto, `callBackUrl` es `undefined` y se emite el warn (sin fugas). Puedes extraer un helper pequeño de construcción del callback si simplifica el test, pero cubre el comportamiento.
- Rate limiter: purga por intervalo, tope de claves, y que no guarda timestamps de peticiones ya limitadas.
- El límite solo-fallos no bloquea peticiones con HMAC válido aunque el bucket `fail:unknown` (o el de esa IP) esté agotado.
- Content-Length > 64KiB → 413.
- `assertProductionEnv` lanza en prod si falta `SUPABASE_SERVICE_ROLE_KEY` o `ENCRYPTION_KEY`; no lanza fuera de prod.

## 8) Diff del PR limpio

Tras los cambios, `gh pr diff 44 --name-only` NO debe listar `docs/prompts/frontend/17-landing-v4e.md` ni otros docs ajenos a este PR. Ese archivo ya está en main: mergear main debería sacarlo del diff; si sigue apareciendo, restaura la versión de `origin/main`. No metas el prompt 22b ni el checklist en el diff del PR.

## Verificación (en apps/web)

1. `npx tsc --noEmit`
2. `npx vitest run` (no rompas los 239+ existentes; los nuevos tienen que pasar)
3. `npm run lint` — no empeorar la baseline (4 errores, 8 warnings)
4. `npm run build` con las env dummy de CI:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_USE_MOCKS=true
   ```
5. Commit + push normal. Actualiza el body del PR con `gh pr edit 44 --body ...` (o un comentario no es necesario si editas el body) listando estos cambios, el HMAC con prefijo `kie-webhook:` (tokens viejos → 401, el poll completa) y la verificación.
6. No mergees. Reporta: sha HEAD, lista de ficheros (`gh pr diff 44 --name-only`), resultados de tsc/vitest/lint/build, desviaciones.

PROHIBIDO: force-push, merge del PR, capturas, imprimir tokens, editar migraciones, branding/landing, otros worktrees, abrir otro PR.
