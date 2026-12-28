import { HeroSection } from "@/components/sections/hero-section";
import { InformasiPraktis } from "@/components/sections/informasi-praktis";
import { PaketWisata } from "@/components/sections/paket-wisata";
import { TentangKulonProgo } from "@/components/sections/tentang-kulon-progo";

export default function Home() {
  return (
    <main data-navbar-hero className="bg-background text-foreground">
      <HeroSection />
      <TentangKulonProgo />
      <PaketWisata />
      <InformasiPraktis />
    </main>
  );
}
