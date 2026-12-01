import { InformasiPraktis } from "@/components/sections/informasi-praktis";
import { TentangKulonProgo } from "@/components/sections/tentang-kulon-progo";

export default function Home() {
  return (
    <main className="bg-background text-foreground">
      <InformasiPraktis />
      <TentangKulonProgo />
    </main>
  );
}
