import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPackageDetail, fetchPackages, packageTotals } from "@/lib/packages";
import { formatRupiah } from "@/lib/format";

/**
 * Detail paket v3: isi paket (daftar alat + harga) dengan tautan ke
 * detail tiap alat, dan harga paket yang diaudit dari itemnya.
 * BATASAN (keputusan backend v3, jangan dibuat diam-diam): checkout
 * paket sebagai satu baris pesanan BELUM ada. Tidak ada tabel
 * booking_packages dan tidak ada logika stok paket. Cara sewa paket =
 * sewa alat-alatnya satu per satu lewat halaman detail masing-masing.
 * Itu ditulis jelas di halaman ini.
 */
export async function generateStaticParams() {
  const { packages } = await fetchPackages();
  return packages.map((p) => ({ slug: p.slug }));
}

export default async function PackageDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { pkg, items, isDemo } = await fetchPackageDetail(slug);
  if (!pkg) notFound();
  const totals = packageTotals(items);

  return (
    <div className="wrap">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/paket">Paket Pendakian</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{pkg.name}</span>
      </nav>

      <div className="section" style={{ paddingTop: 32 }}>
        <header className="page-head">
          <p className="kicker">Paket Pendakian</p>
          <h1>{pkg.name}</h1>
          {pkg.description && <p>{pkg.description}</p>}
        </header>
        {isDemo && (
          <p className="form-error" style={{ marginBottom: 24 }}>
            Mode contoh: Supabase belum terhubung atau tabel paket belum ada di
            live, data yang tampil adalah data seed.
          </p>
        )}

        <dl className="spec-table" aria-label="Ringkasan paket" style={{ marginBottom: 32, maxWidth: 640 }}>
          <div className="spec-row">
            <dt>Harga paket / hari</dt>
            <dd>{formatRupiah(Number(pkg.price_per_day))}</dd>
          </div>
          <div className="spec-row">
            <dt>Jumlah harga alat / hari</dt>
            <dd>{formatRupiah(totals.pricePerDay)}</dd>
          </div>
          <div className="spec-row">
            <dt>Deposit</dt>
            <dd>{formatRupiah(Number(pkg.deposit))}</dd>
          </div>
          {pkg.duration_days && (
            <div className="spec-row">
              <dt>Durasi</dt>
              <dd>{pkg.duration_days} hari</dd>
            </div>
          )}
          <div className="spec-row">
            <dt>Isi paket</dt>
            <dd>
              {totals.itemCount} alat · {items.length} jenis
            </dd>
          </div>
        </dl>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Isi paket.</h2>
        {items.length === 0 ? (
          <p>Isi paket belum tercatat.</p>
        ) : (
          <div className="pkg-items">
            {items.map((item) => (
              <div key={item.id} className="pkg-item">
                <div>
                  <h3>
                    {item.equipment ? (
                      <Link href={`/alat/${item.equipment.id}`}>{item.equipment.name}</Link>
                    ) : (
                      `Alat #${item.equipment_id}`
                    )}
                  </h3>
                  <p className="pkg-item-meta">
                    {item.quantity} unit · {formatRupiah(Number(item.price_per_day))} / hari
                    {item.quantity > 1 &&
                      ` · ${formatRupiah(Number(item.price_per_day) * item.quantity)} / hari`}
                  </p>
                </div>
                {item.equipment && (
                  <Link href={`/alat/${item.equipment.id}`} className="btn btn-ghost btn-small">
                    Sewa alat ini
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}

        <aside className="pkg-note" aria-label="Cara sewa paket">
          <h2>Cara sewa paket.</h2>
          <p>
            Paket belum bisa disewa sebagai satu pesanan. Sewa alat-alat di
            atas satu per satu lewat tombol &ldquo;Sewa alat ini&rdquo;, pilih
            tanggal dan jumlah yang sama di tiap alat, lalu checkout sekali
            dari keranjang. Harga dan deposit di keranjang dihitung per alat,
            sama seperti sewa biasa.
          </p>
        </aside>

        <Link href="/paket" className="btn btn-ghost">
          Kembali ke Daftar Paket
        </Link>
      </div>
    </div>
  );
}
