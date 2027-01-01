create table if not exists public.destinations (
  id text primary key,
  name text not null,
  district text not null,
  region text not null,
  category text not null,
  description text not null,
  photo_path text not null,
  photo_alt text not null,
  facilities text[] not null default '{}',
  opening_hours text not null default '08.00–17.00 WITA',
  rating numeric(2,1),
  rating_count integer not null default 0 check (rating_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.destinations
  (id, name, district, region, category, description, photo_path, photo_alt, facilities)
values
  ('dest-1', 'Kuta', 'Badung', 'Selatan', 'Pantai & bahari', 'Pantai Kuta menawarkan garis pantai yang luas dan suasana senja khas Bali.', '/kuta-beach.jpg', 'Pantai Kuta saat senja dengan perahu di lepas pantai', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-2', 'Seminyak', 'Badung', 'Selatan', 'Pantai & bahari', 'Jelajahi pesisir Seminyak dan beragam pilihan kuliner di sekitarnya.', '/seminyak-beach.jpg', 'Suasana pantai dan payung wisata di Seminyak', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-3', 'Canggu', 'Badung', 'Selatan', 'Pantai & bahari', 'Nikmati pesisir Canggu dan ruang-ruang budaya di sekitar pantai.', '/canggu-beach.jpg', 'Pura kecil di tepi pantai Canggu', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-4', 'Nusa Dua', 'Badung', 'Selatan', 'Pantai & bahari', 'Kawasan pesisir Nusa Dua dengan pantai berkarang dan area rekreasi.', '/nusa-dua-beach.jpg', 'Pantai berkarang di Nusa Dua, Bali', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-5', 'Jimbaran', 'Badung', 'Selatan', 'Pantai & bahari', 'Pantai Jimbaran dikenal dengan pasir putih dan lautnya yang tenang.', '/jimbaran-beach.jpg', 'Pantai Jimbaran dengan pasir putih dan laut tenang', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-6', 'Ubud', 'Gianyar', 'Tengah', 'Budaya & alam', 'Ruang budaya dan alam Ubud menjadi titik temu seni, tradisi, dan kehidupan lokal.', '/balinese-welcome.webp', 'Prosesi budaya Bali di Ubud', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-7', 'Bedugul', 'Tabanan', 'Tengah', 'Pegunungan & danau', 'Kawasan pegunungan Bedugul menawarkan udara sejuk dan pemandangan Danau Bratan.', '/bedugul-lake.jpg', 'Perahu di tepi Danau Bratan, Bedugul', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-8', 'Lovina', 'Buleleng', 'Utara', 'Pantai & bahari', 'Pantai Lovina menghadirkan pesisir utara Bali dengan suasana yang lebih tenang.', '/lovina-beach.jpg', 'Perahu nelayan di tepi Pantai Lovina', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-9', 'Pemuteran', 'Buleleng', 'Utara', 'Ekowisata', 'Pemuteran menawarkan pengalaman pesisir dan ekowisata bahari di Bali utara.', '/pemuteran-reef-fish.jpg', 'Ikan terumbu karang di perairan Pemuteran', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-10', 'Munduk', 'Buleleng', 'Utara', 'Ekowisata', 'Jelajahi air terjun dan lanskap hutan tropis di kawasan Munduk.', '/munduk-waterfall.jpg', 'Air terjun Munduk yang dikelilingi hutan tropis', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-11', 'Amed', 'Karangasem', 'Timur', 'Pantai & bahari', 'Pesisir Amed menyuguhkan lanskap pantai dan kehidupan bahari Karangasem.', '/amed-coast.jpg', 'Pemandangan pesisir Amed di Karangasem', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat']),
  ('dest-12', 'Candidasa', 'Karangasem', 'Timur', 'Pantai & bahari', 'Candidasa merupakan kawasan pesisir dengan jeti dan panorama laut Karangasem.', '/candidasa-coast.jpg', 'Jeti di pantai Candidasa, Karangasem', array['Area parkir', 'Toilet', 'Pemandu lokal', 'Area istirahat'])
on conflict (id) do nothing;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  destination_id text not null references public.destinations(id),
  title text not null,
  description text not null default '',
  event_type text not null default 'Festival',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  ticket_capacity integer check (ticket_capacity is null or ticket_capacity >= 0),
  tickets_sold integer not null default 0 check (tickets_sold >= 0),
  tickets_reserved integer not null default 0 check (tickets_reserved >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'cancelled')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.ticket_prices (
  id uuid primary key default gen_random_uuid(),
  destination_id text not null references public.destinations(id),
  event_id uuid references public.events(id) on delete cascade,
  traveler_type text not null check (traveler_type in ('wisnus', 'wisman')),
  ticket_type text not null default 'regular',
  price bigint not null check (price >= 0),
  valid_from date not null default current_date,
  valid_until date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (valid_until is null or valid_until >= valid_from),
  unique nulls not distinct (destination_id, event_id, traveler_type, ticket_type, valid_from)
);

insert into public.ticket_prices (destination_id, traveler_type, ticket_type, price)
select d.id, traveler.traveler_type, 'regular',
  case d.category
    when 'Ekowisata' then 75000
    when 'Pegunungan & danau' then 65000
    else 50000
  end
from public.destinations d
cross join (values ('wisnus'), ('wisman')) as traveler(traveler_type)
on conflict (destination_id, event_id, traveler_type, ticket_type, valid_from) do nothing;

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  discount_type text not null check (discount_type in ('fixed', 'percentage')),
  discount_value integer not null check (discount_value > 0),
  max_discount bigint,
  minimum_purchase bigint not null default 0 check (minimum_purchase >= 0),
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redemptions integer not null default 0 check (redemptions >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

alter table public.transactions
  add column if not exists traveler_type text
    check (traveler_type is null or traveler_type in ('wisnus', 'wisman')),
  add column if not exists ticket_type text not null default 'regular',
  add column if not exists event_id uuid references public.events(id),
  add column if not exists service_fee bigint not null default 0 check (service_fee >= 0),
  add column if not exists discount bigint not null default 0 check (discount >= 0),
  add column if not exists points_used integer not null default 0 check (points_used >= 0),
  add column if not exists points_reserved integer not null default 0 check (points_reserved >= 0),
  add column if not exists promo_code text;

create table if not exists public.booking_identity (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null unique references public.transactions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  traveler_type text not null check (traveler_type in ('wisnus', 'wisman')),
  encrypted_payload text not null,
  document_path text,
  review_status text not null default 'pending' check (review_status in ('pending', 'verified', 'rejected')),
  review_note text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reward_settings (
  singleton boolean primary key default true check (singleton),
  rupiah_per_point integer not null default 1 check (rupiah_per_point > 0),
  points_per_thousand integer not null default 1 check (points_per_thousand >= 0),
  points_per_visit integer not null default 10 check (points_per_visit >= 0),
  service_fee_per_ticket bigint not null default 0 check (service_fee_per_ticket >= 0),
  updated_at timestamptz not null default now()
);

insert into public.reward_settings (singleton) values (true)
on conflict (singleton) do nothing;

create table if not exists public.reward_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance integer not null default 0 check (balance >= 0),
  reserved integer not null default 0 check (reserved >= 0 and reserved <= balance),
  updated_at timestamptz not null default now()
);

create table if not exists public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null check (amount <> 0),
  entry_type text not null check (entry_type in ('earned', 'redeemed', 'visit', 'event', 'adjustment')),
  description text not null,
  reference_id text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  traveler_type text not null check (traveler_type = 'wisman'),
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('identity-documents', 'identity-documents', false, 5242880, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table public.destinations enable row level security;
alter table public.events enable row level security;
alter table public.ticket_prices enable row level security;
alter table public.promotions enable row level security;
alter table public.booking_identity enable row level security;
alter table public.reward_accounts enable row level security;
alter table public.reward_ledger enable row level security;
alter table public.push_subscriptions enable row level security;

drop policy if exists "public read active destinations" on public.destinations;
create policy "public read active destinations"
on public.destinations for select
to anon, authenticated using (is_active);

drop policy if exists "public read published events" on public.events;
create policy "public read published events"
on public.events for select
to anon, authenticated using (status = 'published' and ends_at >= now());

drop policy if exists "public read active prices" on public.ticket_prices;
create policy "public read active prices"
on public.ticket_prices for select
to anon, authenticated using (is_active and (valid_until is null or valid_until >= current_date));

drop policy if exists "public read active promotions" on public.promotions;
create policy "public read active promotions"
on public.promotions for select
to anon, authenticated using (is_active and starts_at <= now() and (ends_at is null or ends_at > now()));

drop policy if exists "visitors read own reward account" on public.reward_accounts;
create policy "visitors read own reward account"
on public.reward_accounts for select
to authenticated using (auth.uid() = user_id);

drop policy if exists "visitors read own reward ledger" on public.reward_ledger;
create policy "visitors read own reward ledger"
on public.reward_ledger for select
to authenticated using (auth.uid() = user_id);

create index if not exists events_destination_date_idx on public.events(destination_id, starts_at);
create index if not exists ticket_prices_lookup_idx on public.ticket_prices(destination_id, traveler_type, ticket_type, valid_from);
create index if not exists booking_identity_user_idx on public.booking_identity(user_id, created_at desc);
create index if not exists booking_identity_review_idx on public.booking_identity(review_status, created_at desc);
create index if not exists reward_ledger_user_idx on public.reward_ledger(user_id, created_at desc);
create index if not exists transactions_created_at_idx on public.transactions(created_at desc);

create or replace function public.create_tourism_booking(
  p_order_id text,
  p_user_id uuid,
  p_destination_id text,
  p_visit_date date,
  p_quantity integer,
  p_traveler_type text,
  p_ticket_type text,
  p_event_id uuid,
  p_promo_code text,
  p_points_used integer,
  p_encrypted_identity text,
  p_document_path text,
  p_snap_token text,
  p_snap_redirect_url text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_destination public.destinations%rowtype;
  v_event public.events%rowtype;
  v_price bigint;
  v_subtotal bigint;
  v_fee bigint;
  v_discount bigint := 0;
  v_points_value bigint := 0;
  v_total bigint;
  v_promotion public.promotions%rowtype;
  v_settings public.reward_settings%rowtype;
  v_rewards public.reward_accounts%rowtype;
  v_transaction public.transactions%rowtype;
begin
  if p_quantity < 1 or p_quantity > 10
    or p_traveler_type not in ('wisnus', 'wisman')
    or p_points_used < 0
    or p_encrypted_identity is null
  then
    raise exception 'Data pemesanan tidak valid' using errcode = '22023';
  end if;

  select * into v_destination
  from public.destinations
  where id = p_destination_id and is_active;
  if not found then
    raise exception 'Destinasi tidak tersedia' using errcode = 'P0002';
  end if;

  if p_event_id is not null then
    select * into v_event
    from public.events
    where id = p_event_id and destination_id = p_destination_id and status = 'published'
      and p_visit_date between (starts_at at time zone 'Asia/Makassar')::date
      and (ends_at at time zone 'Asia/Makassar')::date
    for update;
    if not found then
      raise exception 'Acara tidak tersedia pada tanggal tersebut' using errcode = 'P0002';
    end if;
    if v_event.ticket_capacity is not null
      and v_event.ticket_capacity - v_event.tickets_sold - v_event.tickets_reserved < p_quantity
    then
      raise exception 'Tiket acara tidak mencukupi' using errcode = '23514';
    end if;
  end if;

  select price into v_price
  from public.ticket_prices
  where destination_id = p_destination_id
    and traveler_type = p_traveler_type
    and ticket_type = p_ticket_type
    and event_id is not distinct from p_event_id
    and is_active
    and p_visit_date >= valid_from
    and (valid_until is null or p_visit_date <= valid_until)
  order by valid_from desc
  limit 1
  for share;
  if not found then
    raise exception 'Harga tiket tidak tersedia untuk tanggal tersebut' using errcode = 'P0002';
  end if;

  select * into v_settings from public.reward_settings where singleton for share;
  v_subtotal := v_price * p_quantity;
  v_fee := v_settings.service_fee_per_ticket * p_quantity;

  if nullif(trim(p_promo_code), '') is not null then
    select * into v_promotion
    from public.promotions
    where upper(code) = upper(trim(p_promo_code))
      and is_active and starts_at <= now() and (ends_at is null or ends_at > now())
      and (max_redemptions is null or redemptions < max_redemptions)
    for update;
    if not found then
      raise exception 'Kode promo tidak valid atau sudah berakhir' using errcode = '22023';
    end if;
    if v_subtotal < v_promotion.minimum_purchase then
      raise exception 'Belanja belum memenuhi minimum kode promo' using errcode = '22023';
    end if;
    v_discount := case v_promotion.discount_type
      when 'percentage' then floor(v_subtotal * least(v_promotion.discount_value, 100) / 100.0)::bigint
      else least(v_promotion.discount_value::bigint, v_subtotal)
    end;
    if v_promotion.max_discount is not null then
      v_discount := least(v_discount, v_promotion.max_discount);
    end if;
  end if;

  insert into public.reward_accounts (user_id) values (p_user_id)
  on conflict (user_id) do nothing;
  select * into v_rewards from public.reward_accounts where user_id = p_user_id for update;
  if p_points_used > v_rewards.balance - v_rewards.reserved then
    raise exception 'Poin tersedia tidak mencukupi' using errcode = '22023';
  end if;
  v_points_value := p_points_used * v_settings.rupiah_per_point;
  if v_points_value > v_subtotal + v_fee - v_discount then
    raise exception 'Poin melebihi jumlah pembayaran' using errcode = '22023';
  end if;
  v_total := v_subtotal + v_fee - v_discount - v_points_value;

  if p_event_id is not null then
    update public.events
    set tickets_reserved = tickets_reserved + p_quantity, updated_at = now()
    where id = p_event_id;
  end if;

  update public.reward_accounts
  set reserved = reserved + p_points_used, updated_at = now()
  where user_id = p_user_id;

  insert into public.transactions (
    order_id, user_id, destination_id, destination_name, visit_date, quantity,
    unit_price, total, payment_status, traveler_type, ticket_type, event_id,
    service_fee, discount, points_used, points_reserved, promo_code,
    snap_token, snap_redirect_url
  ) values (
    p_order_id, p_user_id, p_destination_id, v_destination.name, p_visit_date, p_quantity,
    v_price, v_total, 'menunggu', p_traveler_type, p_ticket_type, p_event_id,
    v_fee, v_discount, p_points_used, p_points_used, nullif(upper(trim(p_promo_code)), ''),
    p_snap_token, p_snap_redirect_url
  ) returning * into v_transaction;

  insert into public.booking_identity (
    transaction_id, user_id, traveler_type, encrypted_payload, document_path
  ) values (
    v_transaction.id, p_user_id, p_traveler_type, p_encrypted_identity, p_document_path
  );

  if v_promotion.id is not null then
    update public.promotions set redemptions = redemptions + 1 where id = v_promotion.id;
  end if;

  return to_jsonb(v_transaction);
end;
$$;

create or replace function public.finalize_tourism_payment(
  p_order_id text,
  p_gross_amount numeric,
  p_payment_status text,
  p_gateway_status text,
  p_payment_type text,
  p_fraud_status text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_transaction public.transactions%rowtype;
  v_settings public.reward_settings%rowtype;
  v_points_earned integer;
begin
  if p_payment_status not in ('menunggu', 'berhasil', 'kedaluwarsa', 'gagal') then
    raise exception 'Status pembayaran tidak valid' using errcode = '22023';
  end if;
  select * into v_transaction from public.transactions
  where order_id = p_order_id for update;
  if not found then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;
  if p_gross_amount <> v_transaction.total then
    raise exception 'Nominal notifikasi tidak sesuai transaksi' using errcode = '22023';
  end if;

  if v_transaction.payment_status = 'berhasil' then
    return to_jsonb(v_transaction);
  end if;
  if v_transaction.payment_status in ('kedaluwarsa', 'gagal')
    and p_payment_status <> 'berhasil'
  then
    return to_jsonb(v_transaction);
  end if;

  if p_payment_status = 'berhasil' then
    select * into v_settings from public.reward_settings where singleton;
    update public.transactions
    set payment_status = 'berhasil', gateway_status = p_gateway_status,
      payment_type = p_payment_type, fraud_status = p_fraud_status,
      paid_at = now(), updated_at = now()
    where id = v_transaction.id returning * into v_transaction;

    if v_transaction.points_reserved > 0 then
      update public.reward_accounts
      set balance = balance - v_transaction.points_reserved,
        reserved = reserved - v_transaction.points_reserved, updated_at = now()
      where user_id = v_transaction.user_id;
      insert into public.reward_ledger (user_id, amount, entry_type, description, reference_id)
      values (v_transaction.user_id, -v_transaction.points_reserved, 'redeemed',
        'Poin digunakan untuk pembayaran tiket', 'redeem:' || v_transaction.order_id)
      on conflict (reference_id) do nothing;
    end if;

    update public.transactions set points_reserved = 0 where id = v_transaction.id;
    if v_transaction.event_id is not null then
      update public.events
      set tickets_reserved = greatest(0, tickets_reserved - v_transaction.quantity),
        tickets_sold = tickets_sold + v_transaction.quantity, updated_at = now()
      where id = v_transaction.event_id;
    end if;
    insert into public.digital_tickets (transaction_id, ticket_code, status)
    select v_transaction.id, 'SGR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), 'aktif'
    from generate_series(1, v_transaction.quantity)
    on conflict (ticket_code) do nothing;

    v_points_earned := floor(
      greatest(0, v_transaction.total + v_transaction.points_used - v_transaction.discount)::numeric
      / 1000
    )::integer * v_settings.points_per_thousand;
    if v_points_earned > 0 then
      insert into public.reward_accounts (user_id) values (v_transaction.user_id)
      on conflict (user_id) do nothing;
      update public.reward_accounts
      set balance = balance + v_points_earned, updated_at = now()
      where user_id = v_transaction.user_id;
      insert into public.reward_ledger (user_id, amount, entry_type, description, reference_id)
      values (v_transaction.user_id, v_points_earned, 'earned',
        'Poin dari pembelian tiket', 'earned:' || v_transaction.order_id)
      on conflict (reference_id) do nothing;
    end if;
  else
    update public.transactions
    set payment_status = p_payment_status, gateway_status = p_gateway_status,
      payment_type = p_payment_type, fraud_status = p_fraud_status,
      expired_at = case when p_payment_status = 'kedaluwarsa' then now() else expired_at end,
      points_reserved = 0, updated_at = now()
    where id = v_transaction.id returning * into v_transaction;
    if v_transaction.points_reserved > 0 then
      update public.reward_accounts
      set reserved = greatest(0, reserved - v_transaction.points_reserved), updated_at = now()
      where user_id = v_transaction.user_id;
    end if;
    if v_transaction.event_id is not null then
      update public.events
      set tickets_reserved = greatest(0, tickets_reserved - v_transaction.quantity),
        updated_at = now()
      where id = v_transaction.event_id;
    end if;
  end if;

  return to_jsonb(v_transaction);
end;
$$;

create or replace function public.redeem_digital_ticket(
  p_ticket_code text,
  p_validator_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ticket public.digital_tickets%rowtype;
  v_transaction public.transactions%rowtype;
  v_review_status text;
  v_points integer;
begin
  select * into v_ticket
  from public.digital_tickets
  where ticket_code = upper(trim(p_ticket_code))
  for update;
  if not found then
    raise exception 'Tiket tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_ticket.status <> 'aktif' then
    raise exception 'Tiket sudah digunakan atau tidak aktif' using errcode = '23514';
  end if;

  select * into v_transaction
  from public.transactions
  where id = v_ticket.transaction_id and payment_status = 'berhasil';
  if not found then
    raise exception 'Pembayaran tiket belum berhasil' using errcode = '23514';
  end if;
  if v_transaction.traveler_type is not null then
    select review_status into v_review_status
    from public.booking_identity
    where transaction_id = v_transaction.id;
    if v_review_status is distinct from 'verified' then
      raise exception 'Identitas wisatawan belum diverifikasi' using errcode = '23514';
    end if;
  end if;

  update public.digital_tickets
  set status = 'digunakan', used_at = now(), validated_by = p_validator_id
  where id = v_ticket.id;

  select points_per_visit into v_points
  from public.reward_settings where singleton;
  if v_points > 0 then
    insert into public.reward_accounts (user_id) values (v_transaction.user_id)
    on conflict (user_id) do nothing;
    insert into public.reward_ledger (user_id, amount, entry_type, description, reference_id)
    values (v_transaction.user_id, v_points, 'visit', 'Poin kunjungan terverifikasi', 'visit:' || v_ticket.id)
    on conflict (reference_id) do nothing;
    if found then
      update public.reward_accounts
      set balance = balance + v_points, updated_at = now()
      where user_id = v_transaction.user_id;
    end if;
  end if;

  return jsonb_build_object(
    'valid', true,
    'destination_name', v_transaction.destination_name,
    'visit_date', v_transaction.visit_date,
    'used_at', now()
  );
end;
$$;

revoke all on function public.create_tourism_booking(text, uuid, text, date, integer, text, text, uuid, text, integer, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_tourism_booking(text, uuid, text, date, integer, text, text, uuid, text, integer, text, text, text, text) to service_role;
revoke all on function public.finalize_tourism_payment(text, numeric, text, text, text, text) from public, anon, authenticated;
grant execute on function public.finalize_tourism_payment(text, numeric, text, text, text, text) to service_role;
revoke all on function public.redeem_digital_ticket(text, uuid) from public, anon, authenticated;
grant execute on function public.redeem_digital_ticket(text, uuid) to service_role;
