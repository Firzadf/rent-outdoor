# Backend v3 — OutdoorRent

Dokumen ini mencatat rombakan backend untuk desain v3 (olshop + majalah).
Yang dikerjakan HANYA backend: migrasi Supabase + lapisan data Next.js.
File `web/src/app`, `web/src/components`, `web/src/app/globals.css`, dan
file desain `.pen` TIDAK disentuh (dikerjakan agen lain).

> Status: migrasi di bawah ini HANYA ditulis sebagai file. Migrasi
> TIDAK dijalankan live dari mesin ini (tidak ada akses browser/live
> Supabase). Parent yang menjalankannya di Supabase SQL Editor, urut,
> lalu verifikasi dengan angka di bawah.

## 1. Yang dirombak

### 1.1 Skema — 2 tabel baru, 2 view baru, 0 tabel lama diubah

| Objek | Isi | File |
|---|---|---|
| `public.packages` | Paket pendakian siap sewa: nama, slug unik, deskripsi, `price_per_day`, `deposit`, `duration_days`, `is_active`, `created_at`/`updated_at` (trigger `set_updated_at` dari migrasi 00000). | `20261127000004_packages.sql` |
| `public.package_items` | Isi paket: `package_id`, `equipment_id`, `quantity`, `price_per_day` (harga alat saat seed, untuk audit). Unik per (`package_id`, `equipment_id`), `quantity > 0`. | sama |
| `public.equipment_checks` | Log pemeriksaan alat sebelum kirim: `equipment_id`, `checked_by` (admin/moderator, `users.id`), `checked_at`, `condition` (`baik` / `perlu_perbaikan` / `rusak`), `notes`. | `20261127000005_equipment_checks.sql` |
| `public.latest_equipment_checks` (view) | Pemeriksaan terakhir per alat, hanya 3 kolom non-sensitif (`equipment_id`, `checked_at`, `condition`). Tanpa catatan dan tanpa nama pemeriksa. | sama |
| `public.popular_equipment` (view) | Peringkat alat dari booking nyata (`booking_items` + `bookings`). Kolom: `bookings_count`, `units_booked`, `gross_subtotal`. | `20261127000006_popular_equipment.sql` |

### 1.2 Seed paket — harga dihitung dari alat yang benar-benar ada

Semua alat paket diambil dari seed migrasi 00000. Tidak ada alat karangan.
Harga paket = jumlah harga alat-alatnya (tanpa diskon yang dikarang):

| Paket | Isi (id alat) | Hitung harga/hari | Deposit |
|---|---|---|---|
| Paket Pendakian Rinjani 3 Hari | 2, 3, 5, 7, 8, 9 | 60.000+50.000+40.000+25.000+20.000+15.000 = **210.000** | 1.200.000 |
| Paket Camping Keluarga | 1, 6×2, 7, 8 | 75.000+60.000+25.000+20.000 = **180.000** | 850.000 |
| Paket Pendaki Solo 2 Hari | 2, 3, 6, 9 | 60.000+50.000+30.000+15.000 = **155.000** | 900.000 |

Audit: `select package_id, sum(quantity * price_per_day) from package_items
group by package_id` harus menghasilkan 210000 / 180000 / 155000, sama
dengan `packages.price_per_day`.

### 1.3 Seed pemeriksaan — 3 baris contoh

Alat id 1 dan 5 kondisi `baik`, alat id 9 `perlu_perbaikan`, diperiksa
admin (users id 1) pada 26 Nov 2026. Ini CONTOH, bukan riwayat pemeriksaan
nyata; baris nyata ditulis staf lewat aplikasi/admin setelah migrasi.

### 1.4 View popular_equipment — definisi "laris" yang jujur

Dihitung dari `booking_items` + `bookings`, BUKAN dari kolom
`equipments.total_bookings` (counter seed yang tidak selalu cocok dengan
baris `booking_items`). Hanya booking berstatus `pending_payment`,
`pending_verification`, `confirmed`, `in_use`, atau `completed` yang
dihitung; `cancelled` dan `rejected` tidak dihitung. Alat tanpa booking
tetap muncul dengan angka 0.

Data live saat ini tipis dan itu dicatat apa adanya: kelima baris
`booking_items` semuanya alat id 1, dan dari 5 booking itu hanya 1 yang
bukan cancelled (id 1, `completed`). Jadi hasil live yang benar: alat 1
`bookings_count` 1, `units_booked` 2, `gross_subtotal` 300000; 11 alat
lain 0. Jangan menaikkan angka manual supaya section "Paling laris"
terlihat ramai; peringkat terisi sendiri begitu ada booking nyata baru.

### 1.5 RLS

- `packages`: baca publik untuk paket aktif (`is_active = true`, staf
  boleh melihat yang nonaktif, mengikuti pola `equipments` di migrasi
  00002); tulis hanya staf (`is_staff()` dari migrasi 00003).
- `package_items`: baca publik; tulis hanya staf.
- `equipment_checks`: baca dan tulis hanya staf. Tidak ada policy
  pemilik karena tabel ini tidak punya kolom pemilik.
- `latest_equipment_checks` dan `popular_equipment`: view dibaca publik
  (`grant select to anon, authenticated`). View `latest_equipment_checks`
  sengaja hanya mengekspos 3 kolom non-sensitif, supaya janji "alat dicek
  sebelum kirim" bisa diverifikasi publik tanpa membuka catatan internal
  staf. Tabel `equipment_checks` sendiri tetap staf saja.
- RLS aktif di semua tabel baru (`enable row level security`).
- Catatan: moderator tetap TIDAK boleh mengubah harga/stok di
  `equipments`/`categories` (policy 00002/00003 tidak diubah); kewenangan
  tulis moderator di sini hanya untuk paket dan log pemeriksaan baru.

### 1.6 Storage — tidak diubah

Bucket `equipment-images` (publik) dan `payment-proofs` (privat) tetap
seperti migrasi 00000/00002. Tidak ada bucket baru: paket memakai foto
alat yang sudah ada, dan pemeriksaan tidak butuh upload file. Batasan
lama yang sudah dicatat di migrasi 00002 (path bukti bayar tidak
mengandung id pemilik) tetap berlaku dan tetap belum diperbaiki di v3,
lihat §4.

### 1.7 Lapisan data Next.js — 1 file baru, 2 file aditif

- **Baru: `web/src/lib/packages.ts`** — `fetchPackages()`,
  `fetchPackageDetail(slug | id)`, `fetchPackageItems(packageId)`,
  `fetchEquipmentChecks(equipmentId?)`, `fetchLatestEquipmentChecks()`,
  `fetchPopularEquipment(limit)`, dan `packageTotals(items)` untuk audit
  harga paket dari itemnya. Memakai browser client Supabase (anon key
  dari env) dan mengikuti pola `data.ts`: bila Supabase belum
  terkonfigurasi, error, atau tabel/view baru belum ada (migrasi belum
  dijalankan live), kembalikan seed yang jujur dengan `isDemo: true`,
  JANGAN crash. Pengecualian yang disengaja: `fetchEquipmentChecks`
  untuk pengguna biasa mengembalikan daftar kosong (bukan seed) bila
  RLS menolak, supaya log internal staf tidak bocor ke publik; seed
  hanya dipakai bila tabel belum ada atau Supabase belum terkonfigurasi.
- **Aditif: `web/src/lib/types.ts`** — tipe baru `Package`,
  `PackageItem`, `EquipmentCheck`, `EquipmentCheckCondition`,
  `LatestEquipmentCheck`, `PopularEquipment`, dan label
  `EQUIPMENT_CHECK_LABEL`. Tipe lama tidak diubah.
- **Aditif: `web/src/lib/seed.ts`** — `SEED_PACKAGES`,
  `SEED_PACKAGE_ITEMS`, `SEED_EQUIPMENT_CHECKS`,
  `SEED_LATEST_EQUIPMENT_CHECKS`, `SEED_POPULAR_EQUIPMENT`, cermin
  persis seed migrasi v3.
- **Tidak diubah:** `data.ts`, `auth.tsx`, `cart.tsx`, `supabase.ts`,
  `format.ts`. Alur lama (login, katalog, keranjang, checkout, bukti
  bayar, verifikasi admin) tetap memakai kode lama apa adanya.

## 2. Daftar migrasi baru dan urutan menjalankan

Penamaan: repo ini memakai nama file timestamp (`20261118000000` dst),
bukan `00000-00003`. File baru di bawah adalah "00004, 00005, 00006"
yang diminta tugas, ditulis sebagai timestamp supaya urutan
leksikografis Supabase tetap benar (nama `00004_...` akan tersusun
SEBELUM `20261118...` dan merusak urutan).

Jalankan di Supabase Dashboard > SQL Editor, project rent-outdoor
(`mdpmdjmorihsjsdhvsbn`), tempel SELURUH isi file lalu Run, URUT:

1. `supabase/migrations/20261127000004_packages.sql` — tabel `packages`
   + `package_items` + seed 3 paket (14 item).
2. `supabase/migrations/20261127000005_equipment_checks.sql` — tabel
   `equipment_checks` + seed 3 baris contoh + view
   `latest_equipment_checks`.
3. `supabase/migrations/20261127000006_popular_equipment.sql` — view
   `popular_equipment`.

Syarat: migrasi `20261118000000` s.d. `20261118000003` sudah jalan live
(mengandung `is_staff()`, `is_admin()`, dan `set_updated_at()` yang
dipakai migrasi v3). Setiap file aman dijalankan ulang (objek memakai
`if not exists` / `drop ... if exists`, seed memakai
`ON CONFLICT (id) DO NOTHING`).

## 3. Verifikasi jumlah baris

### 3.1 Sebelum menjalankan (catat dulu, jangan diskip)

```sql
select 'users', count(*) from public.users
union all select 'categories', count(*) from public.categories
union all select 'equipments', count(*) from public.equipments
union all select 'equipment_images', count(*) from public.equipment_images
union all select 'bookings', count(*) from public.bookings
union all select 'booking_items', count(*) from public.booking_items
union all select 'payments', count(*) from public.payments
union all select 'reviews', count(*) from public.reviews
union all select 'login_attempts', count(*) from public.login_attempts;
```

Hasil live yang benar: users 4, categories 5, equipments 12,
equipment_images 12, bookings 5, booking_items 5, payments 5, reviews 1,
login_attempts 6.

### 3.2 Sesudah tiap migrasi (query verifikasi ada sebagai komentar di akhir tiap file)

- Sesudah 00004: `packages` 3, `package_items` 14; semua angka §3.1
  tetap sama. Audit harga: `sum(quantity * price_per_day)` per paket =
  210000 / 180000 / 155000.
- Sesudah 00005: `equipment_checks` 3, `latest_equipment_checks` 3
  (satu per alat: id 1, 5, 9); semua angka §3.1 tetap sama.
- Sesudah 00006: `popular_equipment` baris pertama alat id 1 dengan
  `bookings_count` 1, `units_booked` 2, `gross_subtotal` 300000; 11 alat
  lain 0. `equipments` 12, `bookings` 5, `booking_items` 5 tetap sama.

Bila angka lama berubah satu baris pun, BERHENTI dan jangan lanjut ke
migrasi berikutnya; migrasi v3 tidak melakukan UPDATE/DELETE baris lama,
jadi perubahan angka lama berarti ada kesalahan di luar file ini.

### 3.3 Verifikasi yang sudah dilakukan dari mesin ini (bukan live)

- Sintaks SQL ketiga migrasi lolos parser Postgres (`pglast`,
  `parse_sql`): 24 + 15 + 2 pernyataan, tanpa error. `psql`/Postgres
  lokal tidak tersedia di mesin ini, jadi validasi ini sintaks saja,
  bukan eksekusi; semantik (misalnya `is_staff()` sudah ada) bergantung
  pada urutan jalankan §2.
- Grep: tidak ada `DROP TABLE`, `ALTER` tabel lama, `UPDATE`/`DELETE`
  baris lama, dan tidak ada key apa pun di file baru.
- `cd web && npm install && npm run build` lolos (mode seed/demo lokal,
  BUKAN live Supabase). Smoke test `next start`: `/`, `/katalog`,
  `/alat/1`, `/alat/7`, `/keranjang`, `/checkout`, `/pesanan`, `/profil`,
  `/masuk`, `/daftar`, `/admin`, `/dashboard` semua 200. Fungsi baca
  paket tidak crash saat tabel `packages` belum ada (fallback seed,
  `isDemo: true`), karena build/smoke test di atas berjalan tanpa
  Supabase terkonfigurasi.
- `node_modules` dan `.next` sudah dihapus sesudah verifikasi. Tidak ada
  commit, tidak ada push; perubahan ada di working tree.

## 4. Yang sengaja TIDAK dirombak, dan alasannya

- **Skema 9 tabel lama + hardening RLS 00002/00003.** Sudah diperketat
  (pemilik/admin/staf, validasi stok dan tanggal di trigger, review
  hanya untuk booking completed milik sendiri). Mengubahnya lagi hanya
  menambah risiko kehilangan data tanpa kebutuhan v3.
- **Storage (bucket + policy).** v3 tidak butuh bucket baru; paket
  memakai foto alat yang ada, pemeriksaan tidak butuh upload. Batasan
  lama tetap terbuka dan dicatat jujur: path bukti bayar
  `payments/pay_<timestamp>.<ext>` tidak mengandung id pemilik, jadi
  policy storage belum bisa membedakan pemilik dari user login lain.
  Memperbaikinya butuh mengubah path upload + aplikasi memakai signed
  URL, di luar lingkup backend v3 ini.
- **Alur lama (login, katalog, keranjang, checkout, bukti bayar,
  verifikasi admin).** Sudah jalan; tugas v3 melarang mengubah perilaku
  lib yang ada. Yang ditambah hanya kemampuan baru di file baru.
- **Checkout paket satu baris.** Sengaja TIDAK dibuat: tidak ada tabel
  `booking_packages`, tidak ada logika stok paket, dan paket belum bisa
  dibeli sebagai satu baris. Paket v3 adalah katalog bundel; pembelian
  tetap lewat alat satu per satu (alur lama). Membuat checkout paket
  butuh keputusan desain (stok paket vs stok alat, harga paket vs harga
  satuan saat tanggal bentrok) yang belum diputuskan; jangan dianggap
  sudah beres hanya karena tabel paket ada.
- **Kolom `equipments.total_bookings`.** Tidak diperbaiki/dihitung ulang.
  Counter seed itu tidak selalu cocok dengan baris `booking_items`
  (alat 1 tertulis 2, hitungan nyata non-cancelled 1). View
  `popular_equipment` adalah sumber peringkat yang benar; kolom lama
  dibiarkan supaya tidak ada UPDATE baris lama.

## 5. Rollback

Semua objek v3 bersifat aditif, jadi rollback adalah DROP objek baru
saja; data lama tidak tersentuh:

```sql
drop view if exists public.popular_equipment;
drop view if exists public.latest_equipment_checks;
drop table if exists public.equipment_checks;
drop table if exists public.package_items;
drop table if exists public.packages;
```

Jalankan dalam satu batch bila ingin membatalkan seluruh v3, atau per
baris sesuai kebutuhan. Tidak ada data lama yang perlu dikembalikan
karena migrasi v3 tidak mengubah satu baris lama pun. Bila lapisan data
baru sudah dipakai halaman v3, halaman itu akan jatuh ke fallback seed
(`isDemo: true`) setelah tabel di-drop, bukan crash.

## 6. Yang masih harus dilakukan parent

1. Jalankan ketiga migrasi live, urut, sesuai §2, lalu verifikasi angka
   §3.2 di Supabase SQL Editor.
2. Verifikasi end-to-end live: login admin dan customer, katalog dan
   filter, detail alat, tambah ke keranjang, checkout, unggah bukti
   bayar, verifikasi admin; plus baca paket lewat `packages.ts`
   (list + detail + item) dan view `popular_equipment` dari data live.
3. Putuskan tindak lanjut yang sengaja ditunda di §4: checkout paket
   satu baris (butuh desain stok paket) dan perbaikan path bukti bayar
   privat (butuh ubah upload + signed URL).
4. Ganti 3 baris contoh `equipment_checks` dengan pemeriksaan nyata
   begitu staf mulai mencatat pemeriksaan sebelum kirim; baris contoh
   boleh dihapus setelah ada data nyata (hapus baris seed v3 saja,
   jangan sentuh data lama).
