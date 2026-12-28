import { InformasiPraktis } from "@/components/sections/informasi-praktis";
import { TentangKulonProgo } from "@/components/sections/tentang-kulon-progo";

export default function Home() {
  return (
    <main
      data-navbar-overlay
      className="bg-background text-foreground max-lg:[&>#tentang:first-child]:pt-28"
    >
      <TentangKulonProgo />
      <InformasiPraktis />
    </main>
  );
}
