-- 0010_rls_perf_and_dedupe.sql — advisors de Supabase tras 0001-0009.
--  1) auth_rls_initplan: auth.uid() → (select auth.uid()) en las políticas (se evalúa una vez por query,
--     no por fila). Mismo nombre, tabla, comando, roles, using y with check.
--  2) multiple_permissive_policies: snapshots_read / scores_read (0002) duplican exactamente a
--     ad_snapshots_read / ad_scores_read (select, authenticated, using true). Se borran las duplicadas.
--  3) Índices para FK sin índice: generations(preset_id), saved_ads(ad_id).
-- No toca políticas de service_role ni tablas sin política.

-- ---------- 1) auth_rls_initplan ----------

drop policy if exists "collections_own" on public.collections;
create policy "collections_own" on public.collections
  as permissive for all
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "generations_delete_own" on public.generations;
create policy "generations_delete_own" on public.generations
  as permissive for delete
  using (((select auth.uid()) = user_id));

drop policy if exists "generations_insert_own" on public.generations;
create policy "generations_insert_own" on public.generations
  as permissive for insert
  with check (((select auth.uid()) = user_id));

drop policy if exists "generations_select_own" on public.generations;
create policy "generations_select_own" on public.generations
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "generations_update_own" on public.generations;
create policy "generations_update_own" on public.generations
  as permissive for update
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "preset_files_delete_own" on public.preset_files;
create policy "preset_files_delete_own" on public.preset_files
  as permissive for delete
  using ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "preset_files_insert_own" on public.preset_files;
create policy "preset_files_insert_own" on public.preset_files
  as permissive for insert
  with check ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "preset_files_select_own" on public.preset_files;
create policy "preset_files_select_own" on public.preset_files
  as permissive for select
  using ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "preset_files_update_own" on public.preset_files;
create policy "preset_files_update_own" on public.preset_files
  as permissive for update
  using ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))))
  with check ((EXISTS ( SELECT 1
   FROM public.presets p
  WHERE ((p.id = preset_files.preset_id) AND (p.user_id = (select auth.uid()))))));

drop policy if exists "presets_delete_own" on public.presets;
create policy "presets_delete_own" on public.presets
  as permissive for delete
  using (((select auth.uid()) = user_id));

drop policy if exists "presets_insert_own" on public.presets;
create policy "presets_insert_own" on public.presets
  as permissive for insert
  with check (((select auth.uid()) = user_id));

drop policy if exists "presets_select_own" on public.presets;
create policy "presets_select_own" on public.presets
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "presets_update_own" on public.presets;
create policy "presets_update_own" on public.presets
  as permissive for update
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  as permissive for select
  using (((select auth.uid()) = id));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  as permissive for update
  using (((select auth.uid()) = id))
  with check (((select auth.uid()) = id));

drop policy if exists "saved_ads_own" on public.saved_ads;
create policy "saved_ads_own" on public.saved_ads
  as permissive for all
  using (((select auth.uid()) = user_id))
  with check ((((select auth.uid()) = user_id) AND ((collection_id IS NULL) OR (EXISTS ( SELECT 1
   FROM public.collections c
  WHERE ((c.id = saved_ads.collection_id) AND (c.user_id = (select auth.uid()))))))));

drop policy if exists "shopify_stores_delete_own" on public.shopify_stores;
create policy "shopify_stores_delete_own" on public.shopify_stores
  as permissive for delete
  to authenticated
  using (((select auth.uid()) = user_id));

drop policy if exists "shopify_stores_insert_own" on public.shopify_stores;
create policy "shopify_stores_insert_own" on public.shopify_stores
  as permissive for insert
  to authenticated
  with check (((select auth.uid()) = user_id));

drop policy if exists "shopify_stores_select_own" on public.shopify_stores;
create policy "shopify_stores_select_own" on public.shopify_stores
  as permissive for select
  to authenticated
  using (((select auth.uid()) = user_id));

drop policy if exists "shopify_stores_update_own" on public.shopify_stores;
create policy "shopify_stores_update_own" on public.shopify_stores
  as permissive for update
  to authenticated
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "usage_read_own" on public.usage_counters;
create policy "usage_read_own" on public.usage_counters
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_delete_own" on public.user_api_keys;
create policy "user_api_keys_delete_own" on public.user_api_keys
  as permissive for delete
  using (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_insert_own" on public.user_api_keys;
create policy "user_api_keys_insert_own" on public.user_api_keys
  as permissive for insert
  with check (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_select_own" on public.user_api_keys;
create policy "user_api_keys_select_own" on public.user_api_keys
  as permissive for select
  using (((select auth.uid()) = user_id));

drop policy if exists "user_api_keys_update_own" on public.user_api_keys;
create policy "user_api_keys_update_own" on public.user_api_keys
  as permissive for update
  using (((select auth.uid()) = user_id))
  with check (((select auth.uid()) = user_id));

-- ---------- 2) políticas duplicadas ----------
drop policy if exists snapshots_read on public.ad_snapshots;
drop policy if exists scores_read on public.ad_scores;

-- ---------- 3) índices de FK ----------
create index if not exists generations_preset_id_idx on public.generations (preset_id);
create index if not exists saved_ads_ad_id_idx on public.saved_ads (ad_id);
