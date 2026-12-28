import type { MetadataRoute } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    // Tambahkan route halaman publik lain di sini setelah dibuat, contoh:
    // {
    //   url: `${SITE_URL}/destinasi`,
    //   lastModified,
    //   changeFrequency: "weekly",
    //   priority: 0.9,
    // },
  ];
}
