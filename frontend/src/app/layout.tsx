import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Navbar } from "@/components/ui/navbar";
import { magicRetro, plusJakartaSans } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pesona Kulon Progo",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${magicRetro.variable}`}
    >
      <body className="font-sans">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
