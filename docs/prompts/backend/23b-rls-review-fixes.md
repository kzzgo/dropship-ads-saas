Trabajas en /workspace/saas-rls. La rama `fix/rls-sensitive-tables` (PR #45) ya está checked out, HEAD actual `df3a7b4`. Quédate en esa rama; no crees otra. No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-sec`, `/workspace/saas-docs`).

Objetivo: aplicar los cambios menores de la revisión del Code Auditor al PR #45, en esta misma rama. NO mergees. Sin force-push. Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, brand.ts, landing, ni migraciones 0001–0016. **0017 todavía no está aplicada en ningún entorno: editar `supabase/migrations/0017_rls_sensitive_hardening.sql` es correcto e idempotente** (DROP POLICY IF EXISTS, etc.). No abras un PR nuevo: un commit (o pocos) encima de `df3a7b4` y `git push -u origin fix/rls-sensitive-tables` (push normal).

---

## 1) 0017 storage — solo SELECT, más límites del bucket (antes del merge)

La app sube al bucket `generations` con `createServiceClient()` (`apps/web/src/lib/ai/storage.ts` `copyResultsToStorage`). Las policies de INSERT/UPDATE/DELETE para `authenticated` sobran y no deben quedar.

En el bloque `DO` de storage de 0017:
- **DROP** (if exists) `generations_objects_insert_own`, `generations_objects_update_own` y `generations_objects_delete_own`. No las vuelvas a crear.
- **Mantén solo** `generations_objects_select_own` (SELECT, `to authenticated`, `bucket_id = 'generations'` y `(storage.foldername(name))[1] = (select auth.uid())::text`).
- El bucket sigue siendo **privado**.
- Pon `file_size_limit` y `allowed_mime_types` como hace 0011 con `avatars` (guarda la existencia de esas columnas con `information_schema`, tanto en el INSERT como en el UPDATE si el bucket ya existía). Valores:
  - `file_size_limit`: **50 MB** (`52428800` bytes) para cubrir vídeo.
  - `allowed_mime_types`: los que realmente guarda `guessExt` / `copyResultsToStorage` en `storage.ts` (hoy: `image/png`, `image/jpeg`, `image/webp`, `video/mp4`, `video/webm`). No hace falta `application/octet-stream` (es el fallback a `.bin` si el tipo no encaja; mejor que el bucket lo rechace).
  - Sigue forzando `public = false` si el bucket ya existía.
- Actualiza el comentario de cabecera de 0017 y el test de catálogo `test_generations_bucket_private_with_owner_prefix_policies` (hoy asume varias policies `generations_objects_%`): solo debe quedar la de SELECT, y puedes afirmar también `file_size_limit` / `allowed_mime_types` si el stub tiene esas columnas (las tiene).

## 2) `storage.foldername` del stub = el de Supabase real + test de la expresión

Hoy `workers/tests/rls/supabase_stub.sql` define:

```sql
create or replace function storage.foldername(name text) returns text[] language sql immutable as $$
  select string_to_array(name, '/');
$$;
```

Eso **incluye el filename**. En Supabase real, `storage.foldername` devuelve los segmentos **excepto el último** (el fichero). Definición oficial (`supabase/storage` `migrations/tenant/0002-storage-schema.sql`):

```sql
CREATE OR REPLACE FUNCTION storage.foldername(name text)
 RETURNS text[]
 LANGUAGE plpgsql
AS $function$
DECLARE
_parts text[];
BEGIN
 select string_to_array(name, '/') into _parts;
 return _parts[1:array_length(_parts,1)-1];
END
$function$;
```

Copia esa definición (o un equivalente fiel: mismo valor de retorno). Así, para `uid/gen/1.png` → `{uid,gen}` y `[1]` es `uid`; para un objeto cuyo `name` es solo `<uid>` (sin barra) → array vacío y `[1]` es NULL (la policy niega). Concede a `authenticated` lo mínimo para que la evaluación de RLS no se quede en `InsufficientPrivilege` de tabla (p.ej. `GRANT SELECT ON storage.objects TO authenticated`, o el equivalente que uses; no abras escritura de objetos a authenticated). No rompas 0011 ni el resto de la suite.

**Test de la expresión de la policy** (no solo el catálogo), en `test_rls.py`:
- Como superuser, inserta en `storage.objects` (bucket `generations`) al menos: `name = '<uidA>'` (sin barra), `name = '<uidA>/gen/1.png'`, `name = '<uidB>/gen/1.png'`.
- Como `authenticated` con `sub = A` (helper `As`): SELECT no devuelve el objeto sin barra, sí devuelve `<uidA>/gen/1.png`, no devuelve el de B.
- Limpia los objetos en el `finally` / fixture.

## 3) Cap de `body.input` en `runs/route.ts` (~50-54)

Hoy se guarda `...(body.input ?? {})` entero (cualquier clave extra acaba en `generations.input`). Cierra eso.

Preferible: **zod con claves en lista blanca** (`.strip()` / objeto estricto) de las que el tipo `CreateRunBody.input` ya documenta: `product_url`, `format`, `product_name`, `brief`, `aspect_ratio`, `resolution`, `duration`, más `source_ad_id` si se sigue fusionando desde el body. Longitudes razonables (p.ej. `product_url` ya tiene tope en `productUrlSchema`; `brief`/`product_name` con un max). Mantén el comportamiento actual: `parseGeneratorFields` para url/format, `aspect_ratio` derivado del format validado, `source_ad_id` solo si es string. **Además**, si el JSON serializado del objeto que vas a persistir supera **16 KB**, 400.

Respuesta: `apiError("validation_failed", log, …)` (400). El esquema puede vivir en `lib/ai/schemas.ts` junto a `generatorFieldsSchema`. Deja de hacer spread de `body.input` crudo.

Tests (amplía `apps/web/tests/generator-fields.test.ts` o un archivo vecino):
- input válido (`product_name`, `product_url`, `format`, `source_ad_id`) sigue en 202 y se persisten esas claves (como el test actual);
- claves extra en `input` no se guardan;
- payload enorme (p.ej. un `brief` o un input serializado > 16 KB) → 400 `validation_failed`, y no se llama al INSERT.

## 4) `rls.yml`

Añade a los paths de `pull_request`:
- `apps/web/src/app/api/**`
- `apps/web/src/lib/ai/**`

No quites los paths que ya están (`supabase/**`, `apps/web/src/lib/data/**`, `workers/tests/**`, etc.).

## 5) Checklist de la rama

`docs/DEPLOY-CHECKLIST.md` de esta rama (el de #45) hay que alinearlo:
- Deja **explícito** el orden: **desplegar PRIMERO el código de la app y DESPUÉS aplicar a mano la 0017** en staging ECOM y luego prod. Si la 0017 se aplica antes, `POST /api/generator/runs` responde **500**.
- Actualiza la descripción del bucket: policies solo SELECT own (ya no INSERT/UPDATE/DELETE).
- Follow-ups (si no están): migración **0018** con grants de UPDATE por columna en `profiles` (solo `username`, `display_name`, `bio`, `website`, `store_url`, `socials`, `avatar_path`, `onboarded_at`) antes de cualquier gating por `plan` o de Stripe; revocar INSERT/UPDATE/DELETE por defecto de `anon`/`authenticated` en tablas de catálogo/sistema (`ads`, `ad_snapshots`, `ad_scores`, `jobs`, `proxies`, `scrape_jobs`, `stripe_events`, `plan_limits`, `usage_counters`, etc.); RLS de `presets` y `jobs` (este último ya estaba).
- No hace falta mergear `origin/main` en esta rama (en main también se están documentando esos ítems por separado).

## Verificación (obligatoria)

Env dummy de CI (job `frontend`):

```
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCKS=true
```

1. `npx tsc --noEmit` en `apps/web`
2. `npx vitest run`
3. `npm run lint` — no empeorar la baseline (4 errores, 8 warnings)
4. `npm run build` con esas env
5. Suite RLS en local: DB temporal vacía, `workers/tests/rls/apply_migrations.sh`, `RLS_REQUIRED=1 python -m pytest -q tests/test_rls.py`. Postgres 18 en `/workspace/.tools/postgresql-18.6.1-x86_64-unknown-linux-gnu/bin`; hay un postgres en `127.0.0.1:54329` solo para `createdb`/`dropdb` de una base desechable (no escribas en una que no hayas creado tú). Confirma que 0017 sigue siendo idempotente (aplicar dos veces).
6. Commit claro (no incluyas el prompt de docs; 23b va a main por separado). `git push -u origin fix/rls-sensitive-tables` (NUNCA `--force`).
7. No hace falta `gh pr create` (el PR #45 ya existe). Si quieres, actualiza el body del PR con `gh pr edit 45` resumiendo estos cambios menores. No mergees.

Al final reporta: nuevo sha HEAD, resultados de tsc/vitest/lint/build/suite RLS, la sección storage final de 0017, tests añadidos, y cualquier desviación.

PROHIBIDO: force-push, merge, capturas, imprimir tokens, editar 0001–0016, branding/landing, tocar otros worktrees, abrir otro PR o rama, rebasar sobre #43 o #44.
