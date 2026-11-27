import { Suspense } from "react";
import { fetchCatalog } from "@/lib/data";
import { CatalogClient } from "./CatalogClient";

export default async function KatalogPage() {
  const { categories, equipments, images, isDemo } = await fetchCatalog();
  return (
    <div className="wrap section reveal">
      <header className="page-head">
        <p className="kicker">Katalog</p>
        <h1>Katalog alat.</h1>
        <p>
          {equipments.filter((e) => e.is_active).length} alat aktif dari{" "}
          {categories.length} kategori. Harga per hari, deposit dibayar
          bersama sewa dan dikembalikan setelah alat kembali.
        </p>
      </header>
      {isDemo && (
        <p className="form-error" style={{ marginBottom: 24 }}>
          Mode contoh: Supabase belum terhubung, data yang tampil adalah data seed.
        </p>
      )}
      <Suspense>
        <CatalogClient categories={categories} equipments={equipments} images={images} />
      </Suspense>
    </div>
  );
}
