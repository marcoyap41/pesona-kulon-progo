import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { TourPackageCard } from "@/components/ui/tour-package-card";
import { getTourPackages } from "@/lib/tour-packages";
import { cn } from "@/lib/utils";

export async function PaketWisata() {
  const packages = await getTourPackages({ limit: 3 });
  // Belum ada paket terbit / backend tidak bisa dihubungi: section tidak ditampilkan
  if (!packages?.length) return null;

  return (
    <section
      id="paket-wisata"
      // #ffc7b3 belum tersedia di theme.css (sama dengan background Informasi Praktis di bawahnya)
      className="bg-linear-to-b from-quaternary-100 to-[#ffc7b3] pt-16 pb-12 xl:pt-[110px]"
    >
      <Container size="2xl">
        <div className="mx-auto max-w-[1263px]">
          <div className="flex flex-col gap-6 sm:px-[29px] lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[600px]">
              <p className="text-sm leading-[21px] font-medium text-primary-800">
                Rencana Perjalanan Nyaman
              </p>
              <h2 className="font-headline text-4xl font-normal tracking-[-0.9px] text-primary-1000 sm:text-5xl sm:leading-[64px]">
                Paket Wisata Pilihan
              </h2>
              <p className="mt-2 text-lg leading-[27px] font-semibold text-neutral-900">
                Nikmati perjalanan terencana bersama pemandu lokal berlisensi dan
                armada nyaman.
              </p>
            </div>
            <Link
              href="/paket-wisata"
              className="flex shrink-0 items-center gap-2 self-start rounded-full bg-primary-600 px-4 py-2.5 text-sm font-medium text-neutral-100 transition-opacity hover:opacity-90 motion-reduce:transition-none lg:self-auto"
            >
              Lihat Semua Paket
              <ArrowRight aria-hidden className="size-5" />
            </Link>
          </div>

          <ul className="mt-7 grid gap-[33px] sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, index) => (
              // Kartu ketiga disembunyikan di tablet (2 kolom) agar tidak menyisakan baris berisi satu kartu
              <li key={pkg.id} className={cn("flex flex-col *:flex-1", index === 2 && "sm:max-lg:hidden")}>
                <TourPackageCard pkg={pkg} />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
