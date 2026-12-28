import Image from "next/image";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { formatRupiah, type TourPackageCard as TourPackage } from "@/lib/tour-packages";

export function TourPackageCard({ pkg }: { pkg: TourPackage }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[24px] bg-neutral-100 lg:min-h-[558px]">
      <div className="relative h-[240px] bg-surface-muted">
        {pkg.coverImage && (
          <Image
            src={pkg.coverImage.displayUrl}
            alt={pkg.coverImage.altText}
            fill
            sizes="(min-width: 1024px) 399px, (min-width: 640px) 50vw, 100vw"
            // shortcut: unoptimized karena Next 16 menolak optimasi gambar dari IP lokal (backend dev di localhost); ganti ke images.remotePatterns saat domain media produksi sudah pasti
            unoptimized
            className="object-cover"
          />
        )}
        <div aria-hidden className="absolute inset-0 bg-neutral-1000/20" />
        {pkg.durationLabel && (
          <span className="absolute top-3.5 left-4 rounded-full bg-quinary-100 px-5 py-1 text-[10px] leading-[15px] font-semibold text-secondary-1000">
            {pkg.durationLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-[23px] pt-[17px] pb-[21px]">
        {pkg.priceIdr !== null && (
          <p className="flex items-baseline gap-1.5">
            <span className="text-lg leading-[27px] font-semibold text-tertiary-900">
              {formatRupiah(pkg.priceIdr)}
            </span>
            {pkg.priceUnit && (
              <span className="text-sm leading-[21px] font-medium text-neutral-700">
                {pkg.priceUnit}
              </span>
            )}
          </p>
        )}
        <h3 className="text-2xl leading-9 font-semibold text-neutral-1000">{pkg.name}</h3>

        {pkg.highlights.length > 0 && (
          <ul className="mt-3 flex flex-col gap-[7px]">
            {pkg.highlights.map((item, index) => (
              // Admin bisa mengisi item yang sama dua kali, jadi key pakai index juga
              <li key={`${index}-${item}`}className="flex gap-[7px] text-[13px] leading-5 text-neutral-900">
                <CircleCheck aria-hidden className="mt-0.5 size-[15px] shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        )}

        <Link
          href={`/paket-wisata/${pkg.slug}`}
          className="mx-[3px] mt-6 flex h-10 items-center justify-center rounded-lg bg-primary-600 text-sm font-medium text-neutral-100 shadow-[0px_1px_2px_0px_#1018280d] transition-opacity hover:opacity-90 motion-reduce:transition-none lg:mt-auto"
        >
          Lihat Paket
          <span className="sr-only">: {pkg.name}</span>
        </Link>
      </div>
    </article>
  );
}
