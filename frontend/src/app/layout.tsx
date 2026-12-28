import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { magicRetro, plusJakartaSans } from "@/lib/fonts";
import "./globals.css";

const SITE_NAME = "Pesona Kulon Progo";
const DEFAULT_TITLE =
  "Pesona Kulon Progo — Portal Resmi Pariwisata Kabupaten Kulon Progo";
const SITE_DESCRIPTION =
  "Jelajahi destinasi wisata alam, desa wisata, budaya, kuliner, dan informasi resmi pariwisata Kabupaten Kulon Progo.";
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Pesona Kulon Progo",
    "Wisata Kulon Progo",
    "Desa Wisata Kulon Progo",
    "Dinas Pariwisata Kulon Progo",
    "TRIP KULON PROGO - KERATON YOGYAKARTA",
    "TRIP KULON PROGO - CANDI PRAMBANAN",
    "TRIP KULON PROGO - BOROBUDUR",
    "TRIP WISATA KULON PROGO",
    "OpenTrip Kulon Progo",
    "Paket Wisata Jogja",
    "Camping Jogja Dewi Tinalah",
    "Jelajah Menoreh Hiking",
    "Trip Offroad Menoreh",
    "Edukasi Budaya Batik",
    "COKELAT JOURNEY",
    "Outing Class (Kelas SMP-SMA)",
    "Rafting Banjarharjo",
    "Jelajah alam puncak Suroloyo",
    "Purwosari culture package",
    "Menjelajah Sungai Canyoneering",
    "Outbound di Bukit Cubung",
    "Paket Agrowisata Kalisentul",
    "Edukasi Craft Batik Perca",
  ],
  authors: [{ name: "Dinas Pariwisata Kabupaten Kulon Progo" }],
  creator: "Dinas Pariwisata Kabupaten Kulon Progo",
  publisher: "Dinas Pariwisata Kabupaten Kulon Progo",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#f96934",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${magicRetro.variable}`}
    >
      <body className="font-sans">
        {children}
      </body>
    </html>
  );
}
