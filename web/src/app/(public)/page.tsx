import Image from "next/image";
import Link from "next/link";
import { fetchCatalog } from "@/lib/data";
import {
  fetchLatestEquipmentChecks,
  fetchPackages,
  fetchPopularEquipment,
} from "@/lib/packages";
import { formatRupiah } from "@/lib/format";
import { EquipmentCard } from "@/components/EquipmentCard";
import { RentalDates } from "@/components/RentalDates";
import { PHOTO_BY_CATEGORY } from "@/lib/seed";

/**
 * Home v3 (Design System v3 "Verdant Ark", frame Home — Light di
 * design/outdoorrent-v3.pen): toko online modern yang dibuka seperti
 * majalah petualangan. BEDA TOTAL dari v2: hero bukan lagi headline
 * dua baris di atas field datar + gunung 3D + foto di bawahnya, melainkan
 * satu foto full-bleed 640px dengan chip kategori di atas foto dan
 * headline "NAIK." di kaki foto; lalu strip kepercayaan, 6 tile
 * kategori, rail "Paling laris", "Rekomendasi untukmu" + tile paket
 * gelap, editorial "Cerita dari Jalur", "Cara sewa", dan satu field
 * gelap ark berisi statistik + CTA. Gunung 3D Three.js (HeroDepth) dan
 * IntroLoader v2 DIHAPUS karena tidak cocok dengan bahasa photo-led ini.
 *
 * Aturan data (jujur, tidak dikarang):
 * - "Paling laris": peringkat dari view popular_equipment (booking
 *   nyata, bukan cancelled/rejected). Bila view belum ada di live
 *   (migrasi v3 belum dijalankan), fetchPopularEquipment jatuh ke seed
 *   yang sama, dan bila itu pun kosong, jatuh ke urutan total_bookings
 *   seperti v2. Urutan seri: bookings, lalu unit, lalu id.
 * - "Rekomendasi untukmu": BUKAN personalisasi. Tidak ada data kategori
 *   atau destinasi terakhir pengguna, jadi aturannya sederhana dan
 *   ditulis apa adanya: rating tertinggi dulu, lalu total_bookings,
 *   satu alat per kategori supaya ragam. Di data seed hasilnya Tenda
 *   Kapasitas 4 Orang, Carrier 60L Eiger, Sleeping Bag Suhu -5°C.
 * - Statistik field gelap dihitung dari katalog: alat aktif, kategori,
 *   dan stok terbanyak. Di seed: 11, 5, 30 (Trekking Pole).
 * - "Alat dicek sebelum kirim": janji ini didukung view
 *   latest_equipment_checks; di detail alat, baris pemeriksaan terakhir
 *   tampil bila ada. Di home, janji ditulis sebagai janji layanan,
 *   bukan sebagai angka.
 */
export default async function HomePage() {
  const { categories, equipments, images, isDemo } = await fetchCatalog();
  const { packages } = await fetchPackages();
  const popularData = await fetchPopularEquipment(4);
  const latestChecks = await fetchLatestEquipmentChecks();
  const active = equipments.filter((e) => e.is_active);
  const catCount = (id: number) => active.filter((e) => e.category_id === id).length;
  const catName = (id: number) => categories.find((c) => c.id === id)?.name ?? "";
  const checkedCount = latestChecks.checks.length;

  // Paling laris dari booking nyata (view), lengkapi dari total_bookings
  // bila view mengembalikan kurang dari 4 alat.
  const byId = new Map(active.map((e) => [e.id, e]));
  const popular: typeof active = [];
  for (const row of popularData.equipments) {
    const eq = byId.get(row.equipment_id);
    if (eq && !popular.some((p) => p.id === eq.id)) popular.push(eq);
  }
  if (popular.length < 4) {
    const rest = [...active]
      .filter((e) => !popular.some((p) => p.id === e.id))
      .sort((a, b) => Number(b.total_bookings) - Number(a.total_bookings) || Number(b.rating_avg) - Number(a.rating_avg));
    popular.push(...rest.slice(0, 4 - popular.length));
  }

  // Rekomendasi: rating tertinggi, lalu total_bookings, satu per kategori.
  const recommended: typeof active = [];
  const seenCats = new Set<number>();
  for (const eq of [...active].sort(
    (a, b) => Number(b.rating_avg) - Number(a.rating_avg) || Number(b.total_bookings) - Number(a.total_bookings),
  )) {
    if (seenCats.has(eq.category_id)) continue;
    seenCats.add(eq.category_id);
    recommended.push(eq);
    if (recommended.length === 3) break;
  }

  const maxStock = active.reduce((m, e) => Math.max(m, Number(e.stock)), 0);
  const firstPackage = packages[0];

  return (
    <>
      {isDemo && (
        <div className="demo-banner">
          <div className="wrap">
            Mode contoh: Supabase belum terhubung, data yang tampil adalah data seed.
            Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di{" "}
            <code>.env.local</code> untuk memakai data live.
          </div>
        </div>
      )}

      <section className="hero-photo" aria-label="Pendakian">
        <Image
          src="/images/hero.jpg"
          alt="Tenda di pegunungan saat matahari terbit"
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="wrap hero-copy">
          <div>
            <p className="kicker">OutdoorRent — Sewa Alat Outdoor</p>
            <h1>NAIK.</h1>
          </div>
          <p className="hero-sub">
            Tenda, carrier, dan sleeping bag per hari. Ambil, pakai, kembalikan.
          </p>
        </div>
        <div className="wrap hero-chips">
          <Link href="/katalog?kategori=1">Tenda</Link>
          <Link href="/katalog?kategori=2">Carrier</Link>
          <Link href="/katalog?kategori=3">Sleeping Bag</Link>
          <Link href="/paket">Paket Pendakian</Link>
        </div>
      </section>

      <div className="hero-dates">
        <div className="wrap">
          <RentalDates />
        </div>
      </div>

      <section className="trust" aria-label="Janji layanan">
        <div className="wrap trust-grid">
          <div className="trust-item">
            <h3>Alat dicek sebelum kirim</h3>
            <p>Setiap alat diperiksa sebelum berangkat.</p>
          </div>
          <div className="trust-item">
            <h3>Deposit kembali</h3>
            <p>Deposit kembali utuh saat alat kembali.</p>
          </div>
          <div className="trust-item">
            <h3>Stok real-time</h3>
            <p>Stok di katalog sama dengan stok gudang.</p>
          </div>
          <div className="trust-item">
            <h3>Bantuan admin</h3>
            <p>Admin siap bantu pilih alat yang cocok.</p>
          </div>
        </div>
      </section>

      <section className="section reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Kategori</p>
              <h2>Mau naik ke mana dulu?</h2>
            </div>
          </div>
          <div className="cat-grid">
            {categories.slice(0, 4).map((cat) => (
              <Link key={cat.id} href={`/katalog?kategori=${cat.id}`} className="cat-cell">
                <span className="cat-media">
                  <Image
                    src={PHOTO_BY_CATEGORY[cat.id] ?? "/images/hero.jpg"}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 560px) 50vw, (max-width: 900px) 33vw, 16vw"
                  />
                </span>
                <span className="cat-label">
                  <span className="cat-name">{cat.name}</span>
                  <span className="cat-count">{catCount(cat.id)} alat</span>
                </span>
              </Link>
            ))}
            <Link href="/paket" className="cat-cell cat-cell-ark">
              <span className="cat-media">
                <Image
                  src="/images/pendaki-jalur.jpg"
                  alt="Pendaki di jalur pegunungan"
                  fill
                  sizes="(max-width: 560px) 50vw, (max-width: 900px) 33vw, 16vw"
                />
                <span className="cat-scrim" aria-hidden="true" />
              </span>
              <span className="cat-label">
                <span className="cat-name">Paket Pendakian</span>
                <span className="cat-count">Siap jalan</span>
              </span>
            </Link>
            <Link href="/katalog" className="cat-cell cat-cell-ark">
              <span className="cat-media">
                <Image
                  src="/images/tenda-malam.jpg"
                  alt="Tenda di malam hari"
                  fill
                  sizes="(max-width: 560px) 50vw, (max-width: 900px) 33vw, 16vw"
                />
                <span className="cat-scrim" aria-hidden="true" />
              </span>
              <span className="cat-label">
                <span className="cat-name cat-name-leaf">Lihat semua</span>
                <span className="cat-count">{active.length} alat</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-alt reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Paling laris — dari data sewa nyata</p>
              <h2>Paling laris.</h2>
            </div>
            <p>
              Diurutkan dari jumlah booking nyata, bukan dari angka pajangan.
              {checkedCount > 0 && ` ${checkedCount} alat sudah diperiksa sebelum kirim.`}
            </p>
          </div>
          <div className="eq-grid eq-grid-4">
            {popular.map((eq) => (
              <EquipmentCard
                key={eq.id}
                equipment={eq}
                images={images}
                categoryName={catName(eq.category_id)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Rekomendasi untukmu</p>
              <h2>Rekomendasi untukmu.</h2>
            </div>
            <p>
              Bukan personalisasi: dipilih dari rating tertinggi, lalu jumlah
              sewa, satu alat per kategori.
            </p>
          </div>
          <div className="eq-grid eq-grid-4">
            {recommended.map((eq) => (
              <EquipmentCard
                key={eq.id}
                equipment={eq}
                images={images}
                categoryName={catName(eq.category_id)}
              />
            ))}
            <div className="pkg-tile">
              <p className="kicker">Paket Pendakian</p>
              <h3>Satu paket, semua beres.</h3>
              <p>
                Tenda, carrier, dan sleeping bag dalam satu paket siap jalan.
                {firstPackage
                  ? ` Mulai ${formatRupiah(Number(firstPackage.price_per_day))} / hari.`
                  : ""}
              </p>
              <Link href="/paket" className="btn btn-primary">
                Lihat Paket
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt reveal" id="cerita">
        <div className="wrap editorial">
          <div className="editorial-media">
            <Image
              src="/images/pendaki-tebing.jpg"
              alt="Pendaki di tebing pegunungan"
              fill
              sizes="(max-width: 900px) 100vw, 50vw"
            />
          </div>
          <div>
            <p className="kicker">Cerita dari Jalur</p>
            <h2>Panduan pendakian pertama: bawa apa saja?</h2>
            <p>
              Tenda, carrier, sleeping bag, dan peralatan masak. Empat barang
              ini cukup untuk pendakian pertama, tanpa membeli semuanya.
            </p>
            <div className="story-links">
              <Link href="/katalog?kategori=3">
                <span>Cara memilih sleeping bag -5°C</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/katalog?kategori=1">
                <span>Malam pertama di tenda: apa yang disiapkan</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <Link href="/katalog" className="btn btn-ghost">
              Lihat alat pendakian
            </Link>
          </div>
        </div>
      </section>

      <section className="section reveal" id="cara-sewa">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Cara sewa</p>
              <h2>Tiga langkah, langsung jalan.</h2>
            </div>
          </div>
          <div className="how">
            <div className="how-item">
              <span className="how-num">01</span>
              <h3>Pilih alat dan tanggal</h3>
              <p>
                Tentukan tanggal ambil dan kembali, lalu pilih alat dan
                jumlahnya. Harga sewa dan deposit dihitung langsung per hari.
              </p>
            </div>
            <div className="how-item">
              <span className="how-num">02</span>
              <h3>Ambil atau tunggu kirim</h3>
              <p>
                Buat pesanan, lalu transfer dan unggah bukti bayar di halaman
                Pesanan Saya. Admin memverifikasi sebelum alat disiapkan.
              </p>
            </div>
            <div className="how-item">
              <span className="how-num">03</span>
              <h3>Pakai, kembalikan, deposit kembali</h3>
              <p>
                Ambil alat pada tanggal yang dipilih, pakai, lalu kembalikan
                tepat waktu. Deposit kembali setelah alat diperiksa.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section dark-field reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Siap naik?</p>
              <h2>Pesan hari ini, naik akhir pekan.</h2>
            </div>
          </div>
          <div className="field-stats">
            <div className="field-stat">
              <strong>{active.length}</strong>
              <span>Alat aktif</span>
            </div>
            <div className="field-stat">
              <strong>{categories.length}</strong>
              <span>Kategori</span>
            </div>
            <div className="field-stat">
              <strong>{maxStock}</strong>
              <span>Stok terbanyak</span>
            </div>
          </div>
          <Link href="/katalog" className="btn btn-primary btn-lg">
            Lihat Semua Alat
          </Link>
        </div>
      </section>
    </>
  );
}
