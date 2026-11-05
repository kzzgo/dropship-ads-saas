-- Fase 1: AI ad generator — presets + generations.
-- Defaults de modelo viven en apps/web/lib/ai/models.ts / env, NO aquí.
-- Keys Claude/kie: user_api_keys + apps/web/lib/crypto.ts (migración 0001).

-- ---------------------------------------------------------------------------
-- presets (.md + frontmatter YAML → jsonb)
-- ---------------------------------------------------------------------------
create table if not exists public.presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  -- Canonical frontmatter: type, style, name, params (+ extras allowed)
  frontmatter jsonb not null default '{}'::jsonb,
  -- Full markdown body (without frontmatter fence)
  content text not null default '',
  source_filename text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists presets_user_id_idx on public.presets (user_id);
create index if not exists presets_user_created_idx on public.presets (user_id, created_at desc);

drop trigger if exists presets_updated_at on public.presets;
create trigger presets_updated_at
  before update on public.presets
  for each row execute function public.handle_updated_at();

alter table public.presets enable row level security;

drop policy if exists "presets_select_own" on public.presets;
create policy "presets_select_own"
  on public.presets for select
  using (auth.uid() = user_id);

drop policy if exists "presets_insert_own" on public.presets;
create policy "presets_insert_own"
  on public.presets for insert
  with check (auth.uid() = user_id);

drop policy if exists "presets_update_own" on public.presets;
create policy "presets_update_own"
  on public.presets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "presets_delete_own" on public.presets;
create policy "presets_delete_own"
  on public.presets for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- preset_files (multi-file packs; single .md also gets one row)
-- ---------------------------------------------------------------------------
create table if not exists public.preset_files (
  id uuid primary key default gen_random_uuid(),
  preset_id uuid not null references public.presets (id) on delete cascade,
  path text not null,
  content_md text not null default '',
  created_at timestamptz not null default now(),
  unique (preset_id, path)
);

create index if not exists preset_files_preset_id_idx on public.preset_files (preset_id);

alter table public.preset_files enable row level security;

-- Access via parent preset ownership
drop policy if exists "preset_files_select_own" on public.preset_files;
create policy "preset_files_select_own"
  on public.preset_files for select
  using (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "preset_files_insert_own" on public.preset_files;
create policy "preset_files_insert_own"
  on public.preset_files for insert
  with check (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "preset_files_update_own" on public.preset_files;
create policy "preset_files_update_own"
  on public.preset_files for update
  using (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "preset_files_delete_own" on public.preset_files;
create policy "preset_files_delete_own"
  on public.preset_files for delete
  using (
    exists (
      select 1 from public.presets p
      where p.id = preset_id and p.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- generations (async runs; poll/callback updates status)
-- status mirrors kie.ai recordInfo: waiting|queuing|generating|success|fail
-- ---------------------------------------------------------------------------
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  preset_id uuid references public.presets (id) on delete set null,
  kind text not null check (kind in ('static', 'video')),
  provider text not null default 'kie',
  model text not null,
  status text not null default 'waiting'
    check (status in ('waiting', 'queuing', 'generating', 'success', 'fail')),
  kie_task_id text,
  credits_consumed numeric,
  input jsonb not null default '{}'::jsonb,
  -- Claude tool-calling plan / raw traces (no secrets)
  claude_plan jsonb,
  -- { storage_paths: [], result_urls: [] } — prefer storage_paths after success copy
  outputs jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists generations_user_created_idx
  on public.generations (user_id, created_at desc);
create index if not exists generations_status_idx
  on public.generations (status)
  where status not in ('success', 'fail');
create index if not exists generations_kie_task_id_idx
  on public.generations (kie_task_id)
  where kie_task_id is not null;

drop trigger if exists generations_updated_at on public.generations;
create trigger generations_updated_at
  before update on public.generations
  for each row execute function public.handle_updated_at();

alter table public.generations enable row level security;

drop policy if exists "generations_select_own" on public.generations;
create policy "generations_select_own"
  on public.generations for select
  using (auth.uid() = user_id);

drop policy if exists "generations_insert_own" on public.generations;
create policy "generations_insert_own"
  on public.generations for insert
  with check (auth.uid() = user_id);

drop policy if exists "generations_update_own" on public.generations;
create policy "generations_update_own"
  on public.generations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "generations_delete_own" on public.generations;
create policy "generations_delete_own"
  on public.generations for delete
  using (auth.uid() = user_id);

-- Storage buckets (run via dashboard or supabase CLI if not exist):
--   presets (optional), generations (public read via signed URLs preferred)
-- Application copies kie resultUrls into Storage on status=success (14-day TTL on kie).
