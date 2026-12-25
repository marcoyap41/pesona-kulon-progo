import { apiGet } from "@/lib/api";

// Sesuai toPublicTourPackageCard di backend/src/modules/tour-packages/tour-packages.mapper.ts
export type TourPackageCard = {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  shortSummary: string | null;
  durationLabel: string | null;
  priceIdr: number | null;
  priceUnit: string | null;
  isFeatured: boolean;
  highlights: string[];
  coverImage: { displayUrl: string; thumbUrl: string; altText: string } | null;
};

/** Daftar paket wisata publik (urutan default backend: unggulan dulu). */
export function getTourPackages(params: Record<string, string | number> = {}) {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  );
  return apiGet<TourPackageCard[]>(`/public/tour-packages?${query}`);
}

const rupiah = new Intl.NumberFormat("id-ID");

export function formatRupiah(value: number) {
  return `Rp ${rupiah.format(value)}`;
}
