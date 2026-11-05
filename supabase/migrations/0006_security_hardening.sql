-- 0006: fixes de los advisors de seguridad de Supabase (staging 2026-11-05)

-- handle_new_user es SECURITY DEFINER y solo debe ejecutarse como trigger, no vía /rest/v1/rpc
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- search_path fijo en las funciones de trigger
alter function public.handle_updated_at() set search_path = '';
alter function public.set_updated_at() set search_path = '';
alter function public.handle_new_user() set search_path = '';

-- handle_new_user ya cualifica public.profiles; con search_path vacío sigue funcionando.
-- jobs, proxies, scrape_jobs y stripe_events: RLS activado sin políticas a propósito (solo service_role).
