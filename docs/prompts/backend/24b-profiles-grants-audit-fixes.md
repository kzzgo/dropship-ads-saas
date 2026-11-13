Trabajas en /workspace/saas-grants. La rama `fix/profiles-column-grants` (PR #46) ya está checked out, HEAD actual `fd0f62b`. Quédate en esa rama; no crees otra. No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-sec`, `/workspace/saas-rls`, `/workspace/saas-docs`).

Objetivo: aplicar los cambios menores del Code Auditor sobre #46, en esta misma rama/PR. El PR no está mergeado, así que puedes editar `supabase/migrations/0018_profiles_column_grants.sql` in situ (no crees una 0019). NO mergees el PR. Sin force-push. Sin rebase. **No hagas `git merge origin/main`** (se hará después de que se mergee #45). Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, `brand.ts`, `BRAND_NAME`, `public/brand`, `favicon.svg`, `pulse-mark-mono.svg`, ni landing. No edites migraciones 0001–0016. No abras un PR nuevo.

---

## (a) Revocar SELECT de `anon` en la 0018

Hoy 0018 deja SELECT de `anon` en catálogo/profiles si venía de los default privileges. El auditor pide revocar también el SELECT de `anon` en:

- `profiles`
- `ads`
- `ad_snapshots`
- `ad_scores`
- `ads_search` (es VIEW)
- `usage_counters`

**`plan_limits` sigue siendo público:** no le revokes el SELECT a `anon`.

Antes de revocar, comprueba con `rg` que ninguna ruta pública o sin sesión lee esas tablas con el cliente anon. Revisa como mínimo:

- landing / `(marketing)`
- páginas públicas, `middleware`, layouts raíz
- perfiles públicos por username (si existiera alguna ruta tipo `/u/[username]` o `.from("profiles")` sin sesión)
- `apps/web/src/lib/data/*`, `apps/web/src/app/**`, `middleware.ts`

Si alguna de esas tablas **sí** se lee con el cliente anon en una ruta pública, **no revokes el SELECT de esa tabla**, explícalo en el cuerpo del PR y sigue con el resto. Si ninguna lo hace, añade en 0018 (idempotente, con la misma guarda `to_regclass` / bloque `DO` que ya usas, y tratando `ads_search` como vista):

```sql
REVOKE SELECT ON ... FROM anon;
```

solo para las tablas/vistas de la lista de arriba (excepto las que hayas tenido que dejar fuera, y excepto `plan_limits`). Actualiza el header de 0018 para documentarlo. Conserva SELECT de `authenticated` donde ya lo tiene.

No toques el resto de (a)–(e) salvo lo necesario para este revoke.

---

## (b) Tests nuevos en `workers/tests/test_rls.py`

Amplía la sección `# ---- 0018 profiles column grants ----`:

- `service_role` **sí puede** hacer `UPDATE` de `profiles.plan` (de la fila del usuario A; rowcount 1; verifica el valor, y deja la fila como estaba o usa una transacción que reviertas).
- `service_role` **sí puede** acceder a `jobs` (al menos un `SELECT` que no falle por privilegio; un `INSERT`/`UPDATE` también vale si es más claro, respetando constraints y revirtiendo).
- `anon` **no tiene SELECT** en las tablas/vistas a las que hayas revocado el SELECT en (a). Cubre tanto `information_schema.role_table_grants` / `column_privileges` (grantee `anon`, privilege `SELECT` = vacío) como un `_denied` al hacer `SELECT` (debe ser `InsufficientPrivilege`). No exijas esto sobre `plan_limits` (sigue público) ni sobre una tabla que hayas dejado fuera en (a).

No rompas los tests existentes. El helper `_denied` ya está en el archivo; reutilízalo (misma firma).

---

## (c) Checklist

En `docs/DEPLOY-CHECKLIST.md`, en la línea del ítem 0018, añade una nota: **antes de prod, revisar `pg_default_acl` en staging ECOM**. `FOR ROLE postgres` sobra si las migraciones las aplica `postgres`, y no cubre los permisos por defecto de `supabase_admin`. No reescribas el resto del ítem ni toques el de la 0017 ni el follow-up de `presets`/`jobs`.

---

## Verificación (obligatoria)

Env dummy de CI (job `frontend`):

```
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCKS=true
```

1. `npx tsc --noEmit` en `apps/web`.
2. `npx vitest run`.
3. `npm run lint` — no empeorar la baseline (4 errores, 8 warnings).
4. `npm run build` con esas env (recomendado).
5. `python -m pytest -q` en `workers`.
6. Suite RLS en local, el mismo método que `rls.yml` de main: DB temporal vacía, `workers/tests/rls/apply_migrations.sh "$RLS_TEST_DATABASE_URL"`, luego `RLS_TEST_DATABASE_URL=... RLS_REQUIRED=1 python -m pytest -q tests/test_rls.py` desde `workers`. Binarios de Postgres 18 en `/workspace/.tools/postgresql-18.6.1-x86_64-unknown-linux-gnu/bin`; postgres en `127.0.0.1:54329` solo para `createdb`/`dropdb` de una base desechable (NO escribas en una base que no hayas creado tú). Valida que 0018 sigue siendo idempotente (aplicar el archivo dos veces).
7. Commit claro de los flecos. No incluyas este prompt (24b va a main por separado). `git push origin fix/profiles-column-grants` (push **normal**, NUNCA `--force`, NUNCA `--force-with-lease`).
8. Actualiza el cuerpo del PR #46 (`gh pr edit 46`) para mencionar: el revoke de SELECT a `anon` (y si alguna tabla se quedó fuera, cuál y por qué); los tests nuevos; la nota de `pg_default_acl` / `supabase_admin`; que sigue sin haber cambios de app ni orden de deploy; y que no se ha mergeado main (se hará después de #45). No mergees.

Al final reporta: sha HEAD, tablas a las que se revocó SELECT de anon y si alguna se quedó fuera y por qué, resultados de tsc/vitest/lint/build/pytest/RLS (cuántos tests pasan), y cualquier desviación.

PROHIBIDO: force-push, rebase, `git merge origin/main`, mergear el PR, capturas, imprimir tokens, editar 0001–0016, branding/landing, tocar otros worktrees, abrir otra rama/PR, crear una migración 0019.
