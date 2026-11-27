import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { Equipment, EquipmentImage } from "@/lib/types";
import { EquipmentPhoto } from "./EquipmentPhoto";

/**
 * Spesifikasi pertama kartu/detail, diturunkan dari nama alat saja
 * (kapasitas tenda, volume carrier, suhu sleeping bag, isi nesting).
 * Bila nama tidak mengandung angka yang bisa dibaca, kembalikan null
 * dan baris spesifikasi tidak ditampilkan, bukan dikarang.
 */
export function primarySpec(equipment: Equipment): { label: string; value: string } | null {
  const name = equipment.name;
  const capacity = name.match(/(\d+)\s*orang/i);
  if (capacity) return { label: "Kapasitas", value: `${capacity[1]} orang` };
  const volume = name.match(/(\d+)\s*L\b/);
  if (volume) return { label: "Volume", value: `${volume[1]} L` };
  const temp = name.match(/-?\d+\s*°C/);
  if (temp) return { label: "Suhu", value: temp[0].replace(/\s/g, "") };
  const pieces = name.match(/(\d+)\s*pcs/i);
  if (pieces) return { label: "Isi", value: `${pieces[1]} pcs` };
  return null;
}

/**
 * Kartu alat v3 (Design System v3, olshop ala Outpost): foto 3/2, tanpa
 * chip kategori di atas foto. Isi: kicker kategori teks polos 13px caps,
 * judul 20px/700 dua baris, harga 22px/900, meta 14px
 * "Deposit Rp300.000 · Tersisa 10", tombol Ark full-width menempel di
 * bawah (margin-top auto). Dengan `detailed`, kartu memakai tabel
 * spesifikasi ber-hairline (dipakai katalog): spesifikasi pertama,
 * Harga/hari, Deposit, Tersisa. Tombol membuka halaman detail, tempat
 * aksi "Tambah ke Keranjang" berada bersama pilihan tanggal dan jumlah,
 * jadi labelnya tetap "Lihat Detail" dan bukan "Tambah ke Keranjang"
 * yang menyesatkan.
 */
export function EquipmentCard({
  equipment,
  images,
  categoryName,
  detailed = false,
}: {
  equipment: Equipment;
  images: EquipmentImage[];
  categoryName?: string;
  detailed?: boolean;
}) {
  const outOfStock = equipment.stock <= 0;
  const spec = primarySpec(equipment);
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
        {detailed ? (
          <dl className="spec-table">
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
              <dd>{equipment.stock}</dd>
            </div>
          </dl>
        ) : (
          <p className="card-meta">
            Deposit {formatRupiah(Number(equipment.deposit))} · Tersisa {equipment.stock}
          </p>
        )}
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
