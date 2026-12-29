-- FlowQR Supabase Schema
-- Run this script once in your Supabase project's SQL Editor (or via migration).

-- 1. Users (custom JWT auth managed by the Express API)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 80),
  email text not null unique check (email = lower(email) and char_length(email) <= 254),
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. QR Codes (static and dynamic)
create table if not exists public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null check (char_length(name) <= 100),
  -- Only dynamic QRs have a redirect code. PostgreSQL UNIQUE allows multiple NULLs.
  code text unique,
  type text not null check (type in ('static', 'dynamic')),
  destination_url text not null check (char_length(destination_url) <= 2048),
  description text not null default '' check (char_length(description) <= 500),
  status text not null default 'active' check (status in ('active', 'disabled')),
  scan_count integer not null default 0 check (scan_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists qr_codes_created_at_idx on public.qr_codes (created_at desc);
create index if not exists qr_codes_user_id_created_at_idx on public.qr_codes (user_id, created_at desc);

-- 3. Scans (analytics events for dynamic QR redirects)
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  qr_id uuid not null references public.qr_codes(id) on delete cascade,
  timestamp timestamptz not null default now(),
  user_agent text check (user_agent is null or char_length(user_agent) <= 512),
  device_type text check (device_type is null or char_length(device_type) <= 32),
  browser text check (browser is null or char_length(browser) <= 64),
  os text check (os is null or char_length(os) <= 64),
  country text check (country is null or char_length(country) <= 64),
  city text check (city is null or char_length(city) <= 64),
  referrer text check (referrer is null or char_length(referrer) <= 512)
);

create index if not exists scans_qr_id_timestamp_idx on public.scans (qr_id, timestamp desc);
create index if not exists scans_timestamp_idx on public.scans (timestamp desc);

-- Automatically keep updated_at fresh on updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

drop trigger if exists qr_codes_set_updated_at on public.qr_codes;
create trigger qr_codes_set_updated_at
  before update on public.qr_codes
  for each row execute function public.set_updated_at();

-- Atomic scan recording + counter increment (called via supabase.rpc('record_qr_scan', ...))
create or replace function public.record_qr_scan(
  p_qr_id uuid,
  p_timestamp timestamptz default now(),
  p_user_agent text default null,
  p_device_type text default 'unknown',
  p_browser text default 'Unknown',
  p_os text default 'Unknown',
  p_referrer text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.scans (qr_id, timestamp, user_agent, device_type, browser, os, referrer)
  values (p_qr_id, coalesce(p_timestamp, now()), p_user_agent, p_device_type, p_browser, p_os, p_referrer);

  update public.qr_codes
  set scan_count = scan_count + 1
  where id = p_qr_id;
end;
$$;

-- Lock down direct public access; Express backend uses the service role key.
alter table public.users enable row level security;
alter table public.qr_codes enable row level security;
alter table public.scans enable row level security;

revoke all on table public.users, public.qr_codes, public.scans from public, anon, authenticated;
grant all on table public.users, public.qr_codes, public.scans to service_role;

revoke all on function public.record_qr_scan(uuid, timestamptz, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_qr_scan(uuid, timestamptz, text, text, text, text, text) to service_role;
