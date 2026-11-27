import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import "./globals.css";

/**
 * Tipografi v3 revisi font (27 Nov 2026): font display lama terasa terlalu kaku,
 * diganti seluruhnya. Display: Bricolage Grotesque, grotesque modern
 * yang ekspresif dan luwes untuk headline raksasa "NAIK." dan H2.
 * Body/UI: Plus Jakarta Sans, sans modern yang ramah dan mudah dibaca,
 * dibuat untuk konteks Indonesia. Keduanya dari Google Fonts lewat
 * next/font/google, bukan link CDN luar.
 *
 * Bobot display 400, bukan 300: Bricolage Grotesque 300 terlalu tipis
 * dan bisa hilang di atas foto hero, jadi 400 adalah bobot paling
 * ringan yang tetap terbaca dengan scrim. Plus Jakarta Sans maksimal
 * 800, jadi semua font-weight 900 lama turun ke 800.
 */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-bricolage",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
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
      <body className={`${display.variable} ${sans.variable}`}>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
