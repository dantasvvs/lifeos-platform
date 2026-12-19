-- LIFEOS — core schema
-- Every user-owned table carries user_id and is protected by RLS (owner-only).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  occupation text check (char_length(occupation) <= 120),
  plan text not null default 'free' check (plan in ('free','pro','business')),
  ai_memory_enabled boolean not null default true,
  ai_allow_devices boolean not null default true,
  ai_allow_documents boolean not null default true,
  ai_allow_diagnostics boolean not null default true,
  ai_allow_purchases boolean not null default true,
  ai_model_preference text check (char_length(ai_model_preference) <= 120),
  alert_days_before int not null default 30 check (alert_days_before between 1 and 365),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- TECH CENTER — devices (components are devices with parent_id)
-- ---------------------------------------------------------------------------
create table public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  parent_id uuid references public.devices(id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in (
    'computer','notebook','smartphone','tablet','monitor','cpu','gpu','ram','ssd','hdd',
    'motherboard','psu','peripheral','other')),
  brand text check (char_length(brand) <= 80),
  model text check (char_length(model) <= 120),
  specs jsonb not null default '{}'::jsonb,
  notes text check (char_length(notes) <= 4000),
  purchase_date date,
  purchase_price numeric(12,2) check (purchase_price >= 0),
  currency text not null default 'BRL' check (char_length(currency) = 3),
  status text not null default 'active' check (status in ('active','in_repair','stored','sold','retired')),
  condition text check (condition in ('new','excellent','good','fair','poor')),
  image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint devices_not_own_parent check (parent_id is null or parent_id <> id)
);
create index devices_user_idx on public.devices(user_id, created_at desc);
create index devices_parent_idx on public.devices(parent_id);

create table public.maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  device_id uuid not null references public.devices(id) on delete cascade,
  performed_at date not null default current_date,
  title text not null check (char_length(title) between 1 and 160),
  description text check (char_length(description) <= 4000),
  cost numeric(12,2) check (cost >= 0),
  created_at timestamptz not null default now()
);
create index maintenance_device_idx on public.maintenance_logs(device_id, performed_at desc);
create index maintenance_user_idx on public.maintenance_logs(user_id);

-- ---------------------------------------------------------------------------
-- PROTECT — documents & warranties
-- ---------------------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  device_id uuid references public.devices(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  kind text not null check (kind in ('invoice','receipt','manual','warranty','contract','other')),
  storage_path text not null,
  mime_type text,
  size_bytes bigint check (size_bytes >= 0),
  issued_at date,
  vendor text check (char_length(vendor) <= 120),
  amount numeric(12,2) check (amount >= 0),
  extracted jsonb,
  notes text check (char_length(notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index documents_user_idx on public.documents(user_id, created_at desc);
create index documents_device_idx on public.documents(device_id);

create table public.warranties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  device_id uuid references public.devices(id) on delete cascade,
  document_id uuid references public.documents(id) on delete set null,
  provider text not null check (char_length(provider) between 1 and 120),
  kind text not null default 'manufacturer' check (kind in ('manufacturer','extended','store','insurance')),
  starts_on date not null,
  ends_on date not null,
  coverage text check (char_length(coverage) <= 2000),
  contact text check (char_length(contact) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint warranty_dates check (ends_on >= starts_on)
);
create index warranties_user_idx on public.warranties(user_id, ends_on);
create index warranties_device_idx on public.warranties(device_id);

-- ---------------------------------------------------------------------------
-- SMART BUY — products, comparisons
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  category text not null,
  brand text check (char_length(brand) <= 80),
  specs jsonb not null default '{}'::jsonb,
  price numeric(12,2) check (price >= 0),
  currency text not null default 'BRL' check (char_length(currency) = 3),
  store text check (char_length(store) <= 120),
  url text check (char_length(url) <= 1000),
  data_source text not null default 'user' check (data_source in ('user','integration')),
  price_checked_at date,
  status text not null default 'considering' check (status in ('wishlist','considering','purchased','discarded')),
  priority int not null default 2 check (priority between 1 and 3),
  target_device_id uuid references public.devices(id) on delete set null,
  notes text check (char_length(notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_user_idx on public.products(user_id, created_at desc);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'BRL',
  created_at timestamptz not null default now()
);
create index budgets_user_idx on public.budgets(user_id);

create table public.comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  product_ids uuid[] not null check (cardinality(product_ids) between 2 and 4),
  weights jsonb not null default '{}'::jsonb,
  result jsonb,
  ai_summary text,
  created_at timestamptz not null default now()
);
create index comparisons_user_idx on public.comparisons(user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- TECH FIX — diagnostics
-- ---------------------------------------------------------------------------
create table public.diagnostics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  device_id uuid references public.devices(id) on delete set null,
  category text not null check (category in (
    'computer','windows','smartphone','internet','wifi','peripheral','app','game','software')),
  title text not null check (char_length(title) between 1 and 160),
  description text not null check (char_length(description) between 1 and 4000),
  status text not null default 'open' check (status in ('open','waiting_user','resolved','abandoned')),
  hypotheses jsonb not null default '[]'::jsonb,
  resolution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index diagnostics_user_idx on public.diagnostics(user_id, updated_at desc);

create table public.diagnostic_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  diagnostic_id uuid not null references public.diagnostics(id) on delete cascade,
  position int not null,
  role text not null check (role in ('assistant','user')),
  kind text not null check (kind in ('question','instruction','result','analysis','solution','note')),
  content text not null check (char_length(content) <= 8000),
  created_at timestamptz not null default now()
);
create index diag_steps_idx on public.diagnostic_steps(diagnostic_id, position);
create index diag_steps_user_idx on public.diagnostic_steps(user_id);

-- ---------------------------------------------------------------------------
-- Alerts
-- ---------------------------------------------------------------------------
create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  body text check (char_length(body) <= 2000),
  due_on date,
  source text not null default 'user' check (source in ('user','ai','system')),
  related_table text,
  related_id uuid,
  dismissed boolean not null default false,
  created_at timestamptz not null default now()
);
create index alerts_user_idx on public.alerts(user_id, dismissed, due_on);

-- ---------------------------------------------------------------------------
-- LIFEOS AI — conversations, messages, memories, usage, pending actions
-- ---------------------------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Nova conversa' check (char_length(title) <= 160),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index conversations_user_idx on public.conversations(user_id, updated_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant','tool','system')),
  content text not null default '',
  tool_calls jsonb,
  tool_name text,
  model text,
  feedback smallint check (feedback in (-1, 1)),
  created_at timestamptz not null default now()
);
create index messages_conv_idx on public.messages(conversation_id, created_at);
create index messages_user_idx on public.messages(user_id);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 500),
  source text not null default 'user' check (source in ('user','ai')),
  created_at timestamptz not null default now()
);
create index memories_user_idx on public.memories(user_id, created_at desc);

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  task text not null,
  provider text not null,
  model text not null,
  prompt_tokens int not null default 0,
  completion_tokens int not null default 0,
  success boolean not null default true,
  error text,
  created_at timestamptz not null default now()
);
create index ai_usage_user_idx on public.ai_usage(user_id, created_at desc);

create table public.ai_pending_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete cascade,
  action text not null check (action in ('update_device','create_alert')),
  payload jsonb not null,
  summary text not null,
  status text not null default 'pending' check (status in ('pending','confirmed','rejected')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index pending_actions_user_idx on public.ai_pending_actions(user_id, status);

create table public.activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  entity text not null,
  entity_id uuid,
  meta jsonb,
  created_at timestamptz not null default now()
);
create index activity_user_idx on public.activity_logs(user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create trigger t_profiles_upd before update on public.profiles for each row execute function public.set_updated_at();
create trigger t_devices_upd before update on public.devices for each row execute function public.set_updated_at();
create trigger t_documents_upd before update on public.documents for each row execute function public.set_updated_at();
create trigger t_warranties_upd before update on public.warranties for each row execute function public.set_updated_at();
create trigger t_products_upd before update on public.products for each row execute function public.set_updated_at();
create trigger t_diagnostics_upd before update on public.diagnostics for each row execute function public.set_updated_at();
create trigger t_conversations_upd before update on public.conversations for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security — owner-only on every table
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
create policy profiles_select on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy profiles_update on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

do $$
declare t text;
begin
  foreach t in array array[
    'devices','maintenance_logs','documents','warranties','products','budgets','comparisons',
    'diagnostics','diagnostic_steps','alerts','conversations','messages','memories','ai_pending_actions']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t || '_delete', t);
  end loop;
end $$;

-- Usage and activity logs: users may read their own rows; inserts only as themselves; no update/delete.
alter table public.ai_usage enable row level security;
create policy ai_usage_select on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id);
create policy ai_usage_insert on public.ai_usage for insert to authenticated with check ((select auth.uid()) = user_id);

alter table public.activity_logs enable row level security;
create policy activity_select on public.activity_logs for select to authenticated using ((select auth.uid()) = user_id);
create policy activity_insert on public.activity_logs for insert to authenticated with check ((select auth.uid()) = user_id);

-- Cross-table ownership guards: a row may only reference parents owned by the same user.
create or replace function public.assert_same_owner()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare
  ref_id uuid;
  ref_table text;
  owner uuid;
  i int := 0;
begin
  while i < tg_nargs loop
    ref_table := tg_argv[i];
    execute format('select ($1).%I', tg_argv[i+1]) into ref_id using new;
    if ref_id is not null then
      execute format('select user_id from public.%I where id = $1', ref_table) into owner using ref_id;
      if owner is null or owner <> new.user_id then
        raise exception 'referenced % not found', ref_table using errcode = '42501';
      end if;
    end if;
    i := i + 2;
  end loop;
  return new;
end $$;

create trigger g_devices before insert or update on public.devices for each row execute function public.assert_same_owner('devices','parent_id');
create trigger g_maint before insert or update on public.maintenance_logs for each row execute function public.assert_same_owner('devices','device_id');
create trigger g_docs before insert or update on public.documents for each row execute function public.assert_same_owner('devices','device_id');
create trigger g_warr before insert or update on public.warranties for each row execute function public.assert_same_owner('devices','device_id','documents','document_id');
create trigger g_prod before insert or update on public.products for each row execute function public.assert_same_owner('devices','target_device_id');
create trigger g_diag before insert or update on public.diagnostics for each row execute function public.assert_same_owner('devices','device_id');
create trigger g_steps before insert or update on public.diagnostic_steps for each row execute function public.assert_same_owner('diagnostics','diagnostic_id');
create trigger g_msgs before insert or update on public.messages for each row execute function public.assert_same_owner('conversations','conversation_id');
create trigger g_pending before insert or update on public.ai_pending_actions for each row execute function public.assert_same_owner('conversations','conversation_id');

-- ---------------------------------------------------------------------------
-- Storage — private bucket, files under <user_id>/...
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 10485760,
  array['application/pdf','image/png','image/jpeg','image/webp','text/plain'])
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('device-images', 'device-images', false, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

create policy storage_owner_select on storage.objects for select to authenticated
  using (bucket_id in ('documents','device-images') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy storage_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id in ('documents','device-images') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy storage_owner_update on storage.objects for update to authenticated
  using (bucket_id in ('documents','device-images') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy storage_owner_delete on storage.objects for delete to authenticated
  using (bucket_id in ('documents','device-images') and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Monthly AI usage counter used for plan limits.
create or replace function public.ai_requests_this_month()
returns int language sql stable security invoker set search_path = '' as $$
  select count(*)::int from public.ai_usage
  where user_id = (select auth.uid()) and created_at >= date_trunc('month', now());
$$;
