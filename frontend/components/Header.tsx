"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button"; 
import { User } from "lucide-react";
import Image from "next/image";

export function Header() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <header
      className={cn(
        "w-full transition-all duration-300 ease-in-out",
        "flex items-center justify-between px-20 py-20 z-50",
        
        isHomePage
          ? "absolute top-0 left-0 bg-linear-to-b from-black/40 to-transparent text-white"
          : "relative bg-black text-white border-b border-gray-800"
      )}
    >
      {/* LOGO */}
      <div className="shrink-0">
        <Link href="/">
          <Image 
            src="/images/logos/LoveMyFashion-white.png" 
            alt="LoveMy Fashion Logo" 
            width={215} 
            height={114}
            className="w-auto h-[60px]"
          />
        </Link>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="hidden lg:flex gap-8 items-center font-bold text-lg">
        <Link href="/coming-soon" className="hover:opacity-75 transition whitespace-nowrap">
          Hire Expertise
        </Link>
        <Link href="/coming-soon" className="hover:opacity-75 transition whitespace-nowrap">
          Self or Managed Service
        </Link>
        <Link href="/coming-soon" className="hover:opacity-75 transition">
          Clients
        </Link>
        <Link href="/coming-soon" className="hover:opacity-75 transition">
          Shop
        </Link>
        <Link href="/coming-soon" className="hover:opacity-75 transition">
          Charity
        </Link>
        <Link href="/coming-soon" className="hover:opacity-75 transition">
          About
        </Link>
      </nav>

      {/* BUTTONS & ACCOUNT */}
      <div className="flex items-center gap-8 shrink-0">
        <Button 
          variant="transparent" 
          size="default"
          className={cn(
            "text-lg",
            !isHomePage && "border-primary text-primary hover:bg-primary/10"
          )}
          asChild
        >
          <a href="/coming-soon">Apply as an Expert</a>
        </Button>
        
        <Button 
          variant="secondary" 
          size="default"
          asChild
        >
          <a href="/coming-soon">Hire an Expert</a>
        </Button>
        
        <button className="cursor-pointer hover:opacity-75 transition">
          <User className="w-8 h-8" />
        </button>
      </div>
    </header>
  );
}