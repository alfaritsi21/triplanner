# Triplanner

App pribadi untuk merencanakan trip dan mengontrol budget (rencana vs realisasi).

PWA React + Vite + TypeScript, data dan login di Supabase (project yang sama dengan mawallet,
semua tabel berawalan `trip_`). App diasumsikan selalu online.

## Menjalankan di komputer

Butuh Node 24.

```powershell
npm install
Copy-Item .env.example .env   # lalu isi dua nilai di bawah
npm run dev                   # http://localhost:5173
```

| Variabel | Isi |
|---|---|
| `VITE_SUPABASE_URL` | Project URL (Supabase > Project Settings > API) |
| `VITE_SUPABASE_ANON_KEY` | anon / publishable key. **Jangan pernah** service_role atau secret key |

`.env` tidak ikut git. Perintah lain: `npm test`, `npm run build`, `npm run preview`.

## Supabase Auth

Login memakai Email OTP berbasis kode, hanya untuk akun yang sudah ada (`shouldCreateUser: false`).

- **Redirect URLs: tidak perlu diubah.** Kode diketik di app (`signInWithOtp` lalu `verifyOtp`), tidak ada
  redirect yang terjadi, jadi alamat app tidak perlu didaftarkan.
- **Site URL milik mawallet: jangan diubah.**
- Template email dipakai bersama mawallet: jangan diubah demi app ini.
- Kalau suatu saat menambah magic link, OAuth, atau `emailRedirectTo`: **tambahkan** URL app ke Redirect URLs,
  tanpa mengganti entri yang sudah ada.

## Menjalankan migration

Salin seluruh isi file ke Supabase SQL Editor, lalu **Run**. Urut, masing-masing cukup sekali:

1. `supabase/migrations/0001_init_trip.sql`
2. `supabase/migrations/0002_wishlist_link.sql` (tautan rencana ke wishlist). Jalankan **sebelum** versi app yang
   memakainya di-deploy.

**Peringatan "creates tables without enabling RLS" adalah false positive.** RLS diaktifkan di dalam blok `DO`,
yang tidak terbaca oleh pemeriksa SQL Editor. Pilih **"Run without RLS"** supaya script yang jalan persis sama
dengan isi file, lalu buktikan RLS aktif:

```sql
select t.tablename, t.rowsecurity, count(p.policyname) as jumlah_policy
from pg_tables t
left join pg_policies p on p.schemaname = t.schemaname and p.tablename = t.tablename
where t.schemaname = 'public' and t.tablename like 'trip\_%'
group by 1, 2 order by 1;
```

Harus muncul 4 tabel, semuanya `rowsecurity = true` dengan 4 policy.

Cek hasil 0002 (harus 1 baris):

```sql
select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'trip_plan_items' and column_name = 'wishlist_id';
```

## Cara membatalkan migration

### Hanya 0002

Data trip, rencana, pengeluaran, dan wishlist tetap ada. Yang hilang hanya tautan rencana ke wishlist.
Kembalikan juga app ke versi sebelum fitur status wishlist, karena versi baru membutuhkan kolom ini.

```sql
begin;

drop index public.trip_plan_items_wishlist_idx;
alter table public.trip_plan_items drop constraint trip_plan_items_wishlist_fkey;
alter table public.trip_plan_items drop column wishlist_id;
alter table public.trip_wishlist drop constraint trip_wishlist_id_user_key;

commit;
```

### Semua (0001 dan 0002)

> ⚠️ **PERINGATAN: script ini MENGHAPUS SEMUA DATA TRIP** (trip, rencana, pengeluaran, wishlist) secara permanen.
> Tidak bisa dibatalkan. Ekspor dulu datanya kalau masih diperlukan.

Hanya menghapus objek milik Triplanner. Sengaja tanpa `cascade`: kalau ada objek lain yang bergantung pada
tabel ini, script gagal dan tidak ada yang terhapus. Berlaku dengan atau tanpa 0002: `trip_plan_items` dihapus
sebelum `trip_wishlist`, jadi tautannya ikut hilang lebih dulu.

```sql
begin;

drop table public.trip_expenses;
drop table public.trip_plan_items;
drop table public.trip_wishlist;
drop table public.trip_trips;
drop function public.trip_set_updated_at();

commit;
```

## Deploy (GitHub private + Vercel)

### 1. Cek tidak ada rahasia di history

```powershell
git check-ignore .env                                  # harus mencetak: .env
git log --all --name-only --pretty=format: -- .env     # harus kosong
```

### 2. Buat repo private dan push pertama

1. Buka https://github.com/new
2. Repository name `triplanner`, pilih **Private**. Jangan centang README, .gitignore, atau license.
3. Di folder project (ganti `USERNAME`):

```powershell
git remote add origin https://github.com/USERNAME/triplanner.git
git push -u origin main
```

### 3. Import ke Vercel

1. Vercel > **Add New** > **Project** > import repo `triplanner`. Kalau tidak muncul, beri Vercel akses ke repo itu
   lewat "Adjust GitHub App Permissions".
2. Framework Preset: **Vite** (otomatis). Build command dan output directory biarkan bawaan.
3. Isi **Environment Variables** `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, nilainya sama dengan `.env`.
   Centang **Production** saja: deployment Preview akan menulis ke database yang sama.
4. Klik **Deploy**.

Setelah itu setiap `git push` ke `main` otomatis deploy. Nilai env ikut tertanam saat build: kalau diubah,
**Redeploy**. Halaman bertuliskan "Konfigurasi belum lengkap" berarti env belum terisi saat build.

`vercel.json` mengarahkan semua route ke `index.html`, supaya refresh di `/trips/...` tidak 404.

## Install di HP

- **Android (Chrome):** buka alamat Vercel > menu ⋮ > **Instal aplikasi** (atau **Tambahkan ke layar utama**).
- **iPhone (Safari):** buka alamat Vercel > tombol **Bagikan** > **Tambah ke Layar Utama**.

App ter-install di iPhone punya penyimpanan terpisah dari Safari, jadi perlu login lagi di dalamnya.

## Pembaruan versi

Service worker hanya menyimpan aset statis app; request ke Supabase selalu ke jaringan.
Versi baru dicek saat app dibuka dan saat kembali dari background, lalu **diterapkan otomatis** (halaman reload).
Selama ada form atau dialog terbuka, reload ditunda supaya isian tidak hilang (`src/pwa.ts`).
Halaman login juga berupa form, jadi versi baru baru terpakai setelah login atau setelah app dibuka ulang.

