import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";

export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const magicRetro = localFont({
  src: "../assets/fonts/magic-retro.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-magic-retro",
  display: "swap",
});
