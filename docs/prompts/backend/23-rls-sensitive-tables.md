Trabajas en /workspace/saas-rls. La rama `fix/rls-sensitive-tables` ya está creada desde origin/main y está checked out. No crees otra rama. No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-sec`, `/workspace/saas-docs`).

Objetivo: endurecer privilegios RLS/GRANTs de las tablas sensibles (`generations`, `shopify_stores`, `user_api_keys`) y añadir tests de 2 usuarios, más validación de prefijo en las URLs firmadas. Abre un PR contra main. NO mergees. Sin force-push. Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, brand.ts, landing, ni migraciones ya aplicadas 0001–0016. Toda la migración nueva va en `supabase/migrations/0017_rls_sensitive_hardening.sql` (idempotente). No uses timestamps de `supabase migration new`: el repo numera a mano (0001–0016).

Contexto (auditoría del Code Auditor, 12 nov; HEAD de main al crear la rama = `b45ecf2` más el commit de este prompt en docs). #43 y #44 siguen abiertos y NO están en main: no los rebasees ni tomes código de esos worktrees.

---

## 1) Escalada en `generations` + `signStoragePaths`

Problema: el dueño puede hacer UPDATE vía PostgREST de `status`, `outputs`, `kie_task_id` y `credits_consumed` (políticas de 0003:119-176 / 0010:17-37; no hay grants por columna). `apps/web/src/app/api/generator/runs/[id]/route.ts` (hoy ~35-39 y `signedUrlsFor` ~57-61) firma cualquier `outputs.storage_paths` con el service client, y `signStoragePaths` (`apps/web/src/lib/ai/storage.ts:48-58`) no valida el prefijo `<userId>/`. Eso es una escalada latente a ficheros de otro usuario (hacen falta dos UUID).

### 1.a Validar prefijo en `signStoragePaths`

Cambia la firma para exigir `userId`:

```ts
export async function signStoragePaths(
  paths: string[],
  userId: string,
  expiresInSec = 3600,
): Promise<string[]>
```

Reglas (aplica **antes** de llamar a Storage):
- Conserva solo paths que empiezan exactamente por `` `${userId}/` ``.
- Descarta cualquier path que contenga `..` (también `userId/../otro/...`), que esté vacío, o que no sea un string.
- Los descartados no se firman. Si no queda ninguno, devuelve `[]` sin llamar a `createServiceClient` / `createSignedUrls`.

Extrae un helper puro (p.ej. `ownedStoragePaths(paths, userId): string[]`) y úsalo dentro de `signStoragePaths`, para testearlo sin mock de Supabase. Actualiza el call site en `runs/[id]/route.ts` para pasar el `user.id` autenticado (equivalente a `row.user_id` tras el filtro). Busca otras llamadas con `rg` y actualízalas.

Tests vitest nuevos (p.ej. `apps/web/tests/storage-paths.test.ts`):
- path propio `<userId>/<generationId>/0.png` se conserva;
- path de otro usuario se descarta;
- `userId/../<otroUser>/file`, `../x`, `userId/foo/../bar`, vacío, no-string se descartan;
- mezcla: solo se firman/devuelven los propios (mockea `createServiceClient` si testeas `signStoragePaths` entero; el helper puro basta para las reglas);
- lista vacía → `[]` y no se llama al cliente.

### 1.b Migración 0017: privilegios de `generations` e INSERT path

Antes de decidir, haz `rg` de todos los writes a `generations` (hoy):
- `apps/web/src/app/api/generator/runs/route.ts:75` INSERT con el **cliente de usuario** (`createClient` tras `getUser`): `user_id, preset_id, kind, provider, model, status: "waiting", input`.
- El `after()` del mismo archivo (~101-104) hace UPDATE de `status, error, finished_at` también con el **cliente de usuario** si `launchGeneration` falla.
- `run-generation.ts` y el webhook de kie ya usan `createServiceClient`.
- El GET de `runs` y `runs/[id]` usan el cliente de usuario solo para SELECT (debe seguir funcionando).

**Opción recomendada (la más segura y, en la práctica, la mínima):** mover el INSERT y el UPDATE del `after()` a `createServiceClient()` *después* de `auth.getUser()` (el SELECT del preset y el GET de historial se quedan con el cliente de usuario). En 0017:
- `REVOKE INSERT, UPDATE, DELETE ON public.generations FROM anon, authenticated;`
- `GRANT SELECT` a `authenticated` (las columnas que ya lee el GET; esta tabla no tiene ciphertext).
- Deja la policy `generations_select_own`. Elimina (DROP POLICY) las de insert/update/delete, que ya no aplican al rol `authenticated`.
- `GRANT` explícito de lo necesario a `service_role` (no asumas que los default privileges bastan).
- Justificación para el PR: el fail path del `after()` ya escribe `status`/`error` con el cliente de usuario, así que el UPDATE hay que moverlo al service client sí o sí si se revoca UPDATE; una vez los writes van por service client, un GRANT de INSERT limitado por columnas sería un agujero residual (el cliente podría plantar filas). Por eso se mueven ambos writes y se revoca INSERT/UPDATE/DELETE.

No elijas el GRANT de INSERT por columnas salvo que descubras un bloqueo real. Si te desvías, explícalo en el PR.

### 1.c Bucket `generations` (storage)

0003 solo lo menciona en un comentario: ninguna migración crea el bucket ni pone policies en `storage.objects`. El stub de CI (`workers/tests/rls/supabase_stub.sql`) **sí** crea `storage.buckets`, `storage.objects` (con RLS) y `storage.foldername()` — 0011 ya inserta el bucket `avatars` y sus policies. Sigue ese patrón.

En 0017, de forma idempotente y **protegida** para el stub de CI / Postgres plano (usa `DO $$ ... IF EXISTS ... $$` si falta el schema, la tabla o alguna columna, igual que 0011 guarda `file_size_limit`):
- Crea el bucket `generations` **privado** (`public = false`) con `insert into storage.buckets ... on conflict (id) do nothing`.
- Policies en `storage.objects` limitadas al prefijo del dueño: `(storage.foldername(name))[1] = (select auth.uid())::text` y `bucket_id = 'generations'`. Sin SELECT público (no copies `avatars_select_public`). INSERT/UPDATE/DELETE/SELECT solo `to authenticated` y solo en su `<uid>/`. El service role sigue bypasseando RLS (la app sube y firma con service client).
- No rompas las policies de `avatars` de 0011.
- No hace falta forzar tests de `storage.objects` si el stub no tiene GRANTs de tabla (hoy no los tiene y 0011 tampoco los añade). Si añades un test, que no falle en el stub.

---

## 2) `shopify_stores` (riesgo medio)

0004:76-87 deja a `authenticated` hacer INSERT (`user_id, shop_domain, scopes, installed_at, uninstalled_at`) y UPDATE (`shop_domain, scopes, installed_at, uninstalled_at`) y DELETE. Un usuario puede ocupar el `shop_domain` único de otra tienda y el callback legítimo responde «taken»; también puede forjar el estado.

Verifica con `rg` que **todos los writes** ya van con service client o `upsert_shopify_store` (hoy: `api/shopify/callback/route.ts`, `api/shopify/stats/route.ts` UPDATE, `lib/shopify/webhook-handler.ts` UPDATE+DELETE). `lib/data/shopify.ts` solo hace SELECT con el cliente de usuario: ese SELECT (columnas sin ciphertext) debe seguir funcionando.

En 0017:
- `REVOKE INSERT, UPDATE, DELETE ON public.shopify_stores FROM anon, authenticated;`
- Conserva el GRANT SELECT por columnas de 0004 (sin `access_token_ciphertext` / `access_token_iv`).
- DROP de las policies de insert/update/delete; deja `shopify_stores_select_own`.
- GRANT explícito a `service_role`. No toques `upsert_shopify_store` ni la vista `shopify_stores_public` (sigue siendo SELECT).

---

## 3) `user_api_keys` (riesgo medio-bajo)

No hay revoke por columna, así que el cliente puede leer `ciphertext` e `iv` y escribir `ciphertext`, `key_version` y `provider`. `apps/web/src/lib/user-keys.ts` usa **siempre** `createServiceClient()` (get/upsert/delete/list). Verifícalo con `rg` (ningún otro archivo debe escribir esta tabla con el cliente de usuario).

En 0017, igual que 0004 hizo con el token de Shopify:
- `REVOKE ALL ON public.user_api_keys FROM anon, authenticated;`
- DROP de las policies de select/insert/update/delete (ya no aplican).
- GRANT explícito a `service_role`.
- El listado de `last4` sigue yendo por el Route Handler + service client; el cliente PostgREST no debe ver ni una columna.

---

## 4) `subscriptions`

La policy actual es solo SELECT own (0001/0010). No cambies privilegios salvo que descubras un GRANT de escritura que haya que revocar (entonces revócalo en 0017). Añade tests de que un usuario no puede INSERT ni UPDATE (ni DELETE) filas propias ni ajenas. Si el fallo es RLS (0 filas / `InsufficientPrivilege` / `42501`), acepta el que corresponda; inspira el estilo en `test_collections_cannot_update_or_delete_others`.

---

## 5) Tests de 2 usuarios en `workers/tests/test_rls.py`

Es la suite que corre `rls.yml`. Amplía el fixture o crea fixtures vecinos (como `saved`) insertando como superuser/postgres (bypass RLS) filas de A (y donde haga falta de B) en `generations`, `shopify_stores`, `user_api_keys`, `subscriptions`. `profiles` ya se crean por el trigger `handle_new_user` al insertar `auth.users`. Limpia en el `finally` (o confía en el cascade al borrar `auth.users`, pero borra lo que no cascadae, p.ej. `shopify_stores` si el FK lo exige).

Respetar constraints reales:
- `shopify_stores.shop_domain` ~ `^[a-z0-9][a-z0-9-]*\.myshopify\.com$` y UNIQUE. Ciphertext/iv pueden ser no nulos en el fixture (bytea de prueba).
- `generations.kind` in (`static`,`video`); `status` con su check; `model` not null.
- `user_api_keys.provider` in (`claude`,`kie`); `ciphertext`, `iv`, `last4` not null.

Casos obligatorios (rol `authenticated` con claim `sub`, y `anon` donde se indica), usando el helper `As` existente:

**generations**
- B no lee las filas de A (SELECT vacío).
- B no actualiza ni borra las de A (0 filas o `InsufficientPrivilege`).
- B no inserta una fila con `user_id` de A.
- El dueño A **no puede** UPDATE de columnas protegidas: `status`, `outputs`, `kie_task_id`, `credits_consumed` (tras 0017 debe ser `InsufficientPrivilege` si revocaste UPDATE).
- A no puede INSERT una fila plantando `outputs` / `status='success'` / `credits_consumed` (si revocaste INSERT: `InsufficientPrivilege`).
- anon no lee generations (0 filas o sin privilegio).

**shopify_stores**
- B no lee la tienda de A (ni `shop_domain`).
- A (authenticated) no hace INSERT (ocupación de dominio) ni UPDATE de `shop_domain` / `installed_at` / `uninstalled_at` ni DELETE — `InsufficientPrivilege`.
- A en SELECT **no** puede leer `access_token_ciphertext` ni `access_token_iv` (error de privilegio al pedir esas columnas; el SELECT de `shop_domain, uninstalled_at` de A sobre su fila sí funciona).
- anon no lee.

**user_api_keys**
- A y B (authenticated) y anon: NINGÚN privilegio. SELECT `*` o `ciphertext`/`iv`/`last4` → `InsufficientPrivilege`. INSERT/UPDATE/DELETE también. Cubrir explícitamente que authenticated no lee ciphertext.

**subscriptions**
- B no lee la de A.
- A puede SELECT la suya.
- A/B no pueden INSERT ni UPDATE ni DELETE (propia ni ajena).
- anon no lee.

**profiles**
- B no lee el perfil de A; A sí el suyo.
- B no actualiza el de A (0 filas o sin privilegio).
- A no puede cambiar el `id` de su perfil a otra persona si el esquema lo permite; si la columna no es updatable o hay check, documenta lo que el test cubre.

Amplía también `test_truncate_denied` a `generations`, `shopify_stores`, `user_api_keys`, `subscriptions` si es trivial. Actualiza el docstring del módulo (hoy dice «incl. 0016» y que el stub no cubre storage).

La migración 0017 debe poder aplicarse dos veces seguidas (idempotente). Valídalo en local.

---

## 6) `.github/workflows/rls.yml`

Hoy solo corre en `pull_request` con paths de `supabase/migrations/**`, tests RLS y el propio workflow. Cámbialo para que también corra:
- en `push` a `main`;
- en PRs que toquen `apps/web/src/lib/data/**`, `supabase/**` (no solo `migrations/`), y los tests de workers (`workers/tests/**`, además de lo que ya tiene).

Mantén `workflow_dispatch`, el service Postgres, `RLS_REQUIRED=1`, concurrency y el resto del job. Puedes quitar «(opcional)» del `name` si queda desactualizado, sin reescribir el workflow.

---

## 7) Checklist de deploy

En `docs/DEPLOY-CHECKLIST.md`, el ítem de «Tests RLS en las tablas sensibles … y `rls.yml` corriendo en push a main» pasa a hecho o a «cubierto en este PR para generations / shopify_stores / user_api_keys / subscriptions / profiles»; deja explícito si `presets` y `jobs` siguen pendientes (este PR no los endurece). Añade en la sección Supabase que, tras el merge, K2 Jr. debe aplicar la migración **0017** en el proyecto de staging ECOM (y luego en prod) — no se aplica sola.

---

## Verificación (obligatoria)

En `apps/web`, con las env dummy de CI (`.github/workflows/ci.yml` del job `frontend`):

```
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCKS=true
```

1. `npx tsc --noEmit`
2. `npx vitest run` (no rompas los existentes; añade los de `ownedStoragePaths` / `signStoragePaths`).
3. `npm run lint` — no empeorar la baseline (4 errores, 8 warnings). No hace falta arreglar esos 4.
4. `npm run build` con esas env dummy.
5. `python -m pytest -q` en `workers`. Además, si hay Postgres usable, crea una DB **temporal y vacía**, corre `workers/tests/rls/apply_migrations.sh`, y ejecuta la suite RLS (`RLS_TEST_DATABASE_URL=... RLS_REQUIRED=1 python -m pytest -q tests/test_rls.py`). Binarios de Postgres 18 en `/workspace/.tools/postgresql-18.6.1-x86_64-unknown-linux-gnu/bin`; hay un postgres escuchando en `127.0.0.1:54329` que puedes usar solo para `createdb`/`dropdb` de una base desechable (NO escribas en una base que no hayas creado tú). Si no puedes levantar Postgres, dilo en el PR y confía en el job `rls` de CI.
6. Valida que 0017 es idempotente (aplicar dos veces en esa DB de prueba).
7. Commit claro (uno o pocos; no incluyas el prompt de docs, ya está en main). `git push -u origin fix/rls-sensitive-tables` (push normal, NUNCA `--force`).
8. `gh pr create --base main --title 'fix(rls): endurecer generations, shopify_stores y user_api_keys + tests de 2 usuarios' --body '...'` El body debe listar:
   - el contenido/intención de la migración **0017** y que K2 Jr. tiene que aplicarla en staging ECOM después del merge;
   - la decisión de diseño del INSERT/UPDATE de `generations` (service client vs grants por columna) y por qué;
   - la validación de prefijo en `signStoragePaths`;
   - el bucket privado `generations` y cómo queda protegido en el stub de CI;
   - los revokes de `shopify_stores` y `user_api_keys`;
   - los tests añadidos (vitest + pytest 2 usuarios);
   - el cambio de `rls.yml` (push a main + paths);
   - verificación (tsc, vitest, lint, build con env dummy, pytest / suite RLS local si corrió).

No mergees. Al final reporta: URL/número del PR, sha HEAD, resultados de tsc/vitest/lint/build/pytest, si corriste la suite RLS en local, el SQL completo de 0017, las decisiones de diseño, y cualquier desviación o problema.

PROHIBIDO: force-push, merge, capturas, imprimir tokens, editar 0001–0016, branding/landing, tocar otros worktrees, abrir más de esta rama/PR, rebasar sobre #43 o #44.
