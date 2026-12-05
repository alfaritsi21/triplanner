-- ============================================================
-- Triplanner: tautan item rencana -> wishlist
-- Jalankan SEKALI, manual, di Supabase SQL Editor, setelah 0001.
-- Hanya mengubah tabel berawalan trip_. Tabel lain tidak disentuh.
-- Dibungkus transaksi: kalau satu perintah gagal, tidak ada yang berubah.
-- Sengaja tanpa "if not exists": kalau nama sudah terpakai, lebih baik gagal.
--
-- RLS tidak diubah: policy 0001 memeriksa baris lewat user_id, dan hak akses
-- diberikan per tabel, jadi kolom baru otomatis tercakup.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- Wishlist: target foreign key gabungan
-- ------------------------------------------------------------
alter table public.trip_wishlist
  add constraint trip_wishlist_id_user_key unique (id, user_id);

-- ------------------------------------------------------------
-- Item rencana: asal wishlist (boleh kosong)
-- FK (wishlist_id, user_id): cek foreign key melewati RLS, jadi tanpa user_id
-- user lain bisa menautkan rencananya ke wishlist milikmu.
-- Wishlist dihapus: hanya wishlist_id yang dikosongkan, rencana tetap ada.
-- ------------------------------------------------------------
alter table public.trip_plan_items
  add column wishlist_id uuid,
  add constraint trip_plan_items_wishlist_fkey
    foreign key (wishlist_id, user_id)
    references public.trip_wishlist (id, user_id)
    on delete set null (wishlist_id);

create index trip_plan_items_wishlist_idx on public.trip_plan_items (wishlist_id);

commit;
