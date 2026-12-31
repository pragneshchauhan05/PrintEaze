-- PrintEase Phase 5: Row Level Security (RLS) Policies
-- Ensures strict shop-level isolation and zero public access to private documents.

-- Helper functions (SECURITY DEFINER so policies avoid recursive lookups)
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'SUPER_ADMIN' and is_active = true
  );
$$;

create or replace function public.owns_shop(target_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.shops
    where id = target_shop_id and owner_id = auth.uid()
  );
$$;

-- Enable RLS on every table
alter table public.users enable row level security;
alter table public.shops enable row level security;
alter table public.shop_qr enable row level security;
alter table public.agent_devices enable row level security;
alter table public.printers enable row level security;
alter table public.print_jobs enable row level security;
alter table public.print_files enable row level security;
alter table public.print_settings enable row level security;
alter table public.print_logs enable row level security;

-- users
create policy "Users can view own profile" on public.users
  for select using (id = auth.uid() or public.is_super_admin());
create policy "Super admins manage users" on public.users
  for all using (public.is_super_admin());

-- shops
create policy "Shop owners view own shop" on public.shops
  for select using (owner_id = auth.uid() or public.is_super_admin());
create policy "Shop owners update own shop" on public.shops
  for update using (owner_id = auth.uid() or public.is_super_admin());
create policy "Super admins manage shops" on public.shops
  for all using (public.is_super_admin());

-- shop_qr
create policy "Shop owners manage own QR" on public.shop_qr
  for all using (public.owns_shop(shop_id) or public.is_super_admin());

-- agent_devices
create policy "Shop owners view own agents" on public.agent_devices
  for select using (public.owns_shop(shop_id) or public.is_super_admin());
create policy "Super admins manage agents" on public.agent_devices
  for all using (public.is_super_admin());

-- printers
create policy "Shop owners manage own printers" on public.printers
  for all using (public.owns_shop(shop_id) or public.is_super_admin());

-- print_jobs (NO anonymous list access; customers track via backend/RPC using tracking_token)
create policy "Shop owners view own jobs" on public.print_jobs
  for select using (public.owns_shop(shop_id) or public.is_super_admin());
create policy "Shop owners update own jobs" on public.print_jobs
  for update using (public.owns_shop(shop_id) or public.is_super_admin());

-- print_files
create policy "Shop owners view own job files" on public.print_files
  for select using (
    exists (
      select 1 from public.print_jobs j
      where j.id = print_files.job_id
        and (public.owns_shop(j.shop_id) or public.is_super_admin())
    )
  );

-- print_settings
create policy "Shop owners view own job settings" on public.print_settings
  for select using (
    exists (
      select 1 from public.print_jobs j
      where j.id = print_settings.job_id
        and (public.owns_shop(j.shop_id) or public.is_super_admin())
    )
  );

-- print_logs
create policy "Shop owners view own job logs" on public.print_logs
  for select using (
    exists (
      select 1 from public.print_jobs j
      where j.id = print_logs.job_id
        and (public.owns_shop(j.shop_id) or public.is_super_admin())
    )
  );

-- Customer tracking RPC: requires exact unguessable tracking_token
create or replace function public.get_job_status_by_token(p_tracking_token text)
returns table (
  job_code text,
  status text,
  error_message text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select j.job_code, j.status, j.error_message, j.created_at, j.updated_at
  from public.print_jobs j
  where j.tracking_token = p_tracking_token
  limit 1;
$$;
