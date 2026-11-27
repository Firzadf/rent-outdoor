import Link from "next/link";

/**
 * Footer v3 (Design System v3): kertas terang dengan hairline atas,
 * 3 kolom + merek (bukan gradien hutan v2). Kolom: merek, Kategori,
 * Bantuan, OutdoorRent. "Tentang" mengarah ke section editorial di
 * beranda; "Deposit" dan "Pengiriman" mengarah ke section Cara Sewa
 * di beranda yang menjelaskannya (belum ada halaman bantuan sendiri).
 */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <p className="footer-wordmark">OUTDOORRENT</p>
          <p className="footer-note">
            Sewa alat outdoor per hari.
          </p>
        </div>
        <div className="footer-col">
          <h3>Kategori</h3>
          <nav aria-label="Kategori footer">
            <Link href="/katalog?kategori=1">Tenda</Link>
            <Link href="/katalog?kategori=2">Carrier</Link>
            <Link href="/katalog?kategori=3">Sleeping Bag</Link>
            <Link href="/katalog?kategori=4">Peralatan Masak</Link>
          </nav>
        </div>
        <div className="footer-col">
          <h3>Bantuan</h3>
          <nav aria-label="Bantuan footer">
            <Link href="/#cara-sewa">Cara Sewa</Link>
            <Link href="/#cara-sewa">Deposit</Link>
            <Link href="/#cara-sewa">Pengiriman</Link>
            <Link href="/pesanan">Pesanan Saya</Link>
          </nav>
        </div>
        <div className="footer-col">
          <h3>OutdoorRent</h3>
          <nav aria-label="Tautan footer">
            <Link href="/#cerita">Tentang</Link>
            <Link href="/katalog">Katalog</Link>
            <Link href="/paket">Paket Pendakian</Link>
            <Link href="/masuk">Masuk</Link>
          </nav>
        </div>
      </div>
      <div className="wrap footer-credit">
        <p>
          Foto di halaman ini adalah foto referensi dari Unsplash (lisensi Unsplash,
          gratis dipakai), bukan foto unit yang disewakan. Foto asli alat akan
          menggantikan foto referensi begitu diunggah ke bucket equipment-images.
        </p>
        <p>© 2026 OutdoorRent · Sewa alat outdoor per hari · Foto: koleksi web/public/images.</p>
        <p>OutdoorRent, proyek tugas kuliah Sistem Informasi, Universitas Bina Sarana Informatika.</p>
      </div>
    </footer>
  );
}
