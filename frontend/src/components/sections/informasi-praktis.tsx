import type { ReactNode } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  CarFront,
  Compass,
  Plane,
  ReceiptText,
  Split,
  TrainFront,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import patternTribal from "@/assets/pattern-tribal.svg";
// Icon peselancar tidak tersedia di lucide-react, jadi pakai SVG dari Figma
import iconAktivitas from "@/assets/icons/aktivitas.svg";

type InfoCard = {
  title: string;
  body: string;
  icon: ReactNode;
  iconBg: string;
  badge: string;
  badgeIcon: ReactNode;
  badgeClass: string;
};

const mainIcon = "size-5";
const badgeIconSize = "size-3.5";

const cards: InfoCard[] = [
  {
    title: "Harga Tiket Resmi",
    body: "Tiket masuk objek wisata dikelola transparan sesuai Peraturan Daerah Kulon Progo. Berkisar antara Rp5.000 – Rp10.000 per orang tanpa pungutan liar.",
    icon: <ReceiptText aria-hidden className={`${mainIcon} text-quaternary-900`} />,
    iconBg: "bg-quaternary-100",
    badge: "Resmi Dinas Pariwisata",
    badgeIcon: <BadgeCheck aria-hidden className={badgeIconSize} />,
    badgeClass: "text-quaternary-800",
  },
  {
    title: "Daya Tarik & Aktivitas",
    body: "Pilihan petualangan seru: susur gua karst, camping lakeside Waduk Sermo, Jeep safari offroad Menoreh, hingga wisata kuliner Geblek khas Nanggulan.",
    icon: <Image src={iconAktivitas} alt="" aria-hidden />,
    iconBg: "bg-primary-100",
    badge: "Aktivitas Variatif",
    badgeIcon: <Compass aria-hidden className={badgeIconSize} />,
    badgeClass: "text-primary-600",
  },
  {
    title: "Kondisi Jalur Wisata",
    body: "Jalur jalan perbukitan Menoreh telah beraspal mulus dengan rambu jelas. Pastikan kendaraan dalam kondisi prima untuk tanjakan Samigaluh dan Girimulyo.",
    icon: <Split aria-hidden className={`${mainIcon} text-secondary-1000`} />,
    iconBg: "bg-tertiary-100",
    badge: "Rambu Keselamatan Lengkap",
    badgeIcon: <CarFront aria-hidden className={badgeIconSize} />,
    badgeClass: "text-quinary-500",
  },
  {
    title: "Akses Langsung YIA",
    body: "Hanya 10–15 menit dari Yogyakarta International Airport (YIA) menuju pantai selatan (Glagah & Congot), didukung Kereta Bandara langsung ke Stasiun Wates.",
    icon: <Plane aria-hidden className={`${mainIcon} text-secondary-800`} />,
    iconBg: "bg-secondary-100/40",
    badge: "Koneksi Antarmoda Cepat",
    badgeIcon: <TrainFront aria-hidden className={badgeIconSize} />,
    badgeClass: "text-secondary-600",
  },
];

export function InformasiPraktis() {
  return (
    <section
      id="informasi-praktis"
      // #ffc7b3 belum tersedia di theme.css
      className="relative overflow-hidden bg-[#ffc7b3] py-16 xl:pt-[76px] xl:pb-[92px]"
    >
      {/* Lebar ikut viewport (203px @1440) agar motif selalu menyentuh kedua sisi layar */}
      <Image
        src={patternTribal}
        alt=""
        aria-hidden
        className="pointer-events-none absolute top-[55.9%] left-[calc(50%+2.67vw)] w-[max(203px,14.1vw)] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[81.69deg]"
      />

      <Container className="relative">
        <div className="mx-auto max-w-[824px] text-center">
          <h2 className="font-headline text-4xl font-normal text-secondary-1000 sm:text-5xl xl:text-[54px] xl:leading-[48px] xl:tracking-[-0.6px]">
            Informasi Praktis Wisatawan
          </h2>
          <p className="mt-[11px] text-base font-medium text-neutral-900 sm:text-lg sm:leading-[27px]">
            Segala hal yang Anda butuhkan untuk merencanakan liburan aman dan
            berkesan di Kulon Progo.
          </p>
        </div>

        <ul className="mx-auto mt-10 grid max-w-[1210px] gap-[34px] sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ title, body, icon, iconBg, badge, badgeIcon, badgeClass }) => (
            <li
              key={title}
              className="flex flex-col rounded-[20px] bg-neutral-100 px-[22px] pt-[27px] pb-7 shadow-[0px_5px_8px_0px_rgba(0,0,0,0.25)] xl:min-h-[326px]"
            >
              <div className="flex min-h-[60px] items-center gap-[13px]">
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-full ${iconBg}`}
                >
                  {icon}
                </span>
                <h3 className="text-xl leading-[30px] font-bold text-secondary-1000">
                  {title}
                </h3>
              </div>
              <p className="mt-[5px] text-sm leading-[22.75px] text-neutral-1000">
                {body}
              </p>
              <p
                className={`mt-auto flex items-center justify-center gap-1 pt-6 text-sm leading-[21px] font-medium ${badgeClass}`}
              >
                {badgeIcon}
                {badge}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
