import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import logo from "@/assets/logo.webp";

type FooterLink = { label: string; href: string };

// Rute yang belum ada halamannya sengaja diarahkan ke rute rencana (404 sampai halamannya dibuat)
const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Destinasi Favorit",
    links: [
      { label: "Pantai Glagah", href: "/destinasi/pantai-glagah-indah" },
      // Belum ada destinasi "Puncak Menoreh" di seed; Suroloyo adalah puncak tertinggi Menoreh
      { label: "Puncak Menoreh", href: "/destinasi/puncak-suroloyo" },
      { label: "Waduk Sermo", href: "/destinasi/waduk-sermo-menoreh" },
      { label: "Ekowisata Sungai Mudal", href: "/destinasi/ekowisata-sungai-mudal" },
      { label: "Kebun Teh Nglinggo", href: "/destinasi/kebun-teh-nglinggo" },
    ],
  },
  {
    title: "Layanan Wisata",
    links: [
      { label: "Paket Wisata Menoreh", href: "/paket-wisata" },
      { label: "Desa Wisata Mandiri", href: "/desa-wisata" },
      { label: "Penyusun Itinerary Mandiri", href: "/itinerary" },
      { label: "Kalender Agenda Budaya", href: "/kalender-budaya" },
      { label: "Transit & Aksesibilitas YIA", href: "/#informasi-praktis" },
    ],
  },
  {
    title: "Transparansi Publik",
    links: [
      { label: "Statistik Kunjungan Wisatawan", href: "/data-kunjungan" },
      { label: "Data Terbuka Sektoral (Open Data)", href: "/open-data" },
      { label: "Regulasi & Tarif Retribusi Resmi", href: "/regulasi" },
      { label: "Pusat Pengaduan & Informasi", href: "/pengaduan" },
    ],
  },
];

const contactText = "text-[13px] leading-5 text-neutral-900";
const contactIcon = "size-3.5 shrink-0 text-neutral-900";

export function Footer() {
  return (
    <footer className="bg-tertiary-400">
      <Container className="pt-6 pb-7">
        <div className="mx-auto flex max-w-[1206px] flex-col gap-12 lg:flex-row lg:gap-[92px]">
          <div className="flex flex-col gap-[33px] lg:w-[347px] lg:shrink-0">
            <div className="flex flex-col gap-[14px]">
              <Link href="/" className="flex items-end gap-0.5 self-start">
                <Image src={logo} alt="" className="h-12 w-auto" />
                <span className="font-headline text-[28px] leading-7 font-normal tracking-[-0.55px] text-secondary-1000">
                  Pesona Kulon Progo
                </span>
              </Link>
              <p className="text-sm leading-[21px] font-medium text-neutral-900">
                Gerbang ekowisata dan pusaka budaya Daerah Istimewa Yogyakarta.
                Membentang dari perbukitan pinus Menoreh hingga deburan Samudera
                Hindia di Yogyakarta International Airport (YIA).
              </p>
            </div>
            <address className="flex flex-col gap-2 not-italic">
              <p className={`flex gap-2.5 ${contactText}`}>
                <MapPin aria-hidden className={`${contactIcon} mt-0.5`} />
                <span>
                  Dinas Pariwisata Kabupaten Kulon Progo
                  <br />
                  Jl. Sugiman No. 01, Wates, Kulon Progo, D.I. Yogyakarta 55651
                </span>
              </p>
              <a href="tel:0274773177" className={`flex items-center gap-2.5 self-start hover:underline ${contactText}`}>
                <Phone aria-hidden className={contactIcon} />
                (0274) 773177 / 773095
              </a>
              <a
                href="mailto:pariwisata@kulonprogokab.go.id"
                className={`flex items-center gap-2.5 self-start hover:underline ${contactText}`}
              >
                <Mail aria-hidden className={contactIcon} />
                pariwisata@kulonprogokab.go.id
              </a>
            </address>
          </div>

          <nav
            aria-label="Footer"
            className="grid gap-8 sm:grid-cols-3 sm:gap-[50px] lg:grid-cols-[205px_199px_263px]"
          >
            {columns.map(({ title, links }) => (
              <div key={title} className="flex flex-col gap-[9px]">
                <h2 className="text-lg leading-[27px] font-bold text-secondary-1000">{title}</h2>
                <ul className="flex flex-col gap-[7px]">
                  {links.map(({ label, href }) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="text-base leading-6 font-medium text-neutral-900 underline-offset-4 hover:underline"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mx-auto mt-12 flex max-w-[1184px] flex-col gap-2 text-center text-sm leading-[21px] font-medium text-neutral-800 lg:mt-[109px] lg:flex-row lg:justify-between lg:text-left">
          <p>
            Prototipe Resmi Platform Pariwisata Digital Kulon Progo - Yogyakarta
            International Airport Gateway.
          </p>
          <p>
            © 2026 Pemerintah Kabupaten Kulon Progo.{" "}
            <span className="text-neutral-900">The Jewel of Java</span>.
          </p>
        </div>
      </Container>
    </footer>
  );
}
