import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pesona Kulon Progo",
    short_name: "Pesona KP",
    description:
      "Jelajahi destinasi wisata alam, desa wisata, budaya, kuliner, dan informasi resmi pariwisata Kabupaten Kulon Progo.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6ffea",
    theme_color: "#f96934",
    lang: "id",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}
