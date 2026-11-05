# 12 — Perfil de usuario + business card de cristal + avatares

> Una sola sesión de Claude Code (la lanza el CTO). Rama: `feat/user-profile` desde `origin/main`.
> Reglas comunes: `docs/prompts/designer/00-README.md` (Next 16: lee `apps/web/AGENTS.md` y `node_modules/next/dist/docs/`; `params`/`searchParams` son Promises; cero hex en JSX/TSX; tokens v3 B/N; verde metálico solo en `variant="action"`; copy en español, **WinSignal** con S mayúscula).

## 1. Migración `supabase/migrations/0011_profiles_card_avatars.sql` (idempotente)
Añádela también al final de `supabase/schema.sql` (cabecera → `0001..0011`). No edites migraciones anteriores.
- `create extension if not exists citext;`
- En `public.profiles`, solo si no existen (`add column if not exists`):
  - `username citext` único (índice único parcial o constraint) con check `username ~ '^[a-z0-9_]{3,30}$'`;
  - `display_name` (ya existe en 0001: no la dupliques), `bio text` con check `char_length(bio) <= 280`, `website text`, `store_url text`;
  - `socials jsonb not null default '{}'` (claves `instagram`, `tiktok`, `x`, `youtube`; check `jsonb_typeof(socials) = 'object'`);
  - `avatar_path text`.
  - Usa `do $$ … $$` o `drop constraint if exists` para que reejecutar no falle.
- Policies de `profiles` que crees o recrees: siempre con `(select auth.uid())` (ver 0010).
- Storage: bucket `avatars` **público** (la business card se comparte; lectura pública de avatares) vía `insert into storage.buckets (id, name, public) values ('avatars','avatars', true) on conflict (id) do nothing` (+ `file_size_limit` 2 MB y `allowed_mime_types` image/png, image/jpeg, image/webp si las columnas existen en Supabase).
- Policies en `storage.objects` (drop if exists + create), bucket `avatars`:
  - `select`: pública (`to public`) para `bucket_id = 'avatars'`;
  - `insert` / `update` / `delete`: `to authenticated`, `bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text`.
- Debe aplicar sin errores sobre 0001–0010 en un Postgres limpio con stubs mínimos de `auth` y `storage` (el CTO lo valida aparte).

## 2. Datos y API
- `src/lib/profile/schema.ts`: esquemas **zod** (instala `zod` si no está) para username (`^[a-z0-9_]{3,30}$`, se normaliza a minúsculas), display_name (1–60), bio (≤280), website/store_url (URL http/https opcional), socials (handles opcionales, sin `@` inicial, ≤50).
- `src/lib/data/profile.ts`: `getMyProfile()` y `updateMyProfile()` contra Supabase (`profiles` del usuario con sesión), con el fallback a mocks existente (`shouldUseMocks()` de `lib/data/source.ts`).
- Route handlers (o server actions):
  - `GET /api/profile/username?u=` → `{ available: boolean }` (400 si formato inválido).
  - `PATCH /api/profile` → valida con zod (400 con errores de campo), **409 `{ code: "username_taken" }`** si el username está cogido (también si salta la unique violation `23505`).
  - Avatar: subida desde el cliente al bucket `avatars` en `<uid>/avatar-<timestamp>.<ext>`; validar tipo (png/jpeg/webp) y tamaño ≤ 2 MB **antes** de subir; guardar `avatar_path`; borrar el anterior si es posible. URL pública con `getPublicUrl`.

## 3. UI `/settings/profile`
- Formulario: avatar (preview cuadrado `object-cover`, recorte cuadrado simple o solo `object-cover`), username con comprobación de disponibilidad (debounce ~400 ms, estados disponible/cogido/inválido), display name, bio con contador, website, store URL, socials.
- **Business card de cristal metálica** con preview en vivo del formulario: `backdrop-blur`, borde 1 px blanco a baja opacidad, highlight superior sutil y borde con **gradiente plateado** (sin verde). Muestra avatar (o iniciales), display name, `@username`, bio, enlaces y socials. Ponla en un componente `components/profile/business-card.tsx` reutilizable.
- Botón Guardar con `variant="action"`; toasts de éxito/error; errores de campo inline (409 → "Ese usuario ya está cogido").
- Enlace "Perfil" en el sidebar/menú de cuenta junto a "API keys".
- Avatar del usuario en sidebar o topbar (`avatar_path` → URL pública) con fallback de iniciales.

## 4. Tests y criterios
- Tests de los esquemas zod (casos válidos e inválidos) y del mapeo 23505 → 409 si es fácil de aislar.
- `cd apps/web && npm run typecheck && npm test && npm run build` en verde; `npm run lint` sin errores nuevos (hoy 5).
- Grep de marca vacío en `apps/web/src` y `apps/web/public`: `rg -n -i "adradar|winsignal" | rg -v WinSignal`, y sin violetas/fucsias ni lima antiguo.
- Haz commit en la rama actual solo de tus archivos. No hagas push.
