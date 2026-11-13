Trabajas en /workspace/saas-grants. Crea y deja checked out la rama `fix/profiles-column-grants` desde `origin/main` (HEAD de main al escribir este prompt: `8724edf`; si el worktree ya está en esa rama, no crees otra). No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-sec`, `/workspace/saas-rls`, `/workspace/saas-docs`).

Objetivo: migración **0018** con grants de UPDATE por columna en `profiles`, revoke de escritura en catálogo/sistema, default privileges para tablas futuras, y tests RLS. Abre un PR contra main. NO mergees. Sin force-push. Sin rebase sobre otras PRs. Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, `brand.ts`, `BRAND_NAME`, `public/brand`, `favicon.svg`, `pulse-mark-mono.svg`, ni landing. No edites migraciones ya aplicadas 0001–0016. No uses timestamps de `supabase migration new`: el repo numera a mano.

Contexto (auditoría del Code Auditor, 13 nov). #43, #44 y #45 siguen abiertos y NO están en main: no los rebasees ni tomes código de esos worktrees salvo lectura puntual del helper `_denied` (ver §5). **#45 trae `0017_rls_sensitive_hardening.sql` y aún no está mergeado.** Esta migración DEBE llamarse `supabase/migrations/0018_profiles_column_grants.sql` y **no puede depender de 0017** (tiene que aplicar limpia sobre main actual, que termina en 0016). Verifica que el SQL no choca con 0017 (puedes leer `/workspace/saas-rls/supabase/migrations/0017_rls_sensitive_hardening.sql` en solo lectura): 0017 toca `generations`, `shopify_stores`, `user_api_keys`, `subscriptions` y el bucket `generations`. 0018 no debe GRANT ni REVOKE sobre esas tablas, ni deshacer esos cambios, ni asumir que existen.

No hay cambios de código de la app. No hace falta un orden de deploy: tras el merge, K2 Jr. aplica 0018 a mano en staging ECOM (y luego prod). El PR debe ir después de #45 o, como mínimo, sin conflicto de SQL con 0017.

---

## 1) Verificaciones previas (obligatorias, documenta el resultado en el PR)

Haz `rg` antes de escribir SQL:

1. Columnas que escribe la app en `profiles` (rutas reales; el brief a veces omite `src/`):
   - `apps/web/src/lib/data/profile.ts` (~75-91): `updateMyProfile` hace UPDATE de `username`, `display_name`, `bio`, `website`, `store_url`, `socials` y, si viene, `avatar_path`.
   - `apps/web/src/app/api/onboarding/complete/route.ts` (~35): UPDATE de `onboarded_at`.
   - Confirma que son **exactamente esas 8** y que ningún otro archivo del cliente/usuario escribe otras columnas (`plan`, `email`, `id`, `created_at`, `updated_at`, …). `updated_at` lo pone el trigger `handle_updated_at` (BEFORE UPDATE, no SECURITY DEFINER): el GRANT por columna se comprueba sobre las columnas del `UPDATE` del cliente, no sobre `NEW.updated_at` del trigger; los updates de las 8 columnas deben seguir funcionando.
2. El INSERT de `profiles` lo hace el trigger `on_auth_user_created` → `public.handle_new_user()` (`0001_auth_keys.sql`), **SECURITY DEFINER**. El cliente autenticado no inserta. No hace falta GRANT INSERT a `authenticated`.
3. `usage_counters`: la única escritura está en `public.consume_quota` (`0005_billing_collections.sql`), SECURITY DEFINER, con `REVOKE ALL` de la función a `public, anon, authenticated`. En `apps/web` y `workers` solo hay comentarios en `account.ts`, no `.from("usage_counters")`. **Si confirmas que el cliente de usuario no escribe esa tabla, revoca su escritura.** Si descubres una escritura real con el cliente de usuario, **no la revokes**, reportalo en el PR y para esa tabla.
4. Tablas/vistas que existen hoy en main (todas están): `ads`, `ad_snapshots`, `ad_scores`, vista `ads_search` (0008/0013), `plan_limits`, `usage_counters`, `jobs`, `proxies`, `scrape_jobs`, `stripe_events`, `collections`, `saved_ads`, `presets`, `preset_files`. `ads_search` es **VIEW**, no tabla: no le apliques `TRUNCATE`; revoca escritura (INSERT/UPDATE/DELETE) y conserva `GRANT SELECT` a `authenticated`.

---

## 2) Migración `supabase/migrations/0018_profiles_column_grants.sql`

Idempotente (REVOKE/GRANT y `IF EXISTS` / bloques `DO $$` si una tabla o vista no existe). Header SQL que documente:

- Qué concede y qué revoca, y por qué (el dueño no debe poder cambiar `plan`/`email`/`id`/`created_at` antes de Stripe o de gating por plan).
- Que **no depende de 0017**.
- Que cada migración futura debe `GRANT` de forma explícita los privilegios de escritura que necesite: `ALTER DEFAULT PRIVILEGES` deja de dar INSERT/UPDATE/DELETE a `anon`/`authenticated` en tablas nuevas del schema `public`.

Contenido:

### (a) `profiles`

- `REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM anon, authenticated;`
- Conserva el SELECT que ya tiene `authenticated` (no hagas `REVOKE ALL`; el dueño tiene que seguir leyendo su fila, `profile.ts` hace `.select(...)`).
- `GRANT UPDATE (username, display_name, bio, website, store_url, socials, avatar_path, onboarded_at) ON public.profiles TO authenticated;`
- No toques las policies `profiles_select_own` / `profiles_update_own` (siguen haciendo falta para el UPDATE de esas 8 columnas y el SELECT).
- `GRANT` explícito de lo necesario a `service_role` si no lo tiene (no asumas que los default privileges bastan), sin quitarle nada.

### (b) Catálogo: `ads`, `ad_snapshots`, `ad_scores`, `ads_search`, `plan_limits`, `usage_counters`

- Revocar INSERT/UPDATE/DELETE y, en las que sean tablas, también TRUNCATE, a `anon` y `authenticated`.
- Conserva `GRANT SELECT` a `authenticated` donde ya lo hay (catálogo compartido / `ads_search` / `plan_limits` / `usage_counters` de solo lectura). No des SELECT a `anon` si no lo tenía.
- `ads_search` es vista: trata la como vista.

### (c) Sistema: `jobs`, `proxies`, `scrape_jobs`, `stripe_events`

- `REVOKE ALL` a `anon` y `authenticated`, solo si la tabla existe.
- GRANT explícito a `service_role` para que el worker/backend no se quede sin acceso.

### (d) Datos de usuario: `collections`, `saved_ads`, `presets`, `preset_files`

- `REVOKE ALL` a `anon` (el SELECT/escritura de `authenticated` se queda; RLS ya limita al dueño).
- No revokes escritura a `authenticated` en estas tablas.

### (e) Default privileges

Sigue el estilo de 0016 (`alter default privileges in schema public revoke ...`) y, además, `FOR ROLE postgres` como pidió el auditor:

```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE INSERT, UPDATE, DELETE ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE INSERT, UPDATE, DELETE ON TABLES FROM anon, authenticated;
```

El stub de CI (`workers/tests/rls/supabase_stub.sql`) hace `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;` (sin `FOR ROLE`, aplica al rol que corre el stub, `postgres`). 0016 ya revoca TRUNCATE. 0018 debe dejar de heredar escritura (INSERT/UPDATE/DELETE) en tablas **nuevas** creadas por `postgres`. SELECT puede seguir heredándose. Documenta en el header que las migraciones futuras tienen que conceder escritura de forma explícita.

No toques funciones, sequences ni schemas ajenos a este alcance. No cambies `rls.yml` (ya existe en main y se disparará porque este PR toca `supabase/migrations/**` y `workers/tests/test_rls.py`). No copies el `rls.yml` de #45.

---

## 3) Tests en `workers/tests/test_rls.py`

Usa el helper `_denied` del estilo de #45 (aún no está en main). **Añádelo en este archivo** si no existe, con esta firma exacta para que el merge posterior con #45 sea fácil de resolver:

```python
def _denied(conn, role, uid, sql, params=()):
    with As(conn, role, uid) as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute(sql, params)
```

Puedes leer `/workspace/saas-rls/workers/tests/test_rls.py` solo para copiar ese helper. No copies el resto de tests de #45 (dependen de 0017 y de fixtures que no están en main). No edites ese worktree. Pon los tests nuevos de 0018 en una sección claramente marcada al final del archivo (`# ---- 0018 profiles column grants ----`) para reducir el roce con #45, que también añade tests al final.

Casos obligatorios (rol `authenticated` con claim `sub`, y `anon` donde se indica). El dueño es el usuario A del fixture `env` (su `profiles` ya lo crea `handle_new_user` al insertar `auth.users`):

- authenticated **no puede** cambiar `plan`, `email`, `id` ni `created_at` de su propia fila (debe ser `InsufficientPrivilege` / `_denied`, no un no-op de RLS).
- El dueño **sí puede** cambiar `display_name`, `bio` y `onboarded_at` de su fila (rowcount 1; verifica el valor después, fuera de la transacción `As` o con una conexión/rol con permiso).
- `information_schema.column_privileges` de `authenticated` en `public.profiles` con `UPDATE` es **exactamente** esas 8 columnas (ni más ni menos).
- Catálogo (`ads`, `ad_snapshots`, `ad_scores`, `ads_search`, `plan_limits`, `usage_counters`) y sistema (`jobs`, `proxies`, `scrape_jobs`, `stripe_events`): ni `anon` ni `authenticated` tienen privilegios de escritura (INSERT/UPDATE/DELETE; TRUNCATE en tablas). Puedes comprobarlo con `information_schema.role_table_grants` y/o con un `_denied` al ejecutar el SQL.
- Una tabla nueva creada **después** de aplicar 0018 (como rol `postgres`, p.ej. `public._rls_0018_priv_probe`) **no hereda** INSERT/UPDATE/DELETE ni TRUNCATE para `anon` ni `authenticated`. Créala en el test, aserta, y bórrala en un `finally`. No la dejes en el schema.

No rompas los tests existentes (advertisers, collections, saved_ads, truncate de 0016).

---

## 4) Checklist de deploy

En `docs/DEPLOY-CHECKLIST.md`, edición mínima:

- El ítem «Follow-up 0018» pasa a describir lo que cubre este PR (grants de las 8 columnas en `profiles` + revoke de escritura en catálogo/sistema + default privileges) y que, tras el merge, hay que aplicar a mano `0018_profiles_column_grants.sql` en staging ECOM y luego en prod (no se aplica sola). **No hay orden de deploy** respecto al código de la app (este PR no cambia la app).
- El follow-up suelto de revocar GRANT por defecto en catálogo/sistema (línea siguiente) se une a este ítem si queda redundante; no lo dejes duplicado.
- No toques el ítem de orden de la 0017 ni el follow-up de RLS de `presets`/`jobs` (sigue pendiente).

---

## 5) Verificación (obligatoria)

Env dummy de CI (job `frontend`):

```
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCKS=true
```

1. `npx tsc --noEmit` en `apps/web`.
2. `npx vitest run` (no deberías tocar frontend; no rompas los existentes).
3. `npm run lint` — no empeorar la baseline (4 errores, 8 warnings).
4. `npm run build` con esas env (recomendado, es lo que corre CI).
5. `python -m pytest -q` en `workers`.
6. Suite RLS en local, **el mismo método que `rls.yml`** (el de main; #45 aún no está mergeado): DB temporal vacía, `workers/tests/rls/apply_migrations.sh "$RLS_TEST_DATABASE_URL"`, luego `RLS_TEST_DATABASE_URL=... RLS_REQUIRED=1 python -m pytest -q tests/test_rls.py` desde `workers`. Binarios de Postgres 18 en `/workspace/.tools/postgresql-18.6.1-x86_64-unknown-linux-gnu/bin`; hay un postgres en `127.0.0.1:54329` que puedes usar solo para `createdb`/`dropdb` de una base desechable (NO escribas en una base que no hayas creado tú). Valida también que 0018 es idempotente (aplicar el archivo dos veces en esa DB de prueba).
7. Commit(s) claros. No incluyas este prompt (ya va a main por separado). `git push -u origin fix/profiles-column-grants` (push **normal**, NUNCA `--force`, NUNCA `--force-with-lease`).
8. `gh pr create --base main --title 'fix(rls): grants de columnas en profiles y revoke de escritura en catálogo' --body '...'` El body debe dejar claro:
   - no hay cambios de código de la app y no hay orden de deploy;
   - tras el merge, aplicar 0018 a mano en ECOM (y luego prod);
   - esta PR debe ir **después de #45** o, como mínimo, el SQL de 0018 no conflictúa con 0017 (sí puede haber roce en `test_rls.py` / checklist al mergear: explícalo si lo hay);
   - resumen de (a)–(e), resultado de la verificación de `usage_counters`, las 8 columnas, y que el INSERT de profiles sigue en el trigger SECURITY DEFINER;
   - tests añadidos y resultados de tsc / vitest / pytest / suite RLS local.

No mergees. Al final reporta: URL/número del PR, sha HEAD, resultados de tsc/vitest/lint/build/pytest/RLS, el SQL de 0018, la lista de grants finales relevantes, cualquier desviación respecto a este brief y por qué.

PROHIBIDO: force-push, rebase, mergear el PR, capturas, imprimir tokens, editar 0001–0016, branding/landing, tocar otros worktrees, abrir más de esta rama/PR, depender de 0017, numerar la migración como 0017.
