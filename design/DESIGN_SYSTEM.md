# OutdoorRent — Design System v3 (Verdant Ark)

Rebuild visual total, 27 Nov 2026. Desain di `design/outdoorrent-v3.pen`
(frame `Foundation v3` + `Home — Light` + `Katalog — Light`, 383 node,
19 variabel), file ini kontrak implementasi kodenya. Logika dan data
TIDAK berubah: Supabase, katalog, keranjang, checkout, pesanan, admin,
semua alur tetap. Yang berubah: bahasa visual, komposisi halaman,
dan integrasi paket (backend v3, lihat `supabase/BACKEND_V3.md`).

## Ide (design.md langkah 4)

"Toko online modern yang dibuka seperti majalah petualangan." Satu live
thing: bar tanggal yang menghitung hari sewa langsung (dipertahankan
dari v2, kini sebagai bar datar di bawah hero) + foto hero full-bleed
yang jadi bintang halaman.

## Referensi yang dipakai

- Goodies pen.dev, gaya "Verdant Ark": hijau gelap nyaris hitam, aksen
  hijau daun terang, headline grotesque ringan sangat besar, section
  kertas terang, hairline tipis, statistik angka besar. Panel Goodies
  tidak bisa diklik dari CLI headless, jadi tokennya diciptakan ulang
  di `design/outdoorrent-v3.pen` (Variables), bukan disalin dari mana pun.
- Outpost (pola kartu spesifikasi di katalog): foto, harga/hari, tabel
  spesifikasi ber-hairline, deposit, tersisa, tombol detail.
- Pola marketplace yang dipertahankan dari v2: header search-centric,
  filter ikut query URL, panel harga kalender-dulu di detail alat
  (pola Hygglo), bukti bayar lewat signed URL.

Tidak ada rating, testimoni, statistik, foto, atau logo referensi yang
disalin. Semua angka di desain adalah data seed asli (lihat bawah).

## Token (juga di Variables file .pen, Light + Dark)

Light dulu. Dark mengikuti tema yang sama dengan nilai di bawah.

| Token | Light | Dark |
| --- | --- | --- |
| paper / ground | #f5f2e7 | #0d1f15 |
| paper2 | #ece8d8 | #10271b |
| surface | #fffdf6 | #12291c |
| ink | #122019 | #eef2e6 |
| ink-soft | #55645a | #a7b8a9 |
| line | #d9d4c2 | #243d2e |
| ark | #0b2115 | #0b2115 |
| arkDeep | #071710 | #071710 |
| leaf | #7be495 | #7be495 |
| leafDeep | #2fae5f | #2fae5f |
| moss (teks hijau semantik) | #1e6b3a | #1e6b3a |
| ok | #1e6b3a | #7be495 |
| warn | #8a5a00 | #e8c87a |
| bad | #b3261e | #f2a49b |

Oranye DIHAPUS total (ember #e4571e / #f06a2e v2 tidak ada lagi di mana
pun, termasuk LogoMark yang mataharinya kini leaf #7be495).
Radius: **0 di kartu, panel, input, dan chip**; **tombol pill 999px**
(revisi 27 Nov 2026, tadinya tombol juga 0 dan dikomplain user
"kotak gini lah norak banget").
Spacing: 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 120. Section desktop
120px, HP 64px. Container 1280px, gutter 24px desktop, 16px HP.
Tanpa bayangan, tanpa gradien (satu pengecualian: scrim netral di atas
foto hero untuk keterbacaan teks).

## Tipografi (revisi font 27 Nov 2026)

Archivo diganti seluruhnya karena terasa terlalu kaku. Pasangan baru,
keduanya dari Google Fonts lewat `next/font/google`:

- Display: **Bricolage Grotesque**, grotesque modern yang ekspresif
  dan luwes. Bobot 400, tracking -0.02em sampai -0.03em, leading
  0.9-1.0. H1 hero "NAIK." clamp(64px, 11vw, 150px) desktop,
  clamp(56px, 17vw, 84px) HP. Bobot 400, bukan 300: Bricolage 300
  terlalu tipis dan bisa hilang di atas foto hero, jadi 400 adalah
  bobot paling ringan yang tetap terbaca dengan scrim.
- H1 halaman dalam: Bricolage Grotesque 400, clamp(36px, 4.5vw, 56px).
- H2 section: Bricolage Grotesque 400, 56px desktop, 36px HP, leading 1.0.
- H3: Plus Jakarta Sans 700, 20-24px. Judul kartu: Plus Jakarta Sans 700, 20px.
- Body: **Plus Jakarta Sans** 400, 17px, leading 1.55, ink-soft untuk
  pendukung. Sans modern yang ramah dan mudah dibaca, dibuat untuk
  konteks Indonesia.
- Lead: 22px.
- Kicker: Plus Jakarta Sans 700, 13px, uppercase, tracking +0.08em, ink-soft
  (leaf di atas field gelap). Satu kicker per section, di atas H2.
  Ini pola desain v3 sendiri; dicatat sebagai penyimpangan design.md
  §2 yang melarang eyebrow (sama seperti v2).
- Meta kecil: 14-15px, 600.
- Statistik: Bricolage Grotesque 400, 56-72px.
- Wordmark (header, footer, sidebar admin): Bricolage Grotesque 800.
- Harga dan total: Plus Jakarta Sans 800 (kedua font maksimal 800,
  jadi bobot 900 lama turun ke 800).

## Kontras (WCAG, dihitung dari nilai token)

Semua pasangan teks/latar lolos 4,5:1. Angka lengkap ada di komentar
atas `web/src/app/globals.css`. Yang terpenting:

| Pasangan | Rasio |
| --- | --- |
| ink di atas paper | 15,03:1 |
| ink di atas surface | 16,55:1 |
| ink-soft di atas paper | 5,58:1 |
| ink di atas leaf (tombol Leaf) | 10,73:1 |
| paper di atas ark (tombol Ark) | 15,08:1 |
| paper di atas ark-hover (tombol Ark hover) | 12,01:1 |
| ink di atas leaf-deep (tombol Leaf hover) | 5,89:1 |
| paper di atas ark | 15,08:1 |
| paper di atas arkDeep | 16,45:1 |
| ink-soft dark di atas ark | 8,11:1 |
| "NAIK." paper di atas foto hero | 15,08:1 di zona scrim penuh |
| moss di atas paper (teks hijau semantik) | 5,82:1 |

Perangkap yang ditemukan saat mengukur: leafDeep #2fae5f di atas
kertas hanya 2,55:1 dan teks putih di atas leafDeep hanya 2,86:1,
keduanya GAGAL. Karena itu leafDeep tidak pernah dipakai untuk teks di
atas kertas; ia hanya aksen non-teks (batang dekoratif) dan latar hover
tombol Leaf yang teksnya ink gelap --on-leaf (5,89:1). Teks hijau semantik memakai moss
#1e6b3a. "NAIK." putih di atas foto hanya aman karena scrim arkDeep
memuncak 0,88 di kaki foto; tanpa scrim, langit senja yang terang akan
gagal, jadi scrim tidak boleh dihapus atau dilemahkan.

## Komponen bersama (satu sistem, semua halaman)

- **Tombol** (3 varian Foundation v3, revisi 27 Nov 2026): pill
  999px di SEMUA tombol (utama, header, kartu, form, admin, stepper),
  datar, tanpa bayangan. Ark (ark + teks KREM --on-ark #f5f2e7),
  Leaf (leaf + teks ink gelap --on-leaf #122019), Ghost (transparan +
  border ink 1px). Hover hanya menggelapkan, tekan turun 1px, fokus
  outline ink 3px offset 3px, nonaktif datar. Tangga 36/48/56px.
  Pemetaan class lama: `.btn` = Ark, `.btn-primary` = Leaf,
  `.btn-ghost` = Ghost, supaya semua halaman ikut tanpa mengubah markup.
  Aturan warna (komplain user: "warna nya masa ijo ketemu ijo"):
  jangan pernah teks hijau terang di atas latar hijau gelap. Tombol
  Ark DULU pakai teks leaf (10,76:1, lolos WCAG tapi terlihat hijau
  ketemu hijau) — diganti krem. Token teks tombol --on-ark/--on-leaf
  nilainya TETAP di light dan dark, karena var(--ink)/var(--paper)
  bertukar nilai di dark mode dan akan merusak kontras tombol Leaf di
  sana (teks terang di atas leaf hanya ~1,5:1). Radius 12px untuk
  tombol kartu/panel TIDAK dipakai: pill cocok di semua tempat di
  situs ini, termasuk tombol full-width di kartu.
- **Kartu alat (anatomi v3)**: foto 3/2, tanpa chip kategori di atas
  foto. Isi: kicker kategori teks polos 13px caps, judul 20px/700 dua
  baris, harga 22px/900 "Rp75.000 / hari", meta 14px
  "Deposit Rp300.000 · Tersisa 10", tombol Ark full-width menempel di
  bawah (margin-top auto). Hover: garis tepi menggelap, foto zoom 1.06.
  Radius 0, tanpa bayangan.
- **Tabel spesifikasi ber-hairline**: baris label ink-soft / nilai ink
  700, dipisah hairline 1px. Spesifikasi pertama diturunkan dari nama
  alat (kapasitas/volume/suhu/isi); bila tidak bisa diturunkan, baris
  itu tidak tampil, bukan dikarang.
- **Kartu kategori**: foto 4/3, label datar di bawah foto (nama
  16px/700 satu baris ellipsis + jumlah alat 14px). Grid 6 kolom
  desktop, 3 di 900px, 2 di 560px. Tile gelap (Paket Pendakian, Lihat
  semua) revisi 27 Nov 2026: tadinya kotak ark kosong tanpa foto,
  kini berfoto seperti tile lain (Paket Pendakian = pendaki-jalur.jpg,
  Lihat semua = tenda-malam.jpg) dengan scrim ark di atas foto;
  label tetap di atas field ark di bawah foto, kontras teks tidak
  berubah (paper/ark 15,08:1, leaf/ark 10,76:1).
- **Header**: kertas datar, tanpa kaca/blur/bayangan + hide-on-scroll
  (dipertahankan). Desktop: wordmark kiri, pencarian besar tengah,
  Keranjang/Masuk/Daftar kanan; Masuk = Ghost, Daftar = Ark. Mobile
  ≤560px: satu baris (logo + ikon keranjang badge + Masuk + Daftar),
  Daftar hilang ≤380px; baris kedua search selebar layar, lalu strip
  kategori. Strip kategori: tautan 15px/700, aktif = isi ark + teks leaf.
- **Footer**: kertas terang, hairline atas, 4 kolom (merek, Kategori,
  Bantuan, OutdoorRent), bukan gradien hutan v2.
- **Input/select/textarea**: radius 0, border line, fokus border ink +
  ring 3px rgba leaf 0,45.
- **Status**: tanpa radius (persegi), warna semantik, tanpa dot.
  `in_use` = leaf + teks ink. `ok` memakai moss di light, leaf di dark.
- **Tabel (Operate)**: hairline, header paper2, baris hover paper2, 15px.
  Tab admin: segmented control pill 999px, aktif ark + teks krem.
- **Field gelap**: tepat satu section gelap (ark #0b2115, teks paper,
  aksen leaf) per halaman, dipakai untuk "Siap naik?" + statistik di
  home. Admin sidebar tetap ark gelap.
- **Tile paket gelap**: ark, kicker leaf, judul 40px ringan, deskripsi
  paper redup, tombol Leaf.

## Per halaman

- **Home**: hero satu foto full-bleed 640px (hero.jpg) dengan chip
  kategori kecil di atas foto (Tenda, Carrier, Sleeping Bag, Paket
  Pendakian), kicker leaf, headline "NAIK." 150px di kaki foto +
  subheadline kanan, scrim arkDeep. Bar tanggal datar di bawah hero
  (live thing yang dipertahankan dari v2). Strip kepercayaan 4 janji
  (alat dicek sebelum kirim, deposit kembali, stok real-time, bantuan
  admin; TANPA gratis ongkir/garansi). 6 tile kategori (Tenda 4,
  Carrier 2, Sleeping Bag 2, Peralatan Masak 2, Paket Pendakian
  "Siap jalan", Lihat semua 11 alat). Rail "Paling laris" 4 kartu dari
  view popular_equipment (booking nyata). "Rekomendasi untukmu" 3 kartu
  + tile paket gelap. Editorial baru "Cerita dari Jalur" (foto
  pendaki-tebing.jpg, panduan pendakian pertama + 2 tautan cerita ke
  kategori katalog yang relevan). "Cara sewa" 3 langkah bernomor
  01/02/03 (mengikuti frame Foundation; dicatat sebagai penyimpangan
  design.md §2). Field gelap ark "Siap naik?" + statistik + CTA.
  Footer 3 kolom.
- **Katalog**: H1 "Katalog alat." + kicker "KATALOG". Toolbar filter
  SATU bar TIDAK sticky: cari | Kategori | Urutkan |
  "11 alat · 5 kategori", dipisah hairline vertikal. Grid 3 kolom kartu
  spesifikasi ala Outpost. Filter ikut query URL (bug fix 18 Nov
  dipertahankan).
- **Paket (/paket, /paket/[slug])**: daftar 3 paket (Rinjani 3 Hari
  Rp210.000/hari, Camping Keluarga Rp180.000/hari, Pendaki Solo 2 Hari
  Rp155.000/hari; harga = jumlah harga alatnya). Detail paket: tabel
  ringkasan (harga paket, jumlah harga alat sebagai audit, deposit,
  durasi, isi), daftar isi paket dengan tautan ke detail tiap alat +
  tombol "Sewa alat ini", dan catatan jujur: checkout paket satu baris
  BELUM ada, sewa alatnya satu per satu.
- **Detail alat**: breadcrumb (dipertahankan). Galeri kiri 7fr, foto
  3/2. Info kanan 6fr: kicker kategori, H1 nama, rating + ulasan,
  deskripsi penuh, TABEL SPESIFIKASI ber-hairline (spesifikasi,
  harga/hari, deposit, tersisa, terakhir diperiksa bila ada datanya),
  panel harga kalender-dulu. Panel sticky desktop, tidak sticky di HP.
  Keterangan sewa di kolom kiri bawah foto (dipertahankan). Ulasan
  sebagai kartu (dipertahankan). Bintang ulasan memakai moss.
- **Keranjang**: H1 "Keranjang." + kicker. Item: foto 120x90, nama,
  harga/hari, qty stepper, subtotal, hapus. Ringkasan sticky kanan
  (desktop saja): subtotal, deposit, total, tombol checkout Leaf.
- **Checkout**: H1 "Checkout." + kicker. Dua kolom: form (nama,
  telepon, alamat ambil, catatan) + ringkasan pesanan + total.
  Tombol "Buat Pesanan" Leaf.
- **Pesanan**: H1 "Pesanan Saya." + kicker. Kartu pesanan (bukan tabel
  padat): nomor, tanggal, status, total, tombol lihat detail + unggah
  bukti bayar. Bukti bayar lewat signed URL (dipertahankan).
- **Profil**: H1 "Profil." + kicker. Form nama/telepon/alamat, tombol
  simpan, info akun (email, peran).
- **Masuk / Daftar**: form sempit 520px di tengah, H1 + satu kalimat,
  tautan silang ("Belum punya akun? Daftar" dan sebaliknya). Kredensial
  demo TIDAK ditampilkan di halaman.
- **Akun Saya (/dashboard)**: sapaan + tautan cepat + pesanan aktif
  sebagai kartu (bukan dashboard ala admin, dipertahankan).
- **Admin**: sidebar ark (dipertahankan), konten Operate: H1 per tab,
  stat 4 kartu (angka Bricolage Grotesque 400, batang leafDeep 4px di atas),
  tab segmented, tabel hairline, bukti bayar tampil lewat ProofLink
  signed URL (dipertahankan).

## Motion

- Gunung 3D Three.js di hero DIHAPUS (v3 photo-led; 3D hanya dipakai
  kalau cocok, di desain baru tidak cocok). Dependensi `three` dan
  `@types/three` dihapus dari package.json. Komponen HeroDepth dihapus.
- IntroLoader DIHAPUS: layar loading 1,6 detik dengan huruf merangkai
  tidak cocok dengan bahasa v3 yang langsung ke konten; halaman kini
  tampil tanpa penundaan. Komponen IntroLoader dihapus.
- Tilt 3D pada kartu DIHAPUS (komponen Tilt dihapus); hover kartu kini
  garis tepi menggelap + foto zoom 1.06 + kartu terangkat 4px (revisi
  27 Nov 2026), tile kategori juga terangkat 4px saat hover.
- Motion revisi 27 Nov 2026 (komplain user: "kaya gada animasi nya
  sama sekali"). Diagnosis: motion lama ADA tapi terlalu halus — zoom
  hero 5% selama 16 detik, reveal naik 16px, kartu hanya fade opacity
  tanpa gerak, dan class .rise tidak pernah dipakai di markup. Yang
  baru: entrance hero bertahap saat load (kicker, "NAIK.", subheadline,
  chip, stagger ~90ms, total di bawah 1 detik), Ken Burns zoom-out
  9 detik dari 1.07 ke 1 (sekali saja lalu diam, bukan loop), reveal
  naik 28px saat scroll, kartu/tile grid naik + fade saat scroll.
  Easing masuk cubic-bezier(0.16, 1, 0.3, 1) (animation-principles).
  Press tombol: translateY(1px) + scale(0.98), 160ms. Header
  hide-on-scroll tetap transisi transform 280ms. Semua gerakan
  transform/opacity saja, opt-in di prefers-reduced-motion:
  no-preference, mati total di reduced-motion. Tanpa IntroLoader dan
  tanpa gunung 3D.

## Responsif (implementasi sendiri, bukan dari .pen)

Desain .pen hanya desktop 1440px. Yang diputuskan sendiri: header satu
baris di HP (search baris kedua), hero 480px di ≤900px dan 420px di
≤560px dengan headline mengecil dan subheadline menumpuk di bawah
headline, chip tetap di kaki foto, tile kategori 3 kolom di 900px dan
2 kolom di 560px, rail laris 2 kolom di 900px dan 1 kolom di 560px,
grid katalog 2 kolom di 900px dan 1 kolom di 560px, editorial menumpuk
1 kolom, panel harga dan ringkasan tidak sticky di HP, toolbar katalog
menumpuk vertikal di HP, footer 2 kolom di 900px dan 1 kolom di 560px,
strip kepercayaan 2 kolom di 900px dan 1 kolom di 560px.

## Data seed asli (jangan dikarang)

- 11 alat aktif (12 baris, Headlamp nonaktif), 5 kategori, 5 booking,
  1 ulasan.
- Tenda Kapasitas 4 Orang Rp75.000/hari, deposit Rp300.000, stok 10.
- Carrier 60L Eiger Rp50.000/hari, deposit Rp400.000, stok 12.
- Sleeping Bag Suhu -5°C Rp40.000/hari, deposit Rp200.000, stok 15.
- Tenda 6 Orang Family Rp100.000/hari, deposit Rp500.000, stok 5.
- Kategori: Tenda 4, Carrier 2, Sleeping Bag 2, Peralatan Masak 2,
  Perlengkapan Hiking 1 aktif (Headlamp nonaktif). Tile kategori home
  hanya menampilkan 4 kategori pertama + Paket + Lihat semua, sesuai
  frame Home; Perlengkapan Hiking tetap ada di nav header dan filter
  katalog.
- Stok terbanyak di seed: 30 (Trekking Pole Adjustable), bukan 15
  seperti tertulis di frame Home; statistik home memakai angka hitung
  (30), bukan angka frame.
- Paket (backend v3): Rinjani 3 Hari Rp210.000/hari (alat 2, 3, 5, 7, 8,
  9), Camping Keluarga Rp180.000/hari (alat 1, 6×2, 7, 8), Pendaki Solo
  2 Hari Rp155.000/hari (alat 2, 3, 6, 9). Deposit 1.200.000 /
  850.000 / 900.000.
- "Paling laris" di data live tipis: hanya alat 1 punya booking
  non-cancelled (1 booking, 2 unit). Peringkat terisi sendiri begitu
  ada booking nyata baru; jangan menaikkan angka manual.
- "Rekomendasi untukmu" BUKAN personalisasi: rating tertinggi, lalu
  total_bookings, satu alat per kategori. Di seed: Tenda Kapasitas
  4 Orang, Carrier 60L Eiger, Sleeping Bag Suhu -5°C.
- Demo login: admin@outdoorrent.com dan customer@test.com, password
  password123 (jangan tampilkan di halaman).

## Yang TIDAK boleh berubah

- Semua logika: lib/data.ts, lib/supabase.ts, lib/auth.tsx,
  lib/cart.tsx, lib/seed.ts, lib/format.ts, lib/types.ts (hanya
  pemakaian packages.ts yang baru; types.ts dan seed.ts ditambah
  secara aditif oleh backend v3, jangan dikembalikan).
- Komponen fungsional: RentalDates, AddToCart, ProofLink,
  EquipmentPhoto.
- Perbaikan yang dipertahankan: bug kategori (filter + pill ikut
  query URL), header mobile satu baris + hide-on-scroll, toolbar
  katalog tidak sticky, tombol "Lihat Detail" (bukan "Beli"), harga
  sewa per hari + deposit + stok terlihat, bukti bayar signed URL,
  kredensial demo JANGAN ditampilkan di halaman.
- JANGAN ada harga coret, persentase diskon, voucher, harga beli,
  atau promo karangan. Ini tetap sewa.
- Foto referensi di web/public/images tetap, dikreditkan di footer.
- Ikuti ~/workspace/design.md anti AI slop, dengan penyimpangan yang
  dicatat di atas (kicker, penomoran 01/02/03, scrim foto).
- Migrasi v3 (packages, equipment_checks, popular_equipment) BELUM
  dijalankan live saat rebuild ini ditulis; kode tahan bila tabel
  belum ada (fallback seed, jangan crash). Lihat supabase/BACKEND_V3.md
  §2 untuk urutan menjalankan migrasi dan verifikasi live.
