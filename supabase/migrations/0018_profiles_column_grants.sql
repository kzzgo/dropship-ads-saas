-- 0018: grants de UPDATE por columna en profiles + revoke de escritura en catálogo/sistema +
-- default privileges. Idempotente. NO depende de 0017 (no hace GRANT/REVOKE sobre generations,
-- shopify_stores, user_api_keys ni subscriptions, ni asume que existen).
--
-- Por qué: Supabase concede ALL a anon/authenticated en tablas de public. RLS limita FILAS, no columnas:
-- hoy el dueño de un perfil puede hacer UPDATE de profiles.plan/email/id/created_at. Antes de Stripe o de
-- cualquier gating por plan eso es una escalada trivial. Se pasa a grants por columna.
--
-- Qué concede:
--   * profiles: authenticated conserva SELECT (RLS profiles_select_own) y recibe UPDATE solo en
--     username, display_name, bio, website, store_url, socials, avatar_path, onboarded_at
--     (las 8 que escribe la app: lib/data/profile.ts y api/onboarding/complete). updated_at lo fija el
--     trigger handle_updated_at (no cuenta como columna del UPDATE del cliente). Las policies no se tocan.
--   * INSERT de profiles: lo hace handle_new_user() (SECURITY DEFINER, trigger on_auth_user_created);
--     el cliente no inserta, así que no se concede INSERT.
--   * service_role: GRANT explícito en profiles y en las tablas de sistema.
-- Qué revoca:
--   * profiles: INSERT/UPDATE/DELETE a anon, authenticated (antes del grant por columna) y SELECT a anon.
--   * Catálogo (ads, ad_snapshots, ad_scores, ads_search[vista], plan_limits, usage_counters):
--     INSERT/UPDATE/DELETE (+TRUNCATE en tablas) a anon, authenticated.
--     SELECT: se revoca a anon en ads, ad_snapshots, ad_scores, ads_search y usage_counters (ninguna ruta
--     pública/sin sesión las lee con el cliente anon; todo pasa por sesión authenticated). plan_limits
--     SIGUE siendo público para anon. authenticated conserva SELECT en todas.
--     usage_counters solo se escribe en consume_quota (SECURITY DEFINER); el cliente de usuario no la escribe.
--   * Sistema (jobs, proxies, scrape_jobs, stripe_events): REVOKE ALL a anon, authenticated.
--   * Datos de usuario (collections, saved_ads, presets, preset_files): REVOKE ALL a anon;
--     authenticated conserva lo que tiene (RLS limita al dueño).
--   * Default privileges: tablas NUEVAS en public ya no heredan INSERT/UPDATE/DELETE para
--     anon/authenticated (SELECT sí puede heredarse).
--
-- IMPORTANTE para migraciones futuras: toda tabla nueva que el cliente deba escribir tiene que hacer
-- GRANT INSERT/UPDATE/DELETE explícito a authenticated (y a service_role si aplica); ya no llega por defecto.

-- (a) profiles -------------------------------------------------------------------------------------
revoke insert, update, delete on table public.profiles from anon, authenticated;
revoke select on table public.profiles from anon;
grant update (username, display_name, bio, website, store_url, socials, avatar_path, onboarded_at)
  on public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

do $$
declare
  r record;
  rel regclass;
begin
  -- (b) catálogo: tablas y vista (SELECT intacto)
  for r in select * from (values
      ('ads'), ('ad_snapshots'), ('ad_scores'), ('ads_search'), ('plan_limits'), ('usage_counters')
    ) v(name)
  loop
    rel := to_regclass('public.' || r.name);
    if rel is null then continue; end if;
    execute format('revoke insert, update, delete on %s from anon, authenticated', rel);
    if (select relkind from pg_class where oid = rel) in ('r', 'p') then
      execute format('revoke truncate on %s from anon, authenticated', rel);
    end if;
    -- SELECT de anon fuera (vista incluida), salvo plan_limits que es público
    if r.name <> 'plan_limits' then
      execute format('revoke select on %s from anon', rel);
    end if;
  end loop;

  -- (c) sistema: sin acceso para roles de API; service_role explícito
  for r in select * from (values ('jobs'), ('proxies'), ('scrape_jobs'), ('stripe_events')) v(name)
  loop
    rel := to_regclass('public.' || r.name);
    if rel is null then continue; end if;
    execute format('revoke all on table %s from anon, authenticated', rel);
    execute format('grant select, insert, update, delete on table %s to service_role', rel);
  end loop;

  -- (d) datos de usuario: anon fuera; authenticated se queda como está
  for r in select * from (values ('collections'), ('saved_ads'), ('presets'), ('preset_files')) v(name)
  loop
    rel := to_regclass('public.' || r.name);
    if rel is null then continue; end if;
    execute format('revoke all on table %s from anon', rel);
  end loop;
end $$;

-- (e) default privileges (tablas futuras): rol que aplica la migración y postgres
alter default privileges in schema public
  revoke insert, update, delete on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke insert, update, delete on tables from anon, authenticated;
