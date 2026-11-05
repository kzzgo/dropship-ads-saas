-- 0007_shopify_stores_align.sql
-- Alinea shopify_stores con el resto del monorepo (sin editar 0004, que pudo aplicarse):
--  * user_id -> public.profiles(id) en vez de auth.users(id)
--  * trigger updated_at con public.handle_updated_at() (en vez de set_updated_at)

alter table public.shopify_stores
  drop constraint if exists shopify_stores_user_id_fkey;
alter table public.shopify_stores
  add constraint shopify_stores_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

drop trigger if exists shopify_stores_set_updated_at on public.shopify_stores;
create trigger shopify_stores_set_updated_at
  before update on public.shopify_stores
  for each row execute function public.handle_updated_at();
