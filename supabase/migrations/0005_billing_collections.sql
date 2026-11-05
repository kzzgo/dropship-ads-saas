-- 0005 — Billing (Stripe) + gating + colecciones. Tenancy por user_id (alineado con 0001).
alter table public.subscriptions add column if not exists stripe_price_id text;
alter table public.subscriptions add column if not exists cancel_at_period_end boolean not null default false;
create unique index if not exists subscriptions_stripe_sub_uidx on public.subscriptions (stripe_subscription_id);
create unique index if not exists subscriptions_stripe_cus_uidx on public.subscriptions (stripe_customer_id);
alter table public.subscriptions drop constraint if exists subscriptions_plan_check;
alter table public.subscriptions add constraint subscriptions_plan_check check (plan in ('free','starter','pro'));

create table if not exists public.stripe_events (          -- idempotencia webhooks
  id text primary key, type text not null,
  received_at timestamptz not null default now(), processed_at timestamptz
);
alter table public.stripe_events enable row level security;   -- sin políticas: solo service_role

create table if not exists public.plan_limits (
  plan text primary key check (plan in ('free','starter','pro')),
  searches_per_day int not null, saved_ads_max int not null,
  generations_per_month int not null, shopify_stores int not null
);
insert into public.plan_limits values
  ('free',20,50,0,0),('starter',200,500,50,1),('pro',2000,5000,500,3)
on conflict (plan) do nothing;
alter table public.plan_limits enable row level security;
drop policy if exists plan_limits_read on public.plan_limits;
create policy plan_limits_read on public.plan_limits for select using (true);

create table if not exists public.usage_counters (
  user_id uuid not null references public.profiles(id) on delete cascade,
  metric text not null check (metric in ('searches','generations')),
  period_start date not null, count int not null default 0,
  primary key (user_id, metric, period_start)
);
alter table public.usage_counters enable row level security;
drop policy if exists usage_read_own on public.usage_counters;
create policy usage_read_own on public.usage_counters for select using (auth.uid() = user_id);

-- Incremento atómico + chequeo de límite (llamar desde API con service_role)
create or replace function public.consume_quota(p_user uuid, p_metric text, p_period date, p_limit int)
returns boolean language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into usage_counters(user_id, metric, period_start, count) values (p_user, p_metric, p_period, 1)
  on conflict (user_id, metric, period_start) do update set count = usage_counters.count + 1
  returning count into c;
  if c > p_limit then
    update usage_counters set count = count - 1 where user_id = p_user and metric = p_metric and period_start = p_period;
    return false;
  end if;
  return true;
end $$;
revoke all on function public.consume_quota(uuid,text,date,int) from public, anon, authenticated;

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null, created_at timestamptz not null default now()
);
create table if not exists public.saved_ads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  ad_id bigint not null references public.ads(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  note text, created_at timestamptz not null default now(),
  unique (user_id, ad_id)
);
create index if not exists saved_ads_user_idx on public.saved_ads (user_id, created_at desc);
alter table public.collections enable row level security;
alter table public.saved_ads enable row level security;
drop policy if exists collections_own on public.collections;
create policy collections_own on public.collections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists saved_ads_own on public.saved_ads;
create policy saved_ads_own on public.saved_ads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
