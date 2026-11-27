"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EquipmentCard } from "@/components/EquipmentCard";
import { rentalDays } from "@/lib/format";
import type { Category, Equipment, EquipmentImage } from "@/lib/types";

/**
 * Katalog v3 (frame Katalog — Light di design/outdoorrent-v3.pen): H1
 * "Katalog alat.", toolbar SATU bar statis TIDAK sticky (cari +
 * Kategori + Urutkan + "11 alat · 5 kategori"), grid 3 kolom kartu
 * spesifikasi ala Outpost (foto, harga/hari, tabel spesifikasi
 * ber-hairline, deposit, tersisa, tombol "Lihat Detail").
 * Filter + pill ikut query URL (bug fix 18 Nov dipertahankan).
 */
export function CatalogClient({
  categories,
  equipments,
  images,
}: {
  categories: Category[];
  equipments: Equipment[];
  images: EquipmentImage[];
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialCategory = params.get("kategori") ?? "semua";
  const start = params.get("start") ?? "";
  const end = params.get("end") ?? "";
  const days = start && end ? rentalDays(start, end) : null;

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("populer");

  // State harus mengikuti URL: navigasi client-side antar kategori di
  // /katalog tidak me-remount komponen ini, jadi useState(initial)
  // saja membuat grid macet di kategori pertama yang dipilih.
  useEffect(() => {
    setCategory(params.get("kategori") ?? "semua");
    setQuery(params.get("q") ?? "");
  }, [params]);

  // Dropdown juga menulis ke URL, supaya pill aktif di header ikut
  // berubah saat kategori diganti dari halaman katalog.
  function changeCategory(value: string) {
    setCategory(value);
    const next = new URLSearchParams(params.toString());
    if (value === "semua") next.delete("kategori");
    else next.set("kategori", value);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const filtered = useMemo(() => {
    let list = equipments.filter((e) => e.is_active);
    if (category !== "semua") {
      list = list.filter((e) => e.category_id === Number(category));
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          (e.description ?? "").toLowerCase().includes(q),
      );
    }
    const sorted = [...list];
    if (sort === "termurah") sorted.sort((a, b) => Number(a.price_per_day) - Number(b.price_per_day));
    else if (sort === "termahal") sorted.sort((a, b) => Number(b.price_per_day) - Number(a.price_per_day));
    else if (sort === "rating") sorted.sort((a, b) => Number(b.rating_avg) - Number(a.rating_avg));
    else sorted.sort((a, b) => Number(b.total_bookings) - Number(a.total_bookings));
    return sorted;
  }, [equipments, query, category, sort]);

  const activeCount = equipments.filter((e) => e.is_active).length;

  return (
    <>
      <div className="filters" role="search">
        <div className="filter-cell filter-search">
          <span aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <label htmlFor="q" className="sr-only">Cari alat</label>
          <input
            id="q"
            type="search"
            placeholder="Cari alat…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="filter-cell">
          <label htmlFor="kategori" className="sr-only">Kategori</label>
          <select id="kategori" value={category} onChange={(e) => changeCategory(e.target.value)} aria-label="Kategori">
            <option value="semua">Kategori: Semua</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>Kategori: {c.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-cell">
          <label htmlFor="urut" className="sr-only">Urutkan</label>
          <select id="urut" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan">
            <option value="populer">Urutkan: Paling laris</option>
            <option value="termurah">Urutkan: Harga termurah</option>
            <option value="termahal">Urutkan: Harga termahal</option>
            <option value="rating">Urutkan: Rating tertinggi</option>
          </select>
        </div>
        <p className="filter-count">
          {filtered.length === activeCount
            ? `${activeCount} alat · ${categories.length} kategori`
            : `${filtered.length} dari ${activeCount} alat`}
        </p>
      </div>

      {days !== null && (
        <p className="catalog-note">
          Periode sewa {start} sampai {end}, {days} hari. Harga di kartu adalah harga per hari.
        </p>
      )}

      {filtered.length === 0 ? (
        <p>Tidak ada alat yang cocok dengan pencarian. Coba kata kunci atau kategori lain.</p>
      ) : (
        <div className="eq-grid">
          {filtered.map((eq: Equipment) => (
            <EquipmentCard
              key={eq.id}
              equipment={eq}
              images={images}
              categoryName={categories.find((c) => c.id === eq.category_id)?.name}
              detailed
            />
          ))}
        </div>
      )}

      <p className="catalog-note" style={{ marginTop: 32 }}>
        Harga sewa per hari. Deposit kembali saat alat kembali. Toolbar filter
        di atas tidak sticky.
      </p>
    </>
  );
}
