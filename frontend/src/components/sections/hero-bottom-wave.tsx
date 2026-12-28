"use client";

import { useEffect, useRef } from "react";

// 0..1440 matches the exact final static mockup wave silhouette;
// 1440..1800 extends smoothly off-screen so entry drift and scroll parallax have zero edge gap.
const BACK_WAVE_PATH =
  "M0,132 C62,92 126,104 180,136 C244,174 300,118 370,84 C446,48 524,116 604,118 C692,120 778,24 888,28 C998,32 1086,138 1196,136 C1288,134 1354,84 1440,104 C1530,124 1620,148 1710,98 C1755,74 1780,86 1800,98 L1800,214 L0,214 Z";

const FRONT_WAVE_PATH =
  "M0,158 C64,120 128,132 184,164 C248,200 306,144 378,112 C454,78 532,144 612,144 C700,144 784,56 892,60 C1000,64 1088,166 1198,164 C1290,162 1356,114 1440,134 C1530,154 1620,176 1710,128 C1755,104 1780,116 1800,128 L1800,214 L0,214 Z";

export function HeroBottomWave() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const backParallaxRef = useRef<HTMLDivElement>(null);
  const frontParallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let rafId = 0;

    const applyParallax = () => {
      rafId = 0;
      const wrapper = wrapperRef.current;
      const backLayer = backParallaxRef.current;
      const frontLayer = frontParallaxRef.current;
      if (!wrapper || !backLayer || !frontLayer) return;

      const heroHeight = wrapper.offsetHeight || window.innerHeight;
      const scrollY = window.scrollY;
      const progress = Math.min(Math.max(scrollY / heroHeight, 0), 1);

      // Back wave rises higher & sweeps slightly faster left; front wave stays grounded closer to foreground
      const backY = -(progress * 56);
      const backX = -(progress * 5.5);
      const frontY = -(progress * 24);
      const frontX = -(progress * 2.0);

      backLayer.style.transform = `translate3d(${backX.toFixed(3)}%, ${backY.toFixed(1)}px, 0)`;
      frontLayer.style.transform = `translate3d(${frontX.toFixed(3)}%, ${frontY.toFixed(1)}px, 0)`;
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(applyParallax);
    };

    applyParallax();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none leading-none"
    >
      {/* Back curtain wave (primary-200) — outer scroll parallax + middle curtain drop + inner entry drift */}
      <div
        ref={backParallaxRef}
        className="absolute inset-0 will-change-transform"
      >
        <div className="animate-hero-curtain-back absolute inset-0 flex flex-col justify-end will-change-transform motion-reduce:animate-none">
          <div className="animate-hero-wave-drift-back relative -bottom-px h-[76px] w-[125%] shrink-0 will-change-transform motion-reduce:animate-none sm:h-[116px] md:h-[156px] lg:h-[188px]">
            <svg
              viewBox="0 0 1800 210"
              fill="none"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
              className="block h-full w-full"
            >
              <defs>
                <filter
                  id="hero-wave-back-shadow"
                  x="-3%"
                  y="-35%"
                  width="106%"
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
              </defs>
              <path
                d={BACK_WAVE_PATH}
                className="fill-primary-200"
                filter="url(#hero-wave-back-shadow)"
              />
            </svg>
          </div>
          {/* Solid skirt keeps hero covered during entry drop and scroll upward parallax */}
          <div className="absolute top-[calc(100%-2px)] left-0 h-[115%] w-[125%] bg-primary-200" />
        </div>
      </div>

      {/* Front curtain wave (quinary-100) — outer scroll parallax + middle curtain drop + inner entry drift */}
      <div
        ref={frontParallaxRef}
        className="absolute inset-0 will-change-transform"
      >
        <div className="animate-hero-curtain-front absolute inset-0 flex flex-col justify-end will-change-transform motion-reduce:animate-none">
          <div className="animate-hero-wave-drift-front relative -bottom-px h-[76px] w-[125%] shrink-0 will-change-transform motion-reduce:animate-none sm:h-[116px] md:h-[156px] lg:h-[188px]">
            <svg
              viewBox="0 0 1800 210"
              fill="none"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
              className="block h-full w-full"
            >
              <defs>
                <filter
                  id="hero-wave-front-shadow"
                  x="-3%"
                  y="-35%"
                  width="106%"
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
              <path
                d={FRONT_WAVE_PATH}
                className="fill-quinary-100"
                filter="url(#hero-wave-front-shadow)"
              />
            </svg>
          </div>
          {/* Solid skirt keeps hero covered during entry drop and scroll upward parallax */}
          <div className="absolute top-[calc(100%-2px)] left-0 h-[115%] w-[125%] bg-quinary-100" />
        </div>
      </div>
    </div>
  );
}
