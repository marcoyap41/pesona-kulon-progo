import Image from "next/image";
import logo from "@/assets/logo.webp";
import { NavbarMenu } from "@/components/ui/navbar-menu";

export function Navbar() {
  return (
    <NavbarMenu>
      <Image
        src={logo}
        alt="Pesona Kulon Progo"
        width={83}
        height={48}
        className="h-auto w-[70px] sm:w-[83px]"
        preload
      />
    </NavbarMenu>
  );
}
