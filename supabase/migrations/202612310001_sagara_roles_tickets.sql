-- Run this migration in Supabase SQL Editor.
-- Existing users remain intact. Legacy role values are normalized before removal.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  role text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table if exists public.profiles
  add column if not exists role text;

alter table if exists public.profiles
  add column if not exists status text not null default 'pending';

update public.profiles
set role = 'pengelola_komunitas'
where role in ('komunitas', 'pengelola');

update public.profiles
set role = 'pengunjung'
where role is null or role = 'visitor';

alter table if exists public.profiles
  drop constraint if exists profiles_role_check;

alter table if exists public.profiles
  add constraint profiles_role_check
  check (role in ('pemerintah', 'pengelola_komunitas', 'pengunjung'));

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  order_id text unique not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id text not null,
  destination_name text not null,
  visit_date date not null,
  quantity integer not null check (quantity > 0),
  unit_price bigint not null check (unit_price >= 0),
  total bigint not null check (total >= 0),
  payment_status text not null default 'menunggu',
  gateway_status text,
  gateway_order_id text,
  payment_type text,
  fraud_status text,
  snap_token text,
  snap_redirect_url text,
  paid_at timestamptz,
  expired_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.digital_tickets (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  ticket_code text unique not null,
  status text not null default 'aktif'
    check (status in ('aktif', 'digunakan', 'kedaluwarsa')),
  used_at timestamptz,
  validated_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_id_idx on public.transactions(user_id);
create index if not exists transactions_status_idx on public.transactions(payment_status);
create index if not exists digital_tickets_code_idx on public.digital_tickets(ticket_code);

alter table public.transactions enable row level security;
alter table public.digital_tickets enable row level security;

create policy "visitors read own transactions"
on public.transactions for select
to authenticated
using (auth.uid() = user_id);

create policy "visitors insert own transactions"
on public.transactions for insert
to authenticated
with check (auth.uid() = user_id);

create policy "visitors read own tickets"
on public.digital_tickets for select
to authenticated
using (
  exists (
    select 1 from public.transactions t
    where t.id = digital_tickets.transaction_id
      and t.user_id = auth.uid()
  )
);
