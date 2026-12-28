import Image from "next/image";
import { Container } from "@/components/ui/container";
import floralCream from "@/assets/floral-cream.webp";
import starBlockBlue from "@/assets/star-block-blue.webp";
import fotoPantai from "@/assets/tentang-pantai.webp";
import fotoPerbukitan from "@/assets/tentang-perbukitan.webp";
import fotoWaduk from "@/assets/tentang-waduk.webp";

const spinStar =
  "absolute animate-[spin_2s_linear_infinite_alternate] motion-reduce:animate-none";

export function TentangKulonProgo() {
  return (
    <section
      id="tentang"
      className="relative overflow-hidden bg-quinary-100 py-16 lg:pt-[132px] lg:pb-[280px]"
    >
      {/* Ornamen dekoratif diposisikan relatif ke frame desain 1440px */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px]"
      >
        <Image
          src={floralCream}
          alt=""
          className="absolute top-[301px] left-[-179px] hidden w-[574px] -scale-x-100 rotate-[153deg] lg:block"
        />
        <Image
          src={floralCream}
          alt=""
          className="absolute top-[452px] right-[-258px] hidden w-[647px] -scale-x-100 rotate-[137deg] lg:block"
        />
        <Image
          src={starBlockBlue}
          alt=""
          className={`${spinStar} top-4 right-4 w-14 lg:top-[52px] lg:right-[168px] lg:w-[91px] [main[data-navbar-overlay]>section:first-child_&]:max-lg:top-24 [main[data-navbar-overlay]>section:first-child_&]:lg:top-32`}
        />
      </div>

      <Container
        size="2xl"
        className="relative grid items-start gap-12 lg:grid-cols-2 lg:gap-4 xl:grid-cols-[673fr_703fr] xl:gap-0"
      >
        <div className="relative order-last aspect-[709/584] w-full lg:order-first lg:mt-[57px] xl:ml-[5.65%] xl:w-[105.35%]">
          <div className="absolute top-0 left-0 h-[37.5%] w-[46.26%] blur-[2px]">
            <Image
              src={fotoPantai}
              alt="Pantai berbatu Kulon Progo saat matahari terbenam"
              fill
              sizes="(min-width: 1024px) 330px, 46vw"
              className="rounded-[20px] object-cover"
            />
          </div>
          <div className="absolute top-[61.82%] left-[52.89%] h-[38.18%] w-[47.11%] blur-[2px]">
            <Image
              src={fotoPerbukitan}
              alt="Perbukitan Kulon Progo berselimut kabut pagi"
              fill
              sizes="(min-width: 1024px) 335px, 47vw"
              className="rounded-[20px] object-cover"
            />
          </div>
          <div className="absolute top-[20.55%] left-[7.05%] h-[60.45%] w-[74.75%] overflow-hidden rounded-[20px] border border-neutral-100 blur-[1.25px]">
            <Image
              src={fotoWaduk}
              alt="Waduk di antara perbukitan hijau Kulon Progo"
              fill
              sizes="(min-width: 1024px) 530px, 75vw"
              className="object-cover"
            />
          </div>
          {/* Setelah foto agar bintang berada di depan foto bawah */}
          <Image
            src={starBlockBlue}
            alt=""
            aria-hidden
            className={`${spinStar} top-[97.09%] left-[48.73%] w-[12.83%]`}
          />
        </div>

        <div className="max-w-[569px]">
          <h2>
            <span className="block text-3xl font-semibold text-quaternary-600 lg:text-[38px] lg:leading-[57px]">
              Tentang
            </span>
            <span className="-mt-1 block font-headline text-6xl font-normal leading-none text-primary-500 sm:text-7xl lg:-mt-2 xl:-mt-5 xl:text-8xl xl:leading-normal">
              Kulon Progo
            </span>
          </h2>
          <p className="mt-6 xl:-mt-[5px] text-base font-semibold text-neutral-800 sm:text-lg lg:text-[22px] lg:leading-[33px]">
            Terletak di bagian barat Daerah Istimewa Yogyakarta, Kulon Progo
            menyimpan beragam pesona wisata, mulai dari bentang alam yang
            memukau hingga kekayaan budaya dan kehidupan masyarakat lokal.
            Setiap sudutnya menawarkan pengalaman berbeda untuk dinikmati dan
            dikenang.
          </p>
        </div>
      </Container>
    </section>
  );
}
