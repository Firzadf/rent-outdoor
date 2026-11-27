import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchCatalog, fetchEquipmentDetail } from "@/lib/data";
import { fetchLatestEquipmentChecks } from "@/lib/packages";
import { EquipmentPhoto } from "@/components/EquipmentPhoto";
import { EquipmentCard, primarySpec } from "@/components/EquipmentCard";
import { formatRupiah, formatDate } from "@/lib/format";
import { EQUIPMENT_CHECK_LABEL } from "@/lib/types";
import { AddToCart } from "./AddToCart";

export async function generateStaticParams() {
  const { equipments } = await fetchCatalog();
  return equipments.map((e) => ({ id: String(e.id) }));
}

export default async function EquipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const equipmentId = Number(id);
  if (!Number.isInteger(equipmentId)) notFound();
  const { equipment, images, reviews } = await fetchEquipmentDetail(equipmentId);
  if (!equipment) notFound();
  // images di sini adalah SEMUA gambar katalog, dipakai kartu alat terkait
  // supaya tiap kartu memakai gambarnya sendiri (dulu: images alat ini).
  const { categories, equipments, images: allImages } = await fetchCatalog();
  const categoryName = categories.find((c) => c.id === equipment.category_id)?.name ?? "";
  const related = equipments
    .filter((e) => e.category_id === equipment.category_id && e.id !== equipment.id && e.is_active)
    .slice(0, 3);
  // Pemeriksaan terakhir alat ini (view publik latest_equipment_checks;
  // bila migrasi v3 belum jalan, fallback seed). Baris hanya tampil bila
  // ada datanya, supaya janji "alat dicek sebelum kirim" bisa diverifikasi
  // tanpa mengarang riwayat yang tidak ada.
  const latestChecks = await fetchLatestEquipmentChecks();
  const lastCheck = latestChecks.checks.find((c) => c.equipment_id === equipment.id) ?? null;
  const spec = primarySpec(equipment);

  return (
    <div className="wrap">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/katalog">Katalog</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{equipment.name}</span>
      </nav>

      {/*
        Detail v3 dua kolom: galeri kiri 7fr, info kanan 6fr. Foto 3/2,
        lalu tabel spesifikasi ber-hairline di kolom info (spesifikasi
        pertama diturunkan dari nama alat, plus harga/hari, deposit,
        tersisa, dan pemeriksaan terakhir bila ada), lalu panel harga
        kalender-dulu. Keterangan sewa ada di kolom kiri di bawah foto.
        Satu alat hanya punya satu foto di data, jadi tidak ada galeri
        thumbnail. Tilt v2 dihapus bersama komponennya.
      */}
      <div className="detail">
        <div className="detail-col">
          <div className="detail-media">
            <EquipmentPhoto equipment={equipment} images={images} sizes="(max-width: 900px) 100vw, 55vw" />
          </div>
          <aside className="detail-notes" aria-label="Keterangan sewa">
            <h2>Keterangan sewa.</h2>
            <ul>
              <li>
                <strong>Deposit kembali utuh</strong>
                <p>
                  Deposit dibayar bersama sewa dan dikembalikan setelah alat
                  kembali dalam kondisi baik dan diperiksa.
                </p>
              </li>
              <li>
                <strong>Harga dihitung per hari</strong>
                <p>
                  Sewa dihitung dari harga per hari dikali jumlah hari, dari
                  tanggal ambil sampai tanggal kembali yang dipilih.
                </p>
              </li>
              <li>
                <strong>Ambil dan kembali</strong>
                <p>
                  Ambil alat pada tanggal yang dipilih, pakai, lalu kembalikan
                  tepat waktu pada tanggal kembali.
                </p>
              </li>
            </ul>
          </aside>
        </div>
        <div className="detail-info">
          <p className="kicker">{categoryName}</p>
          <h1>{equipment.name}</h1>
          <p className="detail-rating">
            {equipment.rating_avg > 0
              ? `★ ${Number(equipment.rating_avg).toFixed(1)} dari ${equipment.total_reviews} ulasan`
              : "Belum ada ulasan"}
            {` · Disewa ${equipment.total_bookings} kali`}
          </p>
          <p className="desc">{equipment.description}</p>
          <dl className="spec-table" aria-label="Spesifikasi alat">
            {spec && (
              <div className="spec-row">
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            )}
            <div className="spec-row">
              <dt>Harga / hari</dt>
              <dd>{formatRupiah(Number(equipment.price_per_day))}</dd>
            </div>
            <div className="spec-row">
              <dt>Deposit</dt>
              <dd>{formatRupiah(Number(equipment.deposit))}</dd>
            </div>
            <div className="spec-row">
              <dt>Tersisa</dt>
              <dd>{equipment.stock} unit</dd>
            </div>
            {lastCheck && (
              <div className="spec-row">
                <dt>Terakhir diperiksa</dt>
                <dd>
                  {formatDate(lastCheck.checked_at)} · {EQUIPMENT_CHECK_LABEL[lastCheck.condition]}
                </dd>
              </div>
            )}
          </dl>
          <AddToCart equipment={equipment} />
        </div>
      </div>

      <section className="section reveal" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <p className="kicker">Ulasan</p>
            <h2>Ulasan penyewa.</h2>
          </div>
        </div>
        {reviews.length === 0 ? (
          <p>Belum ada ulasan untuk alat ini.</p>
        ) : (
          <div className="review-grid">
            {reviews.map((r) => (
              <article key={r.id} className="review-card">
                <strong>{r.user_name ?? "Penyewa"}</strong>
                <span className="stars" aria-label={`Rating ${r.rating} dari 5`}>
                  {"★".repeat(r.rating)}
                  {"☆".repeat(Math.max(0, 5 - r.rating))}
                </span>
                <p>{r.comment ?? "-"}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="section reveal" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <div>
              <p className="kicker">Alat terkait</p>
              <h2>Alat lain di kategori {categoryName}.</h2>
            </div>
          </div>
          <div className="eq-grid">
            {related.map((eq) => (
              <EquipmentCard
                key={eq.id}
                equipment={eq}
                images={allImages}
                categoryName={categoryName}
              />
            ))}
          </div>
          <p style={{ marginTop: 16, color: "var(--ink-soft)", fontSize: 15 }}>
            Harga di atas adalah harga per hari. Deposit {formatRupiah(Number(equipment.deposit))} dibayar
            bersama sewa dan dikembalikan setelah alat kembali.
          </p>
        </section>
      )}
    </div>
  );
}
