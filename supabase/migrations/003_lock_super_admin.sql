-- Enforce that ONLY pragneshc517@gmail.com can ever hold the SUPER_ADMIN role.
create or replace function public.enforce_single_super_admin()
returns trigger
language plpgsql
as $$
begin
  if new.role = 'SUPER_ADMIN' and lower(new.email) <> 'pragneshc517@gmail.com' then
    raise exception 'Only pragneshc517@gmail.com is allowed to have the SUPER_ADMIN role.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_single_super_admin on public.users;

create trigger trg_enforce_single_super_admin
  before insert or update on public.users
  for each row execute function public.enforce_single_super_admin();
