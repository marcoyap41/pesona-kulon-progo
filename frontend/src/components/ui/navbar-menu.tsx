"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type NavItem = {
  readonly label: string;
  readonly href?: string;
};

const links: readonly NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Destinasi" },
  { label: "Paket Wisata" },
  { label: "Galeri" },
  { label: "Data Pariwisata" },
];

const contact: NavItem = { label: "Kontak Kami" };

const contactStyle =
  "inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg bg-primary-600 px-5 py-3 text-base font-medium leading-6 text-primary-foreground shadow-xs";

export function NavbarMenu({ children }: { readonly children: ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 20);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setIsOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const closeMenu = () => setIsOpen(false);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !isOpen) return;

    closeMenu();
    toggle.current?.focus();
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 text-foreground motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-out",
        "[--navbar-shift:max(0px,calc((min(100vw,90rem)_-_78rem)/2_-_22px))] [body:has([data-navbar-overlay],[data-navbar-hero])_&]:-mb-20 [body:has([data-navbar-overlay],[data-navbar-hero])_&]:lg:-mb-[93px]",
        isScrolled ? "translate-y-3 lg:translate-y-8" : "translate-y-0",
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-x-clip">
        <div
          className={cn(
            "absolute inset-y-0 inset-x-4 mx-auto max-w-[78rem] rounded-[17px] bg-surface/88 shadow-sm backdrop-blur-sm motion-safe:transition-[opacity,scale] motion-safe:duration-300 motion-safe:ease-out",
            isScrolled ? "scale-x-100 opacity-100" : "scale-x-105 opacity-0",
          )}
        />
      </div>

      <Container
        as="nav"
        size="2xl"
        padding="none"
        aria-label="Navigasi utama"
        onKeyDown={handleKeyDown}
        className={cn(
          "relative flex h-20 items-center justify-between gap-6 px-6 sm:px-8 lg:h-[93px] xl:px-[54px]",
          !isScrolled && "[body:has([data-navbar-hero])_&]:text-neutral-100",
        )}
      >
        <Link
          href="/"
          onClick={closeMenu}
          className={cn(
            "shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out",
            isScrolled && "xl:translate-x-(--navbar-shift)",
          )}
        >
          {children}
        </Link>

        <div
          className={cn(
            "hidden items-center gap-8 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out lg:flex lg:gap-15",
            isScrolled && "xl:-translate-x-(--navbar-shift)",
          )}
        >
          <ul className="flex items-center gap-5 whitespace-nowrap font-medium text-sm leading-[27px] lg:gap-9 lg:text-base">
            {links.map((item) => (
              <li key={item.label}>
                <NavbarLink item={item} pathname={pathname} overHero={!isScrolled} />
              </li>
            ))}
          </ul>
          <NavbarLink item={contact} pathname={pathname} className={contactStyle} />
        </div>

        <button
          ref={toggle}
          type="button"
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen((open) => !open)}
          className="grid size-11 place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <div
          id={menuId}
          aria-hidden={!isOpen}
          className={cn(
            "absolute inset-x-4 top-full mt-2 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[17px] bg-surface p-4 text-foreground shadow-md lg:hidden",
            "motion-safe:transition-[opacity,transform,visibility] motion-safe:duration-200",
            isOpen ? "visible opacity-100" : "invisible -translate-y-2 opacity-0",
          )}
        >
          <ul className="mb-3 grid gap-1 border-b border-border pb-3 font-medium text-sm ">
            {links.map((item) => (
              <li key={item.label}>
                <NavbarLink
                  item={item}
                  pathname={pathname}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center rounded-md px-3"
                />
              </li>
            ))}
          </ul>
          <NavbarLink item={contact} pathname={pathname} className={cn(contactStyle, "w-full")} />
        </div>
      </Container>
    </header>
  );
}

function NavbarLink({
  item,
  pathname,
  onClick,
  className,
  overHero = false,
}: {
  readonly item: NavItem;
  readonly pathname: string;
  readonly onClick?: () => void;
  readonly className?: string;
  readonly overHero?: boolean;
}) {
  if (!item.href) {
    return (
      <span role="link" aria-disabled="true" className={cn(className, "cursor-default")}>
        {item.label}
      </span>
    );
  }

  const isCurrent = pathname === item.href;

  return (
    <Link
      href={item.href}
      aria-current={isCurrent ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        isCurrent && "text-tertiary-700 underline decoration-2 underline-offset-4",
        isCurrent && overHero && "[body:has([data-navbar-hero])_&]:text-tertiary-600",
        className,
      )}
    >
      {item.label}
    </Link>
  );
}
