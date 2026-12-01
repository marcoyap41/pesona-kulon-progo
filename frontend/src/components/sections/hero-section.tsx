import Image from "next/image";
import { Compass, Sparkles, Trees } from "lucide-react";
import floralSunset from "@/assets/floral-sunset.webp";
import heroBackground from "@/assets/hero_section.webp";
import { Container } from "@/components/ui/container";
import { HeroBottomWave } from "@/components/sections/hero-bottom-wave";
import { HeroSearchBar } from "@/components/sections/hero-search-bar";
import { cn } from "@/lib/utils";

const HERO_STATS = [
  {
    label: "10 Local Attractions",
    icon: Sparkles,
    iconClassName: "text-primary-200",
  },
  {
    label: "30 Tourism Villages",
    icon: Trees,
    iconClassName: "text-quinary-200",
  },
  {
    label: "Community Destinations",
    icon: Compass,
    iconClassName: "text-quaternary-300",
  },
] as const;

export function HeroSection() {
  return (
    <section
      aria-label="Hero Pesona Kulon Progo"
      className="relative flex min-h-[78svh] w-full items-center overflow-hidden bg-neutral-1000 pt-16 pb-28 sm:min-h-[82svh] sm:pt-18 sm:pb-34 md:min-h-[100svh] md:pt-20 md:pb-44 lg:pb-48"
    >
      {/* Background image with slow sunrise settle zoom-out */}
      <Image
        src={heroBackground}
        alt="Pemandangan matahari terbit di perbukitan Kulon Progo"
        fill
        priority
        sizes="100vw"
        placeholder="blur"
        className="animate-hero-bg object-cover object-center motion-reduce:animate-none"
      />

      {/* Subtle atmospheric contrast overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-neutral-1000/35 via-neutral-1000/15 to-neutral-1000/30"
      />

      {/* Decorative floral sunset ornaments (blooming entrance -> alternating slow spin) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 select-none"
      >
        {/* Top-right ornament */}
        <div className="absolute top-8 -right-5 w-[84px] rotate-[24deg] opacity-90 sm:top-12 sm:right-6 sm:w-26 md:top-[17%] md:right-[8%] md:w-32 lg:right-[11%] lg:w-[148px] xl:right-[14%]">
          <div className="animate-hero-floral-in-tr motion-reduce:animate-none">
            <Image
              src={floralSunset}
              alt=""
              sizes="(max-width: 640px) 84px, (max-width: 1024px) 128px, 152px"
              className="animate-hero-floral-spin-tr h-auto w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)] motion-reduce:animate-none"
            />
          </div>
        </div>

        {/* Bottom-left ornament */}
        <div className="absolute bottom-20 -left-7 w-[100px] -rotate-[38deg] opacity-90 sm:bottom-24 sm:left-4 sm:w-34 md:bottom-[21%] md:left-[6%] md:w-44 lg:bottom-[22%] lg:left-[7%] lg:w-[200px] xl:left-[9%]">
          <div className="animate-hero-floral-in-bl motion-reduce:animate-none">
            <Image
              src={floralSunset}
              alt=""
              sizes="(max-width: 640px) 100px, (max-width: 1024px) 168px, 208px"
              className="animate-hero-floral-spin-bl h-auto w-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)] motion-reduce:animate-none"
            />
          </div>
        </div>
      </div>

      {/* Main foreground content inside reusable Container */}
      <Container className="relative z-10 flex flex-col items-center text-center">
        <h1 className="font-headline text-[3rem] leading-[1.06] font-normal tracking-normal text-quinary-100 drop-shadow-[0_4px_18px_rgba(0,0,0,0.42)] sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          <span className="animate-hero-title-1 block motion-reduce:animate-none">
            Pesona
          </span>
          <span className="animate-hero-title-2 block motion-reduce:animate-none">
            Kulon Progo
          </span>
        </h1>

        <div className="animate-hero-search mt-6 w-full motion-reduce:animate-none sm:mt-8 md:mt-9">
          <HeroSearchBar />
        </div>

        {/* Frosted glass stats pill */}
        <ul
          aria-label="Sorotan wisata Kulon Progo"
          className="animate-hero-stats mt-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-neutral-100/15 bg-neutral-1000/45 px-4 py-2 text-xs font-medium text-neutral-100/95 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-md motion-reduce:animate-none sm:mt-5 sm:flex-nowrap sm:gap-x-4 sm:rounded-xl sm:px-5 sm:py-2.5 md:mt-6 md:text-sm"
        >
          {HERO_STATS.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <li
                key={stat.label}
                className="inline-flex items-center gap-x-3 sm:gap-x-4"
              >
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="hidden size-1 rounded-full bg-neutral-100/45 sm:inline-block"
                  />
                )}
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Icon
                    className={cn(
                      "size-3.5 shrink-0 sm:size-4",
                      stat.iconClassName,
                    )}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{stat.label}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Container>

      <HeroBottomWave />
    </section>
  );
}
