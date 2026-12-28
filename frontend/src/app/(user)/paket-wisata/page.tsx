import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { TourPackageCard } from "@/components/ui/tour-package-card";
import { getTourPackages } from "@/lib/tour-packages";
import bannerWaveTop from "@/assets/banner-wave-top.webp";
import floralLightblue from "@/assets/floral-lightblue.svg";
import patternTribal from "@/assets/pattern-tribal.svg";
import waveFooter from "@/assets/wave-footer.svg";

export const metadata: Metadata = {
  title: "Paket Wisata",
  description:
    "Paket wisata pilihan Kulon Progo bersama pemandu lokal berlisensi dan armada nyaman.",
};

// Jarak antar pita motif tribal di Figma (9,36% dari tinggi frame 2606px)
const TRIBAL_GAP = 244;

export default async function PaketWisataPage() {
  // shortcut: backend membatasi limit 100 per halaman; tambahkan paginasi jika paket terbit lebih dari 100
  const packages = await getTourPackages({ limit: 100 });
  // Cukup pita motif untuk menutup halaman terpanjang (1 kolom di mobile)
  const tribalCount = Math.ceil((900 + (packages?.length ?? 1) * 610) / TRIBAL_GAP);

  return (
    <main
      data-navbar-hero
      // #ffc7b3 belum tersedia di theme.css
      className="relative overflow-hidden bg-linear-to-b from-quaternary-100 to-[#ffc7b3] pt-[279px] pb-[340px]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {Array.from({ length: tribalCount }, (_, i) => (
          <Image
            key={i}
            src={patternTribal}
            alt=""
            style={{ top: 470 + i * TRIBAL_GAP }}
            className="absolute left-[calc(50%-33px)] w-[258px] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[84.35deg]"
          />
        ))}
        <Image
          src={floralLightblue}
          alt=""
          className="absolute bottom-[154px] left-[79px] hidden w-[639px] max-w-none -translate-x-1/2 translate-y-1/2 -scale-x-100 rotate-[114.97deg] lg:block"
        />
        <Image
          src={bannerWaveTop}
          alt=""
          preload
          sizes="1912px"
          className="absolute top-[-14px] left-1/2 h-[241px] w-[1912px] max-w-none -translate-x-1/2"
        />
        <Image
          src={waveFooter}
          alt=""
          className="absolute bottom-0 left-1/2 h-[173px] w-[1912px] max-w-none -translate-x-1/2"
        />
      </div>

      <Container size="2xl" className="relative">
        <div className="mx-auto max-w-[1247px]">
          <p className="text-lg leading-[27px] font-medium text-primary-800">
            Rencana Perjalanan Nyaman
          </p>
          <h1 className="mt-px font-headline text-4xl font-normal tracking-[-0.9px] text-primary-1000 sm:text-5xl xl:text-[52px] xl:leading-[69px]">
            Paket Wisata Pilihan
          </h1>
          <p className="mt-1.5 text-lg font-semibold text-neutral-900 lg:text-[22px] lg:leading-[33px]">
            Nikmati perjalanan terencana bersama pemandu lokal berlisensi dan armada
            nyaman.
          </p>

          {packages?.length ? (
            <ul className="mt-[73px] grid gap-[33px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-[25px] lg:gap-y-[52px]">
              {packages.map((pkg) => (
                <li key={pkg.id} className="flex flex-col *:flex-1">
                  <TourPackageCard pkg={pkg} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-[73px] rounded-[24px] bg-neutral-100 px-6 py-16 text-center text-lg font-medium text-neutral-900">
              {packages
                ? "Belum ada paket wisata yang diterbitkan."
                : "Paket wisata belum dapat dimuat. Silakan coba beberapa saat lagi."}
            </p>
          )}
        </div>
      </Container>
    </main>
  );
}
