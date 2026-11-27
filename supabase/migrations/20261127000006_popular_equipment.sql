-- ============================================================================
-- Migrasi 20261127000006: view popular_equipment (Backend v3).
-- Project: rent-outdoor (mdpmdjmorihsjsdhvsbn).
--
-- JALANKAN di Supabase SQL Editor SETELAH migrasi 20261127000005.
-- HANYA MENAMBAH: satu view SELECT. TIDAK ada DROP/ALTER tabel,
-- TIDAK ada UPDATE/DELETE baris. Aman diulang (create or replace view).
--
-- Definisi "laris" yang jujur: dihitung dari booking_items + bookings
-- yang nyata, BUKAN dari kolom equipments.total_bookings (kolom itu
-- counter seed yang tidak selalu cocok dengan baris booking_items).
-- Hanya booking berstatus pending_payment, pending_verification,
-- confirmed, in_use, atau completed yang dihitung; booking cancelled
-- dan rejected TIDAK dihitung, supaya pembatalan tidak membuat alat
-- terlihat laris. Alat tanpa booking tetap muncul dengan angka 0.
--
-- Data live saat migrasi ini ditulis (dari migrasi 00000): kelima baris
-- booking_items semuanya equipment_id 1, dan dari 5 booking itu hanya
-- 1 yang bukan cancelled (id 1, completed). Jadi hasil live yang benar
-- sesudah migrasi: equipment 1 bookings_count 1, units_booked 2,
-- gross_subtotal 300000; 11 alat lain 0. Itu tipis, tapi itu data
-- sebenarnya; JANGAN menaikkan angka secara manual supaya section
-- "Paling laris" terlihat ramai. Peringkat akan terisi sendiri begitu
-- ada booking nyata baru.
-- ============================================================================

create or replace view public.popular_equipment as
select
  e.id as equipment_id,
  e.name,
  e.category_id,
  e.price_per_day,
  e.rating_avg,
  e.is_active,
  count(distinct b.id)::bigint as bookings_count,
  coalesce(sum(bi.quantity), 0)::bigint as units_booked,
  coalesce(sum(bi.subtotal), 0)::numeric as gross_subtotal
from public.equipments e
left join public.booking_items bi
  on bi.equipment_id = e.id
left join public.bookings b
  on b.id = bi.booking_id
  and b.status in ('pending_payment', 'pending_verification', 'confirmed', 'in_use', 'completed')
group by e.id, e.name, e.category_id, e.price_per_day, e.rating_avg, e.is_active
order by bookings_count desc, units_booked desc, e.rating_avg desc, e.id;

grant select on public.popular_equipment to anon, authenticated;

-- Verifikasi sesudah jalan (jalankan terpisah di SQL Editor):
-- select equipment_id, name, bookings_count, units_booked, gross_subtotal
--   from public.popular_equipment order by bookings_count desc limit 5;
-- Hasil live yang benar saat ini: baris pertama equipment_id 1,
-- bookings_count 1, units_booked 2, gross_subtotal 300000; sisanya 0.
-- select 'equipments', count(*) from public.equipments
-- union all select 'bookings', count(*) from public.bookings
-- union all select 'booking_items', count(*) from public.booking_items;
-- Hasil yang benar: equipments 12, bookings 5, booking_items 5.
