-- 0016: TRUNCATE no pasa por RLS. Supabase concede TRUNCATE a anon/authenticated por defecto,
-- así que cualquier usuario autenticado podría vaciar una tabla pública. Se revoca en todas las
-- existentes y en las futuras (default privileges del rol que aplica migraciones). Idempotente.
revoke truncate on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate on tables from anon, authenticated;
