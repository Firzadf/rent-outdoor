import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import "./globals.css";

/**
 * Tipografi v3 (Design System v3 "Verdant Ark"): satu typeface saja,
 * Archivo, dengan bobot ringan 300 untuk headline raksasa. Fraunces
 * (v2) dihapus. IntroLoader v2 dihapus: layar loading 1,6 detik dengan
 * huruf merangkai tidak cocok dengan bahasa v3 yang photo-led dan
 * langsung ke konten; halaman kini tampil tanpa penundaan.
 */
const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  display: "swap",
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "OutdoorRent, Sewa Alat Outdoor",
  description:
    "Sewa tenda, carrier, sleeping bag, dan peralatan hiking. Harga per hari, deposit dikembalikan setelah alat kembali.",
  other: { "color-scheme": "light dark" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

/**
 * Layout akar hanya menyediakan font, provider, dan CSS.
 * Header dan footer beda per pengalaman, jadi dipasang di layout
 * route group masing-masing: (public) dan (customer) memakai
 * SiteHeader + SiteFooter yang sama (pola marketplace), (admin)
 * memakai AdminShell dengan sidebar gelap.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={archivo.variable}>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
