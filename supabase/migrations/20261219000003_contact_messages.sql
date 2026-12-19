-- Public contact form. Anyone may insert; nobody can read through the API.
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  subject text not null check (subject in ('suporte','comercial','seguranca','planos','outro')),
  message text not null check (char_length(message) between 10 and 4000),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy contact_insert on public.contact_messages for insert to anon, authenticated with check (true);
