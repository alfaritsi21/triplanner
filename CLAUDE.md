# Triplanner

App pribadi (satu pengguna) untuk merencanakan trip dan mengontrol budget: rencana vs realisasi.
UI berbahasa Indonesia, hanya IDR. Dipakai di HP saat jalan, di laptop saat merencanakan.

## Prinsip desain

- Tema **minimalis**: warna seperlunya, ruang kosong lega, satu fokus utama per layar.
- Blok warna/pastel hanya untuk informasi yang penting (status budget). Info sekunder memakai
  teks atau ikon kecil yang tenang, bukan blok besar.
- Warna penuh/berani **hanya** di hero status budget dan tombol Catat. Tombol lain gelap netral atau
  putih; tombol hapus di dialog konfirmasi tetap merah. Penanda jenis memakai titik kecil (`TypeDot`).
- Kartu putih tanpa border, diangkat shadow halus. Padding lega sesuai token.
- Semua yang bisa diklik memakai cursor pointer, dan area kliknya besar (minimal 44px).
- Referensi visual: `docs/design/triplanner-design.html`. Kalau bertentangan dengan prinsip
  minimalis, **ikuti prinsip minimalis**.
- Token desain (warna, radius, shadow, jarak) hanya di `src/index.css`. Ikon berupa stroke SVG
  (`src/components/Icon.tsx`), bukan emoji.

## Stack

React + TypeScript + Vite, React Router, Tailwind CSS 4, supabase-js, vite-plugin-pwa, Vitest. Node 24.

`npm run dev` (HP: `npm run dev -- --host`), `npm test`, `npm run build`.

## Aturan kerja

- **Supabase dipakai bersama app mawallet.** Jangan membuat project baru. Semua tabel app ini berawalan
  `trip_` di schema `public`; jangan menyentuh tabel lain. RLS aktif, hanya `auth.uid() = user_id`.
- Jangan mengubah Site URL atau template email milik mawallet. Redirect URLs hanya boleh ditambah.
- **Migration** ditulis sebagai file SQL di `supabase/migrations/` dan dijalankan manual oleh pemilik
  di SQL Editor. Jangan menjalankan apa pun langsung ke database.
- Auth: Email OTP berbasis kode. Tanpa magic link atau OAuth.
- Uang disimpan sebagai integer rupiah.
- `spent_at` disimpan UTC; "hari ini" dan pengelompokan per hari **selalu WIB** (`src/config/time.ts`,
  `src/utils/date.ts`), bukan potongan string ISO.
- **`data-testid` wajib dijaga** (dipakai tes E2E). Kalau terpaksa dipindah, sebutkan.
- Jangan memakai `window.confirm/alert/prompt`; pakai `ConfirmDialog`.
- Logic dipisah sebagai pure function dengan tes; config dipisah dari logic. Komentar berbahasa Indonesia.
- Hindari overengineering; jangan menambah library kalau tidak perlu.
- **Jangan push, merge ke main, membuat repo, atau deploy tanpa diminta.**
