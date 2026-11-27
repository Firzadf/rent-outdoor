import Link from "next/link";
import { fetchPackages } from "@/lib/packages";
import { formatRupiah } from "@/lib/format";

/**
 * Daftar paket v3: paket pendakian siap jalan dari tabel packages
 * (migrasi 20261127000004). Bila tabel belum ada di live, fetchPackages
 * jatuh ke seed yang sama dengan migrasi, bukan crash. Harga paket =
 * jumlah harga alat-alatnya, tanpa diskon karangan.
 */
export default async function PaketListPage() {
  const { packages, isDemo } = await fetchPackages();

  return (
    <div className="wrap section reveal">
      <header className="page-head">
        <p className="kicker">Paket Pendakian</p>
        <h1>Paket pendakian.</h1>
        <p>
          {packages.length} paket siap jalan. Harga paket adalah jumlah harga
          alat-alat di dalamnya, per hari. Deposit dibayar bersama sewa dan
          dikembalikan setelah alat kembali.
        </p>
      </header>
      {isDemo && (
        <p className="form-error" style={{ marginBottom: 24 }}>
          Mode contoh: Supabase belum terhubung atau tabel paket belum ada di
          live, data yang tampil adalah data seed.
        </p>
      )}
      {packages.length === 0 ? (
        <p>Belum ada paket aktif.</p>
      ) : (
        <div className="pkg-grid">
          {packages.map((pkg) => (
            <article key={pkg.id} className="card">
              <div className="card-body">
                <p className="card-kicker">Paket Pendakian</p>
                <h3 className="card-title">
                  <Link href={`/paket/${pkg.slug}`}>{pkg.name}</Link>
                </h3>
                <p className="card-price">
                  {formatRupiah(Number(pkg.price_per_day))}
                  <span className="card-per"> / hari</span>
                </p>
                <p className="card-meta">
                  Deposit {formatRupiah(Number(pkg.deposit))}
                  {pkg.duration_days ? ` · ${pkg.duration_days} hari` : ""}
                </p>
                {pkg.description && (
                  <p style={{ color: "var(--ink-soft)", fontSize: 15 }}>{pkg.description}</p>
                )}
                <Link href={`/paket/${pkg.slug}`} className="btn btn-block">
                  Lihat Paket
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="catalog-note" style={{ marginTop: 32 }}>
        Paket disewa dengan cara menyewa alat-alat di dalamnya satu per satu
        lewat halaman detail masing-masing. Checkout paket sebagai satu
        pesanan belum tersedia.
      </p>
    </div>
  );
}
