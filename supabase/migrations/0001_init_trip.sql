-- ============================================================
-- Triplanner: skema awal
-- Jalankan SEKALI, manual, di Supabase SQL Editor (Postgres 15+).
-- Hanya membuat objek berawalan trip_. Tabel lain tidak disentuh.
-- Dibungkus transaksi: kalau satu perintah gagal, tidak ada yang dibuat.
-- Sengaja tanpa "if not exists": kalau nama sudah terpakai, lebih baik gagal.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- Fungsi: isi updated_at otomatis
-- ------------------------------------------------------------
create function public.trip_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- Trip
-- ------------------------------------------------------------
create table public.trip_trips (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (btrim(name) <> ''),
  destination  text not null default '',
  start_date   date not null,
  end_date     date not null,
  budget_total bigint not null default 0 check (budget_total >= 0),
  currency     text not null default 'IDR',
  notes        text not null default '',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (end_date >= start_date),
  -- dipakai sebagai target foreign key gabungan di tabel anak
  unique (id, user_id)
);

-- ------------------------------------------------------------
-- Item rencana per hari
-- FK (trip_id, user_id): cek foreign key melewati RLS, jadi tanpa user_id
-- user lain bisa menempelkan barisnya ke trip milikmu.
-- ------------------------------------------------------------
create table public.trip_plan_items (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  trip_id        uuid not null,
  day_date       date not null,
  start_time     time,
  title          text not null check (btrim(title) <> ''),
  type           text not null check (type in ('kuliner', 'tempat', 'aktivitas')),
  category       text not null default 'Lain-lain',
  estimated_cost bigint not null default 0 check (estimated_cost >= 0),
  currency       text not null default 'IDR',
  maps_url       text check (maps_url ~* '^https?://'),
  notes          text not null default '',
  is_done        boolean not null default false,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  foreign key (trip_id, user_id) references public.trip_trips (id, user_id) on delete cascade,
  unique (id, trip_id, user_id)
);

-- ------------------------------------------------------------
-- Pengeluaran (realisasi)
-- Item rencana yang ditautkan harus dari trip dan user yang sama.
-- Item dihapus: hanya plan_item_id yang dikosongkan, pengeluaran tetap ada.
-- ------------------------------------------------------------
create table public.trip_expenses (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  trip_id      uuid not null,
  plan_item_id uuid,
  spent_at     timestamptz not null default now(),
  amount       bigint not null check (amount > 0),
  currency     text not null default 'IDR',
  category     text not null,
  note         text not null default '',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  foreign key (trip_id, user_id) references public.trip_trips (id, user_id) on delete cascade,
  foreign key (plan_item_id, trip_id, user_id)
    references public.trip_plan_items (id, trip_id, user_id)
    on delete set null (plan_item_id)
);

-- ------------------------------------------------------------
-- Wishlist
-- ------------------------------------------------------------
create table public.trip_wishlist (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name           text not null check (btrim(name) <> ''),
  city           text not null default '',
  type           text not null check (type in ('kuliner', 'tempat', 'aktivitas')),
  estimated_cost bigint not null default 0 check (estimated_cost >= 0),
  currency       text not null default 'IDR',
  maps_url       text check (maps_url ~* '^https?://'),
  notes          text not null default '',
  is_visited     boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Index
-- ------------------------------------------------------------
create index trip_trips_user_idx on public.trip_trips (user_id, start_date);
create index trip_plan_items_trip_idx on public.trip_plan_items (trip_id, day_date);
create index trip_expenses_trip_idx on public.trip_expenses (trip_id, spent_at);
create index trip_expenses_plan_item_idx on public.trip_expenses (plan_item_id);
create index trip_wishlist_user_idx on public.trip_wishlist (user_id);

-- ------------------------------------------------------------
-- Per tabel: trigger updated_at, hak akses, RLS, dan 4 policy
-- ------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['trip_trips', 'trip_plan_items', 'trip_expenses', 'trip_wishlist']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function public.trip_set_updated_at()', t || '_updated_at', t);

    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);

    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t || '_delete', t);
  end loop;
end;
$$;

commit;
