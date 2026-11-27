import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { Equipment, EquipmentImage } from "@/lib/types";
import { EquipmentPhoto } from "./EquipmentPhoto";

/**
 * Kartu alat v2 (Design System v2): foto 3/2, tanpa chip kategori di
 * atas foto. Isi: kicker kategori teks polos 13px caps, judul 20px/800
 * dua baris, harga 22px/900, meta 14px "Deposit Rp300.000 · Tersisa 10",
 * tombol pine full-width menempel di bawah (margin-top auto).
 * Tombol membuka halaman detail, tempat aksi "Tambah ke Keranjang"
 * berada bersama pilihan tanggal dan jumlah, jadi labelnya tetap
 * "Lihat Detail" dan bukan "Tambah ke Keranjang" yang menyesatkan.
 */
export function EquipmentCard({
  equipment,
  images,
  categoryName,
}: {
  equipment: Equipment;
  images: EquipmentImage[];
  categoryName?: string;
}) {
  const outOfStock = equipment.stock <= 0;
  return (
    <article className="card">
      <Link href={`/alat/${equipment.id}`} className="card-media" aria-label={equipment.name}>
        <EquipmentPhoto equipment={equipment} images={images} className="card-img" />
      </Link>
      <div className="card-body">
        <p className="card-kicker">{categoryName ?? ""}</p>
        <h3 className="card-title">
          <Link href={`/alat/${equipment.id}`}>{equipment.name}</Link>
        </h3>
        <p className="card-price">
          {formatRupiah(Number(equipment.price_per_day))}
          <span className="card-per"> / hari</span>
        </p>
        <p className="card-meta">
          Deposit {formatRupiah(Number(equipment.deposit))} · Tersisa {equipment.stock}
        </p>
        <Link
          href={`/alat/${equipment.id}`}
          className="btn btn-block"
          aria-disabled={outOfStock}
        >
          {outOfStock ? "Stok Habis" : "Lihat Detail"}
        </Link>
      </div>
    </article>
  );
}
