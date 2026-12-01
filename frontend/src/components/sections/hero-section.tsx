import Image from "next/image";
import { Compass, Sparkles, Trees } from "lucide-react";
import floralSunset from "@/assets/floral-sunset.webp";
import heroBackground from "@/assets/hero_section.webp";
import { Container } from "@/components/ui/container";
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

function HeroBottomWave() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-px z-20 w-full select-none leading-none"
    >
      <svg
        viewBox="0 0 1440 210"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-[84px] w-full sm:h-[126px] md:h-[156px] lg:h-[188px]"
      >
        <defs>
          <filter
            id="hero-wave-back-shadow"
            x="-4%"
            y="-35%"
            width="108%"
            height="170%"
          >
            <feDropShadow
              dx="0"
              dy="-5"
              stdDeviation="8"
              floodColor="#000000"
              floodOpacity="0.34"
            />
          </filter>
          <filter
            id="hero-wave-front-shadow"
            x="-4%"
            y="-35%"
            width="108%"
            height="170%"
          >
            <feDropShadow
              dx="0"
              dy="-4"
              stdDeviation="5.5"
              floodColor="#651d03"
              floodOpacity="0.28"
            />
          </filter>
        </defs>

        {/* Back layered ribbon wave — primary-200 */}
        <path
          d="M0,132 C62,92 126,104 180,136 C244,174 300,118 370,84 C446,48 524,116 604,118 C692,120 778,24 888,28 C998,32 1086,138 1196,136 C1288,134 1354,84 1440,104 L1440,212 L0,212 Z"
          className="fill-primary-200"
          filter="url(#hero-wave-back-shadow)"
        />

        {/* Front foreground wave — quinary-100 */}
        <path
          d="M0,158 C64,120 128,132 184,164 C248,200 306,144 378,112 C454,78 532,144 612,144 C700,144 784,56 892,60 C1000,64 1088,166 1198,164 C1290,162 1356,114 1440,134 L1440,212 L0,212 Z"
          className="fill-quinary-100"
          filter="url(#hero-wave-front-shadow)"
        />
      </svg>
    </div>
  );
}

export function HeroSection() {
  return (
    <section
      aria-label="Hero Pesona Kulon Progo"
      className="relative flex min-h-[86svh] w-full items-center overflow-x-clip bg-neutral-1000 pt-16 pb-32 sm:min-h-[90svh] sm:pt-20 sm:pb-40 lg:min-h-[94svh] lg:pb-48"
    >
      {/* Background image */}
      <Image
        src={heroBackground}
        alt="Pemandangan matahari terbit di perbukitan Kulon Progo"
        fill
        priority
        sizes="100vw"
        placeholder="blur"
        className="object-cover object-center"
      />

      {/* Subtle atmospheric contrast overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-neutral-1000/35 via-neutral-1000/15 to-neutral-1000/30"
      />

      {/* Decorative floral sunset ornaments */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 select-none"
      >
        {/* Top-right ornament */}
        <Image
          src={floralSunset}
          alt=""
          sizes="(max-width: 640px) 88px, (max-width: 1024px) 128px, 152px"
          className="absolute top-10 -right-5 w-[88px] rotate-[24deg] opacity-90 drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)] sm:top-16 sm:right-6 sm:w-28 md:top-[17%] md:right-[8%] md:w-32 lg:right-[11%] lg:w-[148px] xl:right-[14%]"
        />

        {/* Bottom-left ornament */}
        <Image
          src={floralSunset}
          alt=""
          sizes="(max-width: 640px) 108px, (max-width: 1024px) 168px, 208px"
          className="absolute bottom-20 -left-7 w-[108px] -rotate-[38deg] opacity-90 drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)] sm:bottom-28 sm:left-4 sm:w-36 md:bottom-[21%] md:left-[6%] md:w-44 lg:bottom-[22%] lg:left-[7%] lg:w-[200px] xl:left-[9%]"
        />
      </div>

      {/* Main foreground content inside reusable Container */}
      <Container className="relative z-10 flex flex-col items-center text-center">
        <h1 className="font-headline text-[3.1rem] leading-[1.06] font-normal tracking-normal text-quinary-100 drop-shadow-[0_4px_18px_rgba(0,0,0,0.42)] sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          <span className="block">Pesona</span>
          <span className="block">Kulon Progo</span>
        </h1>

        <div className="mt-7 w-full sm:mt-9">
          <HeroSearchBar />
        </div>

        {/* Frosted glass stats pill */}
        <ul
          aria-label="Sorotan wisata Kulon Progo"
          className="mt-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-neutral-100/15 bg-neutral-1000/45 px-4 py-2.5 text-xs font-medium text-neutral-100/95 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-md sm:mt-6 sm:flex-nowrap sm:gap-x-4 sm:rounded-xl sm:px-5 sm:py-2.5 sm:text-sm"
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
