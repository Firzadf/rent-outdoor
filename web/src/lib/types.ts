export type Category = {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
};

export type Equipment = {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price_per_day: number;
  stock: number;
  deposit: number;
  rating_avg: number;
  total_reviews: number;
  total_bookings: number;
  is_active: boolean;
};

export type EquipmentImage = {
  id: number;
  equipment_id: number;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
};

export type AppUser = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  address: string | null;
  role: "admin" | "customer" | "moderator";
  auth_user_id: string | null;
};

export type BookingItem = {
  id: number;
  booking_id: number;
  equipment_id: number;
  quantity: number;
  price_per_day: number;
  subtotal: number;
  equipment?: Equipment;
};

export type Booking = {
  id: number;
  user_id: number;
  booking_code: string;
  pickup_date: string;
  return_date: string;
  actual_return_date: string | null;
  total_days: number;
  subtotal: number;
  deposit_total: number;
  late_fee: number;
  damage_fee: number;
  deposit_refund: number;
  grand_total: number;
  status:
    | "pending_payment"
    | "pending_verification"
    | "confirmed"
    | "in_use"
    | "completed"
    | "cancelled"
    | "rejected";
  notes: string | null;
  cancellation_reason: string | null;
  return_condition: string | null;
  return_notes: string | null;
  created_at: string;
  items?: BookingItem[];
};

export type Payment = {
  id: number;
  booking_id: number;
  amount: number;
  payment_proof: string | null;
  bank_name: string | null;
  account_name: string | null;
  account_number: string | null;
  status: "pending" | "approved" | "rejected";
  payment_date: string | null;
  rejection_reason: string | null;
  created_at: string;
  booking?: Pick<Booking, "booking_code" | "status">;
};

export type Review = {
  id: number;
  booking_id: number;
  user_id: number;
  equipment_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  user_name?: string;
};

export const BOOKING_STATUS_LABEL: Record<Booking["status"], string> = {
  pending_payment: "Menunggu Pembayaran",
  pending_verification: "Menunggu Verifikasi",
  confirmed: "Dikonfirmasi",
  in_use: "Sedang Dipakai",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  rejected: "Ditolak",
};

export const PAYMENT_STATUS_LABEL: Record<Payment["status"], string> = {
  pending: "Menunggu Verifikasi",
  approved: "Disetujui",
  rejected: "Ditolak",
};

/** --- Backend v3 (aditif, tipe lama tidak diubah) --- */

export type Package = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price_per_day: number;
  deposit: number;
  duration_days: number | null;
  is_active: boolean;
};

export type PackageItem = {
  id: number;
  package_id: number;
  equipment_id: number;
  quantity: number;
  price_per_day: number;
  equipment?: Equipment;
};

export type EquipmentCheckCondition = "baik" | "perlu_perbaikan" | "rusak";

export type EquipmentCheck = {
  id: number;
  equipment_id: number;
  checked_by: number | null;
  checked_at: string;
  condition: EquipmentCheckCondition;
  notes: string | null;
};

/** Pemeriksaan terakhir per alat, dari view latest_equipment_checks. */
export type LatestEquipmentCheck = {
  equipment_id: number;
  checked_at: string;
  condition: EquipmentCheckCondition;
};

/** Satu baris view popular_equipment: peringkat dari booking nyata. */
export type PopularEquipment = {
  equipment_id: number;
  name: string;
  category_id: number;
  price_per_day: number;
  rating_avg: number;
  is_active: boolean;
  bookings_count: number;
  units_booked: number;
  gross_subtotal: number;
};

export const EQUIPMENT_CHECK_LABEL: Record<EquipmentCheckCondition, string> = {
  baik: "Baik",
  perlu_perbaikan: "Perlu Perbaikan",
  rusak: "Rusak",
};
