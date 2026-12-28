import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";

// Layout untuk semua halaman user (bukan admin): Navbar & Footer diletakkan di sini
export default function UserLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
