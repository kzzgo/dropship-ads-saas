# Backend 13 · citext al schema `extensions`

> Rama `fix/db-citext-extensions` desde main. Motivo: el advisor de Supabase avisa de "extension in public". La 0011 crea `citext` en `public`.

## Tareas
1. **Nueva migración** `supabase/migrations/0012_citext_to_extensions.sql`, idempotente:
   - `create schema if not exists extensions;`
   - Dentro de un bloque `do $$ … $$`, consulta `pg_extension` y `pg_namespace`. Si `citext` existe en otro schema que no sea `extensions`, ejecuta `alter extension citext set schema extensions;`. Si no existe, ejecuta `create extension if not exists citext with schema extensions;`. Si ya está en `extensions`, no hace nada.
   - Al final, verifica con `pg_extension` que `citext` está en `extensions` y, si no, lanza `raise exception`.
   - `grant usage on schema extensions to anon, authenticated, service_role;`, con `if not exists` lógico donde aplique.
2. **profiles.username:** la columna, su índice o constraint único y el check de formato tienen que seguir funcionando. `alter extension set schema` mueve el tipo y la columna lo conserva por OID. Revisa que ninguna expresión del check o del índice dependa de `public.citext` por nombre. Si alguna depende, recréala de forma idempotente.
3. **Funciones con `search_path = ''`:** busca en `supabase/migrations/*.sql` y en `schema.sql` las funciones que usen `citext`, ya sea en casts, tipos o parámetros. Si alguna lo usa, cualifícalo como `extensions.citext` con `create or replace`, dentro de la 0012.
4. **0011:** cambia `create extension if not exists citext;` por `create extension if not exists citext with schema extensions;`, precedido de `create schema if not exists extensions;`. La columna debe usar `extensions.citext` para que las instalaciones nuevas no lo creen en public. Añade un comentario que remita a la 0012.
5. **schema.sql:** aplica el mismo cambio de la 0011 en su bloque, añade el contenido de la 0012 al final y actualiza la cabecera a 0001..0012.
6. Si existe un test de migraciones, añade el caso. Si no existe, no lo crees.

## Aceptación
- Postgres local limpio con los stubs de auth y storage: 0001→0012 aplican, y volver a ejecutar 0011 y 0012 no da error.
- Tras aplicarlas, `citext` está en `extensions` y en `profiles`, `'Ana' = 'ana'` sigue dando true.
- Un insert duplicado de `username` que solo cambia en mayúsculas sigue fallando por unicidad.
- typecheck, test y build en verde, y lint sin errores nuevos.
- Haz commit solo de lo que cambies. No hagas push.
