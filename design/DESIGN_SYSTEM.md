# OutdoorRent — Design System v2 (Field Notes)

Rebuild visual total, 27 Nov 2026. Desain di `design/outdoorrent-v2.pen`
(frame `Foundation v2` + frame `Home — Light`), file ini kontrak
implementasi kodenya. Logika dan data TIDAK berubah: Supabase, katalog,
keranjang, checkout, pesanan, admin, semua alur tetap.

## Ide (design.md langkah 4)

"Sewa alat outdoor menjadi daftar persiapan pendakian yang bisa
dicentang." Satu live thing: bar tanggal yang menghitung harga langsung
(sudah ada) + adegan gunung 3D di hero (sudah ada, dipertahankan).

## Referensi yang dipakai (dibuka live 27 Nov 2026)

- Anymo (anymo.app/rent/camping): kategori dulu, 3 langkah cara sewa,
  FAQ, copy jujur.
- Hygglo / Fat Llama (hibombo.com/portfolio/hygglo): satu desain dua
  brand lewat token; harga di depan; halaman order dibangun di sekitar
  kalender (pilih tanggal, total langsung muncul).
- Red Bull Tenerife (dibaca 18 Nov 2026): judul raksasa huruf besar
  semua, foto full-bleed, kicker kecil, ritme gambar besar-judul
  besar-teks pendek.
- LowerGear (lowergear.com): paket dan isi kotak yang jujur, a la carte
  vs paket.
- Saaspo 3D (saaspo.com/assets/3d): galeri landing 3D (Obsidian,
  Oscilar, Chutes, Scotch, Para).
- Linear (tastekit.dev/gallery/apps/linear, di luar zona nyaman):
  elevasi bertingkat lewat luminansi, satu family tipografi, tracking
  ketat, hairline, motion cepat 100-300ms, bab bernomor, perangkat
  editorial dua nada.

Tidak ada rating, testimoni, statistik, foto, atau logo referensi yang
disalin. Semua angka di desain adalah data seed asli (lihat bawah).

## Token (juga di Variables file .pen, Light + Dark)

Light dulu. Dark mengikuti tema yang sama dengan nilai di bawah.

| Token | Light | Dark |
| --- | --- | --- |
| ground | #f6f4ec | #0e1510 |
| ground2 | #ece9dc | #131c15 |
| surface | #ffffff | #18241b |
| surface2 | #f0ede2 | #1e2c21 |
| ink | #14261a | #ece9df |
| ink-soft | #4a574c | #a9b3a6 |
| line | #d8d2c0 | #2c3a2e |
| accent | #e4571e | #f06a2e |
| accent-dark | #c7430f | #ff7d45 |
| pine | #0f2a1a | #0f2a1a |
| moss | #1e6b3a | #1e6b3a |
| ember | #f06a2e | #f06a2e |
| ok | #1e6b3a | #1e6b3a |
| warn | #8a5a00 | #8a5a00 |
| bad | #b3261e | #b3261e |

Radius: tombol/input 4px, dalam 8px, kartu/panel **12px** (berubah dari
20px — geometri baru yang paling kelihatan), chip/pil 999px.
Spacing: 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 120. Section desktop
120px, HP 64px. Container 1280px (berubah dari 1180px), gutter 24px
desktop, 16px HP.

## Tipografi

- Display: Archivo 900, uppercase, tracking -0.015em, leading 0.95.
  H1 hero clamp(48px, 8vw, 104px) desktop, clamp(36px, 10vw, 52px) HP.
- H2 section: Fraunces 800, 56px desktop (berubah dari 44px),
  36px HP, leading 1.0, tracking -0.02em.
- H3: Archivo 800, 24px.
- Body: Archivo 400, 17px, leading 1.55, ink-soft untuk pendukung.
- Lead: 22px.
- Kicker: Archivo 700, 13px, uppercase, tracking +0.08em, ink-soft
  (ember di atas field gelap). Satu kicker per section, di atas H2.
  Ini pola Red Bull yang sudah disetujui user; dicatat sebagai
  penyimpangan design.md §2 yang melarang eyebrow.
- Meta kecil: 14-15px, 600.

## Komponen bersama (satu sistem, semua halaman)

- **Tombol** (dipertahankan dari revisi 18 Nov): datar satu warna isi,
  tanpa gradien/bayangan, radius 4px, hover hanya menggelapkan,
  tekan turun 1px, fokus outline ink 3px offset 3px, nonaktif abu
  datar. Primer ember, pine, ghost border ink 2px. Tangga 36/48/56px.
  Ghost di hero: latar krem solid #faf7f1 (kontras 13,3:1).
- **Kartu alat (anatomi baru)**: foto 3/2 (berubah dari 4/3), tanpa
  chip kategori di atas foto. Isi: kicker kategori teks polos 13px
  caps, judul 20px/800 dua baris, harga 22px/900 "Rp75.000 / hari",
  meta 14px "Deposit Rp300.000 · Tersisa 10", tombol pine full-width
  "Tambah ke Keranjang" menempel di bawah (margin-top auto).
  Hover: garis tepi menggelap, foto zoom 1.06. Radius 12px.
- **Kartu kategori**: foto 4/5, label datar di bawah foto (bukan
  menumpuk di atas foto): nama 16px/800 satu baris ellipsis + jumlah
  alat 14px di baris kedua. Grid 5 kolom desktop, 3 di 900px, 2 di
  560px.
- **Header**: kaca seperti sekarang + hide-on-scroll (dipertahankan).
  Desktop: logo kiri, search tengah, Keranjang/Masuk/Daftar kanan.
  Mobile ≤560px: satu baris (logo + ikon keranjang badge + Masuk +
  Daftar), Daftar hilang ≤380px. Strip kategori di bawah header.
- **Footer**: gradien hutan + wordmark besar (dipertahankan).
- **Input/select/textarea**: radius 4px, border line, fokus accent
  + ring 3px rgba accent 0.22.
- **Status**: pil 999px, warna semantik, tanpa dot.
- **Tabel (Operate)**: hairline, header ground2, baris hover ground2,
  15px. Tab admin: segmented control radius 4px, aktif pine datar.
- **Field gelap**: tepat satu section gelap (pine #0f2a1a, teks krem,
  aksen ember) per halaman, dipakai untuk "Cara sewa" di home.
  Admin sidebar tetap pine gelap.

## Per halaman

- **Home**: kicker "OUTDOORRENT — SEWA ALAT OUTDOOR" di atas H1
  (baru). H1 dua baris seperti sekarang. Subheadline panel gelap
  (dipertahankan). CTA primer + ghost krem (dipertahankan). Pita
  gunung 3D Three.js di zona headline (dipertahankan). Foto hero
  full-bleed 520px desktop (berubah dari clamp 320-560px, jadi
  bidang dominan). Bar tanggal menumpang di sambungan foto (dipertahankan).
  Kategori dengan kicker + H2 Fraunces 56px. Populer 3 kolom dengan
  kartu anatomi baru. "Cara sewa" sebagai field gelap penuh (baru).
  Footer.
- **Katalog**: H1 "Katalog alat." + kicker "KATALOG". Toolbar filter
  menempel (sticky, top di bawah header): search + select kategori +
  select urut harga, dalam satu bar. Grid kartu anatomi baru, 3 kolom.
  Filter ikut query URL (bug fix 18 Nov dipertahankan).
- **Detail alat**: breadcrumb (dipertahankan). Galeri kiri 7fr, foto
  3/2 (berubah dari 4/3). Info kanan 6fr: kicker kategori, H1 nama,
  rating + ulasan, deskripsi penuh, harga/hari besar, deposit, stok.
  **Panel harga kalender-dulu (pola Hygglo, baru)**: tanggal ambil
  dan kembali di atas, jumlah, rincian sewa per hari, total besar,
  tombol "Tambah ke Keranjang" pine full-width. Panel sticky desktop.
  Keterangan sewa di kolom kiri bawah foto (dipertahankan). Ulasan
  sebagai kartu (dipertahankan).
- **Keranjang**: H1 "Keranjang." + kicker. Item: foto 120x90, nama,
  harga/hari, qty stepper, subtotal, hapus. Ringkasan sticky kanan:
  subtotal, deposit, total, tombol checkout primer.
- **Checkout**: H1 "Checkout." + kicker. Dua kolom: form (nama,
  telepon, alamat ambil, catatan) + ringkasan pesanan + total.
  Tombol "Buat Pesanan" primer.
- **Pesanan**: H1 "Pesanan Saya." + kicker. Kartu pesanan (bukan
  tabel padat): nomor, tanggal, status pil, total, tombol lihat
  detail + unggah bukti bayar. Bukti bayar lewat signed URL
  (dipertahankan).
- **Profil**: H1 "Profil." + kicker. Form nama/telepon/alamat,
  tombol simpan, info akun (email, peran).
- **Masuk / Daftar**: form sempit 520px di tengah, H1 + satu kalimat,
  tautan silang ("Belum punya akun? Daftar" dan sebaliknya).
- **Akun Saya (/dashboard)**: sapaan + tautan cepat biasa + pesanan
  aktif sebagai kartu (bukan dashboard ala admin, dipertahankan).
- **Admin**: sidebar pine (dipertahankan), konten Operate: H1 per
  tab, stat 4 kartu, tab segmented, tabel hairline, bukti bayar
  tampil lewat ProofLink signed URL (dipertahankan).

## Motion (dipertahankan + Linear: cepat)

- Gunung 3D Three.js di hero, tombol Jeda animasi, reduced motion
  satu frame statis (dipertahankan).
- Intro loader 1,6 detik sekali per tab (dipertahankan).
- Scroll reveal view-timeline (dipertahankan).
- Press tombol: translateY(1px), 160ms (dipertahankan).
- Semua gerakan transform/opacity saja, fallback reduced motion.

## Data seed asli (jangan dikarang)

- 11 alat aktif, 5 kategori, 5 booking, 1 ulasan.
- Tenda Kapasitas 4 Orang Rp75.000/hari, deposit Rp300.000, stok 10.
- Carrier 60L Eiger Rp50.000/hari, deposit Rp400.000, stok 12.
- Sleeping Bag Suhu -5°C Rp40.000/hari, deposit Rp200.000, stok 15.
- Tenda 6 Orang Family Rp100.000/hari, deposit Rp500.000, stok 5.
- Kategori: Tenda 4, Carrier 2, Sleeping Bag 2, Peralatan Masak 2,
  Perlengkapan Hiking 1 aktif (Headlamp nonaktif).
- Demo login: admin@outdoorrent.com dan customer@test.com, password
  password123 (jangan tampilkan di halaman).

## Yang TIDAK boleh berubah

- Semua logika: lib/data.ts, lib/supabase.ts, lib/auth.tsx,
  lib/cart.tsx, lib/seed.ts, lib/format.ts, lib/types.ts.
- Komponen fungsional: RentalDates, AddToCart, ProofLink,
  HeroDepth (Three.js), IntroLoader, Tilt (boleh dipakai ulang).
- Perbaikan yang dipertahankan: bug kategori (filter + pill ikut
  query URL), kontras hero (headline 13,30:1, subheadline panel
  gelap minimal 7,28:1), header mobile satu baris + hide-on-scroll,
  tombol radius 4px, gerakan scroll.
- Foto referensi di web/public/images tetap, dikreditkan di footer.
- Ikuti ~/workspace/design.md anti AI slop, dengan penyimpangan 3D
  yang sudah disetujui user dan kicker Red Bull di atas.
