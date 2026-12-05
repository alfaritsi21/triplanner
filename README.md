# Triplanner

App pribadi untuk merencanakan trip dan mengontrol budget (rencana vs realisasi).

> README lengkap (setup `.env`, Redirect URLs, dll.) disusun di tahap akhir.

## Menjalankan migration

Salin seluruh isi `supabase/migrations/0001_init_trip.sql` ke Supabase SQL Editor, lalu **Run**. Cukup sekali.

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

## Cara membatalkan migration

> ⚠️ **PERINGATAN: script ini MENGHAPUS SEMUA DATA TRIP** (trip, rencana, pengeluaran, wishlist) secara permanen.
> Tidak bisa dibatalkan. Ekspor dulu datanya kalau masih diperlukan.

Hanya menghapus objek milik Triplanner. Sengaja tanpa `cascade`: kalau ada objek lain yang bergantung pada
tabel ini, script gagal dan tidak ada yang terhapus.

```sql
begin;

drop table public.trip_expenses;
drop table public.trip_plan_items;
drop table public.trip_wishlist;
drop table public.trip_trips;
drop function public.trip_set_updated_at();

commit;
```
