import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/ui/navbar";

// Layout untuk semua halaman user (bukan admin): Navbar & Footer diletakkan di sini
export default function UserLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
