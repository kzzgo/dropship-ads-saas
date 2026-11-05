# Backend 15 · Tabla `advertisers` (0014)

> Rama `feat/advertisers-table` desde main. Hoy `src/lib/data/advertisers.ts` agrega `ads_search` por `page_id` en JS (hasta 5000 filas), lo que no escala. Archivos: `supabase/schema.sql`, `supabase/migrations/`, `workers/src/{db.py,worker.py,models.py}`, `apps/web/src/lib/data/advertisers.ts`, `src/app/(app)/ads/**`, las páginas de anunciante y `src/types/index.ts`.

## Decisión de diseño
La preferencia es una **tabla** `public.advertisers` mantenida por una función upsert o refresh (las vistas materializadas no admiten RLS). Elige tabla o vista materializada y **justifica** la elección en un comentario de cabecera de la migración y en tu resumen. Si eliges tabla, hazlo así:

## Tareas
1. **`supabase/migrations/0014_advertisers.sql`** (idempotente; añádela al final de `schema.sql` y sube la cabecera a 0001..0014):
   - **Tabla** `public.advertisers`:
     - `id bigserial pk`;
     - `platform text not null default 'meta'`;
     - `page_id text not null`, con `unique (platform, page_id)`;
     - `name text`, `avatar_url text`, `country text`;
     - `ads_count int not null default 0` y `active_ads_count int not null default 0`;
     - `first_seen timestamptz` y `last_seen timestamptz`;
     - `updated_at timestamptz not null default now()`.
   - **Índices**:
     - `(last_seen desc)`;
     - `(active_ads_count desc)`;
     - el que necesite la búsqueda por nombre (por ejemplo `lower(name)` o trigram, solo si `pg_trgm` ya existe; no añadas extensiones).
   - **RLS**: enable. Policy `advertisers_read` `for select to authenticated using (true)`. Sin policies de escritura: solo escribe `service_role`, que bypassa RLS. `grant select` a authenticated; revoca insert/update/delete a anon y authenticated.
   - **Función** `public.refresh_advertisers(p_page_ids text[] default null) returns int`, `language sql` o plpgsql, `security definer`, `set search_path = ''`, con todo cualificado (`public.ads`, `public.advertisers`).
     - Recalcula desde `public.ads` agrupando por `(platform, page_id)`:
       - `name`: el advertiser del ad más reciente;
       - `country`: el país más frecuente o el primero de `countries`, a tu criterio, documentado;
       - `ads_count` y `active_ads_count` (`is_active`);
       - `first_seen` = `min(first_seen)` y `last_seen` = `max(last_seen)`.
     - Hace upsert `on conflict (platform, page_id)`.
     - Con `p_page_ids` solo recalcula esos; con null, todos.
     - Devuelve las filas afectadas.
     - `revoke execute … from public, anon, authenticated; grant execute … to service_role`.
   - **`avatar_url`**: si `ads` no tiene un campo fiable, déjalo null y **no lo sobrescribas** con null en el upsert (`coalesce(excluded.avatar_url, advertisers.avatar_url)`).
   - **Backfill**: `select public.refresh_advertisers();` al final de la migración.
   - **Policies**: si alguna usa `auth.uid()`, que sea `(select auth.uid())`. Funciones con `search_path = ''`.
2. **Worker**: tras el upsert de ads de un job, llama a `refresh_advertisers` con los `page_id` afectados, en la misma transacción o justo después, para mantener los contadores. Desactivar ads (is_active=false) también tiene que refrescar sus page_ids. Escribe tests en pytest con la fake o con las fixtures de BD que ya existan (SQL generado y page_ids pasados).
3. **Web**:
   - `listAdvertisers` y `getAdvertiserById` leen de `advertisers` (cliente de servidor, RLS) cuando no hay mocks. Elimina la agregación en JS sobre `ads_search`.
   - Mapea al tipo `Advertiser` existente. Para `id`, decide entre `page_id` y el id numérico según cómo enlazan hoy las páginas; no rompas los enlaces.
   - En /ads, lo que muestre o filtre anunciantes debe venir de la tabla.
   - El mapper y la query van en `lib/data/advertisers.ts`, con tests en vitest (mapper y query builder con un cliente fake).
4. Sin cambios de UI salvo los imprescindibles. No toques el copy.

## Aceptación
- Postgres local limpio con los stubs de auth y storage: 0001→0014 aplican y volver a ejecutar la 0014 no da error. Tras insertar ads de prueba, `refresh_advertisers()` deja los contadores correctos.
- typecheck, test y build en verde; pytest de workers en verde; lint sin errores nuevos; grep de marca vacío.
- Haz commit solo de lo que cambies. No hagas push.
