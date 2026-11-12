Trabajas en /workspace/saas-rls. La rama `fix/rls-sensitive-tables` (PR #45) ya está checked out, HEAD actual `dce3ace`. Quédate en esa rama; no crees otra. No toques otros worktrees (`/workspace/saas-mvp`, `/workspace/saas-landing-v4`, `/workspace/saas-sec`, `/workspace/saas-docs`).

Objetivo: resolver el conflicto con main (por eso el CI de `pull_request` no disparó en `dce3ace`) y aplicar los flecos del auditor, en esta misma rama/PR. NO mergees el PR. Sin force-push. Sin rebase. Sin capturas. No imprimas tokens ni secretos. No toques branding, logos, brand.ts, landing, ni migraciones 0001–0016. No abras un PR nuevo.

---

## 1) Merge de origin/main y resolver el conflicto (obligatorio, primero)

El PR está CONFLICTING en `docs/DEPLOY-CHECKLIST.md` (`b36f187` en main vs `dce3ace` en la rama). Eso impidió que CI/RLS corrieran en el último push.

```
git fetch origin
git merge origin/main
```

Merge **normal** (crea un merge commit si hace falta). PROHIBIDO rebase y PROHIBIDO `--force`.

Conflicto esperado solo en `docs/DEPLOY-CHECKLIST.md`. Resolución:
- **Quédate el bloque de main** (ítems de orden de la 0017, follow-up 0018 de `profiles`, follow-up de revoke en tablas de catálogo/sistema, follow-up de RLS de `presets`/`jobs`).
- **Añade solo la info nueva de la rama** que main no tiene:
  - en el ítem de la 0017: el bucket `generations` (privado, **50 MB**, MIME `png/jpeg/webp/mp4/webm`, **una sola policy SELECT own** por prefijo `<uid>/`, sin INSERT/UPDATE/DELETE para `authenticated`; la app sube y firma con service_role);
  - marca **[x]** los tests RLS de 2 usuarios ya cubiertos (`generations`, `shopify_stores`, `user_api_keys`, `subscriptions`, `profiles`) y que `rls.yml` corre en push a `main` y en PRs que toquen esas rutas.
- En la lista de paths de `rls.yml` del checklist: **pon la coma que falta** entre `` `apps/web/src/lib/data/**` `` y `` `apps/web/src/app/api/**` `` (en la rama quedó `lib/data/**` `app/api/**` pegados). **Quita duplicados** (no dejes el follow-up de `presets`/`jobs` dos veces; el de main basta, o un solo ítem pendiente).
- **Añade una nota** (solo en esta rama, no hace falta tocar main): el límite global de subida del proyecto Supabase **pisa** el tope de 50 MB del bucket; hay que subir ese límite del proyecto si se quieren vídeos grandes.

No reescribas el resto del checklist. Completa el merge (`git add` + `git commit` de merge si git no lo cierra solo).

## 2) (prioridad media) Content-Type al subir a Storage

`apps/web/src/lib/ai/storage.ts` (~22, 26) usa el `Content-Type` del CDN tal cual (`res.headers.get("content-type") ?? "application/octet-stream"`) en el `upload`. El bucket `generations` ahora solo acepta `image/png`, `image/jpeg`, `image/webp`, `video/mp4`, `video/webm`. Si kie sirve `application/octet-stream`, `image/jpg`, o un tipo con parámetros (`image/png; charset=...`, `video/mp4; codecs=...`), el upload falla y el poll de `syncGenerationFromKie` (`run-generation.ts` ~178-183) relanza `copyResultsToStorage` una y otra vez (re-descarga infinita), porque la generación no pasa a `fail`.

Arreglo:
- Extrae un helper puro (p.ej. `resolveUploadContentType(header: string | null, url: string): string | null`) y úsalo en `copyResultsToStorage` para el `contentType` del `upload` y, si hace falta, para la extensión.
- Normaliza el header: recorta parámetros (`;...`), trim, minúsculas; mapea `image/jpg` → `image/jpeg`.
- Si tras normalizar no está en el mapa cerrado `{png, jpeg, webp, mp4, webm}`, deriva el tipo por la extensión de la URL (misma lista; `.jpg` / `.jpeg` → `image/jpeg`).
- Si no encaja (p.ej. `application/octet-stream` sin extensión conocida, o `text/html`): **no subas**. Lanza un error tipado o devuelve un fallo claro.
- En `syncGenerationFromKie`, captura ese caso y marca la generación como **`fail`** con un **código estable** nuevo en `lib/ai/error-codes.ts` (`GENERATION_ERROR_MESSAGES`, texto en **español**, p.ej. `unsupported_media_type`: «El archivo generado no tiene un tipo de medio compatible.»). Pon `finished_at`. Así el poll se detiene. No dejes el error crudo de Storage/CDN en `generations.error`.
- `guessExt` puede reutilizar el mismo mapa (coherente: `.jpg` de archivo, `image/jpeg` al subir).

Tests vitest (amplía `apps/web/tests/storage-paths.test.ts` o un archivo vecino; el helper puro cubre las reglas):
- `image/png`, `image/jpeg`, `image/webp`, `video/mp4`, `video/webm` se conservan;
- `image/png; charset=binary` / `video/mp4; codecs=avc1` → tipo base;
- `image/jpg` → `image/jpeg`;
- `application/octet-stream` (o header ausente) + URL `.../file.png` (o `.jpg`) → `image/png` / `image/jpeg`;
- tipo o extensión fuera de la lista → `null` / error, no se llama a `upload`;
- al fallar el tipo, `syncGenerationFromKie` (o el camino que elijas, con mocks) deja `status: "fail"`, el código nuevo y `finished_at`, y no reintenta el upload.

## 3) (prioridad baja) `generator-form.tsx`

En el input de nombre de producto (~línea 41) añade `maxLength={200}` (el zod de `product_name` ya tiene `.max(200)`).

Si llega un 400 `validation_failed` con `fields.product_name`, hay que mostrar el error (hoy `GeneratorErrors` solo tiene `"product_url" | "format"`, y el campo no pinta alerta). Añade `"product_name"` a `GeneratorErrors` y muestra el mensaje bajo el input, igual que `product_url` (`aria-invalid` / `role="alert"`). `generator-client.tsx` ya hace `setFieldErrs(j.fields ?? {})` en el 400; con el tipo ampliado basta.

## 4) (prioridad baja) Cap explícito de `body.source_ad_id`

En `runs/route.ts` ~61 se hace `...(typeof body.source_ad_id === "string" ? { source_ad_id: body.source_ad_id } : {})` **después** de `runInputExtrasSchema`, así que un `source_ad_id` largo en el body (no en `input`) sortea el `.max(100)` del esquema. Valida de forma explícita: si viene, debe ser string de **máx. 100**; si no, `apiError("validation_failed", log, { fields: { source_ad_id: ... } })` 400 y no insertes. Puedes reutilizar el mismo tope del esquema. Amplía el test de `generator-fields.test.ts` (el de 17 KB ya cubre el tope de 16 KB; añade uno de `source_ad_id` con 101 caracteres en el body → 400, sin INSERT).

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
5. Suite RLS en local: DB temporal vacía, `workers/tests/rls/apply_migrations.sh`, `RLS_REQUIRED=1 python -m pytest -q tests/test_rls.py`. Postgres 18 en `/workspace/.tools/postgresql-18.6.1-x86_64-unknown-linux-gnu/bin`; postgres en `127.0.0.1:54329` solo para `createdb`/`dropdb` de una base desechable (no escribas en una que no hayas creado tú).
6. Commit(s) claros: el merge commit (si lo hay) + el de los flecos, o un commit posterior al merge. No incluyas el prompt de docs (23c va a main por separado). `git push origin fix/rls-sensitive-tables` (push **normal**, NUNCA `--force`, NUNCA `--force-with-lease`).
7. No hace falta `gh pr create`. Opcional: `gh pr edit 45` para mencionar el merge y el arreglo del Content-Type. No mergees el PR.

Al final reporta: sha HEAD, que `git merge` se hizo sin rebase, cómo quedó el checklist, resultados de tsc/vitest/lint/build/RLS, tests nuevos, y cualquier desviación.

PROHIBIDO: force-push, rebase, mergear el PR, capturas, imprimir tokens, editar 0001–0016, branding/landing, tocar otros worktrees, abrir otra rama/PR.
