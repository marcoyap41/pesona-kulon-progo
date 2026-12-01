import { HeroSection } from "@/components/sections/hero-section";
import { InformasiPraktis } from "@/components/sections/informasi-praktis";
import { TentangKulonProgo } from "@/components/sections/tentang-kulon-progo";

export default function Home() {
  return (
    <main className="bg-background text-foreground">
      <HeroSection />
      <TentangKulonProgo />
      <InformasiPraktis />
    </main>
  );
}
