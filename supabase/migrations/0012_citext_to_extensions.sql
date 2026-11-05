-- 0012: mueve la extensión citext del schema public a extensions (advisor "extension in public"). Idempotente.
-- `alter extension ... set schema` conserva el tipo por OID: profiles.username, su índice único
-- y el check de formato siguen funcionando sin recrearse. Ninguna función de las migraciones usa citext.

create schema if not exists extensions;

do $$
declare
  cur_schema text;
begin
  select n.nspname into cur_schema
  from pg_extension e
  join pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'citext';

  if cur_schema is null then
    create extension if not exists citext with schema extensions;
  elsif cur_schema <> 'extensions' then
    alter extension citext set schema extensions;
  end if;

  select n.nspname into cur_schema
  from pg_extension e
  join pg_namespace n on n.oid = e.extnamespace
  where e.extname = 'citext';

  if cur_schema is distinct from 'extensions' then
    raise exception 'citext debería estar en el schema extensions (está en %)', coalesce(cur_schema, 'ninguno');
  end if;
end $$;

-- grant es idempotente por naturaleza.
grant usage on schema extensions to anon, authenticated, service_role;
