-- Owner plan (no limits) and protection of the plan column.
-- Before this migration the profiles_update policy let any signed-in user
-- change their own plan through the API. Plans are now changed only by
-- privileged database roles (SQL editor, service role, migrations).

alter table public.profiles drop constraint if exists profiles_plan_check;
alter table public.profiles
  add constraint profiles_plan_check check (plan in ('free','pro','business','owner'));

create or replace function public.protect_profile_plan()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.plan is distinct from old.plan
     and current_user in ('authenticated', 'anon') then
    raise exception 'plan can only be changed by an administrator'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists t_profiles_protect_plan on public.profiles;
create trigger t_profiles_protect_plan
  before update of plan on public.profiles
  for each row execute function public.protect_profile_plan();
