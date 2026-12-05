# Triplanner — rancangan (disetujui 2026-12-02)

## Tujuan
App pribadi untuk merencanakan trip luar kota / kulineran dan **mengontrol budget (rencana vs realisasi)**.
Masalahnya: sering bablas biaya dan jalan tanpa rencana. Dipakai sendiri: HP saat jalan, laptop saat merencanakan.

## Di luar scope
Peta, share, multi-currency, offline sync, AI itinerary, notifikasi, integrasi mawallet.

## Stack
React + Vite + TypeScript, React Router, Tailwind (mobile-first), supabase-js, vite-plugin-pwa (tanpa offline sync),
Vitest (dev). Tanpa library state/form/tanggal/chart. UI Bahasa Indonesia. Nama package/manifest `triplanner`,
nama tampilan "Triplanner".

## Pendekatan
- Dipilih: panggil supabase-js langsung, muat ulang setelah menyimpan. Cukup untuk satu pengguna.
- Tidak dipakai: TanStack Query / state library — menambah dependency tanpa manfaat berarti di skala ini.

## Supabase
- Memakai project mawallet. Semua tabel dan fungsi berawalan `trip_`. Tabel lain tidak disentuh.
- Env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Auth Email OTP, `shouldCreateUser: false`. Logout `scope: 'local'` supaya sesi mawallet tidak ikut keluar.
- RLS semua tabel: `auth.uid() = user_id` untuk select/insert/update/delete.
- FK gabungan `(trip_id, user_id)` dan `(plan_item_id, trip_id, user_id)` agar baris tidak bisa menunjuk data user lain.
  `on delete set null (plan_item_id)` butuh Postgres 15+ (project: 17.12).
- Migration dijalankan manual di SQL Editor.

## Data model
Semua tabel: id uuid, user_id, created_at, updated_at. Nominal bigint rupiah + `currency` default 'IDR'.

| Tabel | Kolom |
|---|---|
| trip_trips | name, destination, start_date, end_date, budget_total, currency, notes |
| trip_plan_items | trip_id, day_date, start_time?, title, type (kuliner/tempat/aktivitas), category, estimated_cost, currency, maps_url?, notes, is_done, sort_order |
| trip_expenses | trip_id, plan_item_id?, spent_at timestamptz, amount, currency, category, note |
| trip_wishlist | name, city, type, estimated_cost, currency, maps_url?, notes, is_visited |

Constraint: amount > 0, estimasi/budget >= 0, end_date >= start_date, type tiga nilai. maps_url hanya http(s).
Hapus trip → rencana dan pengeluaran ikut terhapus (dengan konfirmasi). Hapus item rencana → tautan dilepas.

## Route
`/login`, `/`, `/trips/new`, `/trips/:tripId/edit`, `/trips/:tripId`, `/wishlist`.
Form item/pengeluaran/wishlist berupa bottom sheet (`<dialog>`).

## Perilaku
- Kategori (config): Makan, Transport, Tiket/Masuk, Penginapan, Oleh-oleh, Lain-lain.
- Catat cepat: tombol ➕, ketik nominal, Simpan; kategori terakhir sudah terpilih (2–3 tap).
  Tombol ada di detail trip, dan di beranda jika ada trip yang berjalan hari ini.
- Warning kuning mulai 80% budget (config), merah jika > 100%.
- `spent_at` timestamptz (UTC). Per hari dan "hari ini" dihitung memakai tanggal Asia/Jakarta (`src/config/time.ts`).
  Pengeluaran/rencana di luar tanggal trip tetap dihitung, dikelompokkan "Di luar tanggal trip".
- Daftar pengeluaran bisa diedit dan dihapus.
- Dilarang memakai window.confirm/alert/prompt. Konfirmasi hapus pakai `ConfirmDialog` (termasuk wishlist).
- Tombol utama bottom sheet ada di `.sheet-footer` (selalu terlihat di atas keyboard).
- Urutan rencana: jam, lalu urutan input.
- Wishlist → rencana: pilih trip + tanggal, disalin; item wishlist tetap ada.
- Hitungan budget berupa pure function di `src/utils`. `data-testid` di elemen penting.

## Tahapan
1. Setup + auth  2. Migration SQL  3. Trip CRUD  4. Plan items  5. Expenses + ringkasan
6. Wishlist  7. PWA  — lalu README. Ringkasan dan command di akhir tiap tahap.

## Deploy
Vercel, dari repo GitHub private `triplanner` (push dan deploy dijalankan pemilik, bukan asisten).
PWA: precache aset statis saja; update diterapkan otomatis saat tidak ada form/dialog terbuka.
