import { getBrowserClient, isSupabaseConfigured } from "./supabase";
import {
  SEED_EQUIPMENTS,
  SEED_EQUIPMENT_CHECKS,
  SEED_LATEST_EQUIPMENT_CHECKS,
  SEED_PACKAGES,
  SEED_PACKAGE_ITEMS,
  SEED_POPULAR_EQUIPMENT,
} from "./seed";
import type {
  Equipment,
  EquipmentCheck,
  LatestEquipmentCheck,
  Package,
  PackageItem,
  PopularEquipment,
} from "./types";

/**
 * Lapisan data Backend v3: paket, pemeriksaan alat, dan alat terlaris.
 * Mengikuti pola data.ts: bila Supabase belum terkonfigurasi, error, atau
 * tabel/view baru belum ada (migrasi v3 belum dijalankan live), kembalikan
 * seed yang jujur dengan isDemo true, JANGAN crash. File-file lama
 * (data.ts, auth.tsx, cart.tsx) tidak diubah; file ini hanya menambah.
 *
 * Client yang dipakai adalah browser client Supabase (anon key dari env,
 * sesuai spesifikasi tugas v3). Tabel/view baru bisa dibaca publik lewat
 * policy RLS-nya, jadi tidak butuh sesi login untuk katalog paket dan
 * peringkat. Tabel equipment_checks HANYA bisa dibaca staf (RLS):
 * untuk pengguna biasa fetchEquipmentChecks mengembalikan daftar kosong,
 * bukan seed, supaya log internal staf tidak bocor ke publik.
 */

export type PackagesData = {
  packages: Package[];
  /** true bila data berasal dari seed contoh, bukan Supabase live. */
  isDemo: boolean;
};

export type PackageDetail = {
  pkg: Package | null;
  items: PackageItem[];
  isDemo: boolean;
};

/** true bila error PostgREST berarti tabel/view belum ada di database. */
function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /does not exist|relation .* does not exist|Could not find the table/i.test(error.message ?? "")
  );
}

function seedItemsFor(packageId: number): PackageItem[] {
  return SEED_PACKAGE_ITEMS.filter((i) => i.package_id === packageId).map((i) => ({
    ...i,
    equipment: SEED_EQUIPMENTS.find((e) => e.id === i.equipment_id),
  }));
}

export async function fetchPackages(): Promise<PackagesData> {
  if (!isSupabaseConfigured()) {
    return { packages: SEED_PACKAGES, isDemo: true };
  }
  try {
    const supabase = getBrowserClient();
    const { data, error } = await supabase
      .from("packages")
      .select("*")
      .eq("is_active", true)
      .order("id");
    if (error || !data?.length) {
      return { packages: SEED_PACKAGES, isDemo: true };
    }
    return { packages: data as Package[], isDemo: false };
  } catch {
    return { packages: SEED_PACKAGES, isDemo: true };
  }
}

export async function fetchPackageDetail(slugOrId: string | number): Promise<PackageDetail> {
  const all = await fetchPackages();
  const pkg =
    all.packages.find((p) =>
      typeof slugOrId === "number" ? p.id === slugOrId : p.slug === slugOrId || String(p.id) === slugOrId,
    ) ?? null;
  if (!pkg) return { pkg: null, items: [], isDemo: all.isDemo };
  const items = await fetchPackageItems(pkg.id);
  return { pkg, items: items.items, isDemo: all.isDemo || items.isDemo };
}

export async function fetchPackageItems(packageId: number): Promise<{ items: PackageItem[]; isDemo: boolean }> {
  if (!isSupabaseConfigured()) {
    return { items: seedItemsFor(packageId), isDemo: true };
  }
  try {
    const supabase = getBrowserClient();
    const { data, error } = await supabase
      .from("package_items")
      .select("*, equipments(*)")
      .eq("package_id", packageId)
      .order("id");
    if (error) {
      if (isMissingTableError(error)) return { items: seedItemsFor(packageId), isDemo: true };
      return { items: seedItemsFor(packageId), isDemo: true };
    }
    if (!data?.length) return { items: seedItemsFor(packageId), isDemo: true };
    return {
      items: (data as unknown as Record<string, unknown>[]).map((row) => ({
        id: row.id as number,
        package_id: row.package_id as number,
        equipment_id: row.equipment_id as number,
        quantity: row.quantity as number,
        price_per_day: row.price_per_day as number,
        equipment: (row.equipments as Equipment | null) ?? undefined,
      })),
      isDemo: false,
    };
  } catch {
    return { items: seedItemsFor(packageId), isDemo: true };
  }
}

/**
 * Log pemeriksaan alat. Hanya staf yang bisa membaca tabel ini (RLS);
 * pengguna biasa mendapat daftar kosong. Fallback seed HANYA dipakai
 * bila tabel belum ada di database (migrasi belum dijalankan), dan
 * itupun hanya untuk lingkungan demo tanpa Supabase.
 */
export async function fetchEquipmentChecks(
  equipmentId?: number,
): Promise<{ checks: EquipmentCheck[]; isDemo: boolean }> {
  if (!isSupabaseConfigured()) {
    const checks = equipmentId
      ? SEED_EQUIPMENT_CHECKS.filter((c) => c.equipment_id === equipmentId)
      : SEED_EQUIPMENT_CHECKS;
    return { checks, isDemo: true };
  }
  try {
    const supabase = getBrowserClient();
    let query = supabase.from("equipment_checks").select("*").order("checked_at", { ascending: false });
    if (equipmentId !== undefined) query = query.eq("equipment_id", equipmentId);
    const { data, error } = await query;
    if (error) {
      if (isMissingTableError(error)) {
        const checks = equipmentId
          ? SEED_EQUIPMENT_CHECKS.filter((c) => c.equipment_id === equipmentId)
          : SEED_EQUIPMENT_CHECKS;
        return { checks, isDemo: true };
      }
      // RLS menolak (bukan staf) atau error lain: daftar kosong, bukan seed.
      return { checks: [], isDemo: false };
    }
    return { checks: (data ?? []) as EquipmentCheck[], isDemo: false };
  } catch {
    return { checks: [], isDemo: false };
  }
}

/** Pemeriksaan terakhir per alat (view publik, 3 kolom non-sensitif). */
export async function fetchLatestEquipmentChecks(): Promise<{
  checks: LatestEquipmentCheck[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { checks: SEED_LATEST_EQUIPMENT_CHECKS, isDemo: true };
  }
  try {
    const supabase = getBrowserClient();
    const { data, error } = await supabase.from("latest_equipment_checks").select("*").order("equipment_id");
    if (error || !data?.length) {
      if (error && !isMissingTableError(error)) return { checks: [], isDemo: false };
      return { checks: SEED_LATEST_EQUIPMENT_CHECKS, isDemo: true };
    }
    return { checks: data as LatestEquipmentCheck[], isDemo: false };
  } catch {
    return { checks: SEED_LATEST_EQUIPMENT_CHECKS, isDemo: true };
  }
}

/** Peringkat alat dari booking nyata (view popular_equipment). */
export async function fetchPopularEquipment(limit = 10): Promise<{
  equipments: PopularEquipment[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { equipments: SEED_POPULAR_EQUIPMENT.slice(0, limit), isDemo: true };
  }
  try {
    const supabase = getBrowserClient();
    const { data, error } = await supabase
      .from("popular_equipment")
      .select("*")
      .order("bookings_count", { ascending: false })
      .order("units_booked", { ascending: false })
      .limit(limit);
    if (error || !data?.length) {
      if (error && !isMissingTableError(error)) return { equipments: [], isDemo: false };
      return { equipments: SEED_POPULAR_EQUIPMENT.slice(0, limit), isDemo: true };
    }
    return { equipments: data as PopularEquipment[], isDemo: false };
  } catch {
    return { equipments: SEED_POPULAR_EQUIPMENT.slice(0, limit), isDemo: true };
  }
}

/**
 * Hitung ulang harga paket dari item-itemnya, untuk audit: hasil hitung
 * harus sama dengan pkg.price_per_day bila seed/migrasi benar.
 * Deposit paket TIDAK dihitung di sini karena deposit per alat bisa
 * berubah; yang disimpan di packages.deposit adalah sumbernya.
 */
export function packageTotals(items: PackageItem[]): { pricePerDay: number; itemCount: number } {
  return {
    pricePerDay: items.reduce((sum, i) => sum + i.quantity * i.price_per_day, 0),
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  };
}
