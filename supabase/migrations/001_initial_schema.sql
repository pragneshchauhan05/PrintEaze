-- PrintEase Phase 5: Initial Normalized Database Schema
-- Compatible with Supabase PostgreSQL (Free Tier)

create extension if not exists pgcrypto;

-- Trigger helper to keep updated_at current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. users (extends auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('SHOP_OWNER', 'SUPER_ADMIN')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- 2. shops
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete restrict,
  shop_code text not null unique,
  name text not null,
  logo_url text,
  address text,
  is_active boolean not null default true,
  retention_hours integer not null default 24 check (retention_hours >= 1 and retention_hours <= 168),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shops_owner_id on public.shops(owner_id);
create index if not exists idx_shops_code on public.shops(shop_code);

create trigger trg_shops_updated_at
  before update on public.shops
  for each row execute function public.set_updated_at();

-- 3. shop_qr
create table if not exists public.shop_qr (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  qr_url text not null,
  version integer not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shop_qr_shop_id on public.shop_qr(shop_id);

create trigger trg_shop_qr_updated_at
  before update on public.shop_qr
  for each row execute function public.set_updated_at();

-- 4. agent_devices
create table if not exists public.agent_devices (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  device_name text not null,
  token_hash text not null unique,
  os_version text,
  app_version text,
  status text not null default 'OFFLINE' check (status in ('ONLINE', 'OFFLINE')),
  last_heartbeat_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_agent_devices_shop_id on public.agent_devices(shop_id);

create trigger trg_agent_devices_updated_at
  before update on public.agent_devices
  for each row execute function public.set_updated_at();

-- 5. printers
create table if not exists public.printers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  agent_device_id uuid references public.agent_devices(id) on delete set null,
  printer_name text not null,
  system_name text not null,
  is_default boolean not null default false,
  is_online boolean not null default false,
  capabilities_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (shop_id, system_name)
);

create index if not exists idx_printers_shop_id on public.printers(shop_id);

create trigger trg_printers_updated_at
  before update on public.printers
  for each row execute function public.set_updated_at();

-- 6. print_jobs
create table if not exists public.print_jobs (
  id uuid primary key default gen_random_uuid(),
  job_code text not null unique,
  shop_id uuid not null references public.shops(id) on delete cascade,
  printer_id uuid references public.printers(id) on delete set null,
  tracking_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  idempotency_key text,
  customer_label text,
  status text not null default 'PENDING' check (
    status in (
      'PENDING',
      'QUEUED',
      'SUBMITTED_TO_OS',
      'PRINTING',
      'COMPLETED',
      'FAILED',
      'CANCELLED',
      'UNKNOWN_NEEDS_VERIFICATION'
    )
  ),
  locked_by_agent_id uuid references public.agent_devices(id) on delete set null,
  locked_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (shop_id, idempotency_key)
);

create index if not exists idx_print_jobs_shop_status on public.print_jobs(shop_id, status);
create index if not exists idx_print_jobs_tracking_token on public.print_jobs(tracking_token);
create index if not exists idx_print_jobs_created_at on public.print_jobs(created_at desc);

create trigger trg_print_jobs_updated_at
  before update on public.print_jobs
  for each row execute function public.set_updated_at();

-- 7. print_files
create table if not exists public.print_files (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references public.print_jobs(id) on delete cascade,
  storage_path text not null,
  original_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  page_count integer,
  sha256_hash text,
  expires_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_print_files_expires_at on public.print_files(expires_at) where deleted_at is null;

create trigger trg_print_files_updated_at
  before update on public.print_files
  for each row execute function public.set_updated_at();

-- 8. print_settings
create table if not exists public.print_settings (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references public.print_jobs(id) on delete cascade,
  color_mode text not null check (color_mode in ('BW', 'COLOR')),
  paper_size text not null check (paper_size in ('A4', 'A3', 'A5', 'LETTER', 'LEGAL')),
  copies integer not null default 1 check (copies >= 1 and copies <= 99),
  page_range text not null default 'ALL',
  print_sides text not null check (print_sides in ('SINGLE', 'DOUBLE')),
  orientation text not null check (orientation in ('PORTRAIT', 'LANDSCAPE', 'AUTO')),
  pages_per_sheet integer not null default 1 check (pages_per_sheet in (1, 2, 4, 6, 9)),
  scaling text not null default 'FIT' check (scaling in ('FIT', 'ACTUAL', 'CUSTOM')),
  custom_scale_pct integer check (custom_scale_pct is null or (custom_scale_pct >= 25 and custom_scale_pct <= 200)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_print_settings_updated_at
  before update on public.print_settings
  for each row execute function public.set_updated_at();

-- 9. print_logs (audit trail)
create table if not exists public.print_logs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.print_jobs(id) on delete cascade,
  actor_type text not null check (actor_type in ('CUSTOMER', 'SHOP_OWNER', 'SUPER_ADMIN', 'AGENT', 'SYSTEM')),
  actor_id uuid,
  event text not null,
  details_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_print_logs_job_id on public.print_logs(job_id);
