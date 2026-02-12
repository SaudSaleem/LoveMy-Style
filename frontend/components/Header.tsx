"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, User, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { clientSdk } from "@/lib/sharetribe.client";

const navLinks = [
  { href: "/search?q=", label: "Hire Expertise" },
  { href: "/coming-soon", label: "Self or Managed Service" },
  { href: "/coming-soon", label: "Clients" },
  { href: "/coming-soon", label: "Shop" },
  { href: "/coming-soon", label: "Charity" },
  { href: "/coming-soon", label: "About" },
];

export function Header() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const fetchUserType = async () => {
      try {
        const response = await clientSdk.currentUser.show();
        const fetchedUserType = response?.data?.data?.attributes?.profile?.publicData?.userType;
        console.log("fetchedUserType", fetchedUserType);
        setUserType(typeof fetchedUserType === 'string' ? fetchedUserType : null);
      } catch (error) {
        // User is not logged in or error occurred
        setUserType(null);
      }
    };

    fetchUserType();
  }, []);

  return (
    <header
      className={cn(
        "w-full transition-all duration-300 ease-in-out",
        "flex items-center justify-between px-6 py-10 sm:px-12 z-50",
        isHomePage
          ? "absolute top-0 left-0 bg-linear-to-b from-black/40 to-transparent text-white"
          : "relative bg-foreground text-white border-b border-gray-800"
      )}
    >
      {/* LOGO */}
      <div className="shrink-0">
        {userType === "expert" ? (
          <Image
            src="/images/logos/LoveMyFashion-white.png"
            alt="LoveMy Fashion Logo"
            width={215}
            height={114}
            className="w-auto h-[48px] md:h-[60px]"
          />
        ) : (
          <Link href="/">
            <Image
              src="/images/logos/LoveMyFashion-white.png"
              alt="LoveMy Fashion Logo"
              width={215}
              height={114}
              className="w-auto h-[48px] md:h-[60px]"
            />
          </Link>
        )}
      </div>

      {/* NAVIGATION LINKS - DESKTOP */}
      <nav className="hidden lg:flex items-center gap-8 font-bold text-lg">
        {navLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="hover:opacity-75 transition whitespace-nowrap"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* BUTTONS & ACCOUNT */}
      <div className="flex items-center gap-1 md:gap-6 lg:gap-8 shrink-0">
        <Button
          variant="transparent"
          size="default"
          className={cn(
            "text-base md:text-lg hidden sm:block",
            !isHomePage && "border-primary text-primary hover:bg-primary/10"
          )}
          asChild
        >
          <a href="/signup">Apply as an Expert</a>
        </Button>

        <Button variant="secondary" size="default" asChild className="hidden sm:block">
          <a href="/search?q=">Hire an Expert</a>
        </Button>

        <Link href="/login"
          className="cursor-pointer hover:opacity-75 transition"
          aria-label="Account"
        >
          <User className="w-7 h-7 md:w-8 md:h-8" />
        </Link>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 hover:bg-background/10 transition lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={cn(
          "lg:hidden absolute left-0 right-0 top-full px-6 pb-6 pt-2",
          "transition-all duration-200",
          isHomePage ? "bg-foreground/80 text-white backdrop-blur" : "bg-foreground text-white",
          isMenuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        )}
      >
        <nav className="flex flex-col gap-4 font-semibold text-base">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="hover:opacity-75 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-6 flex flex-col gap-3">
          <Button
            variant="transparent"
            size="default"
            className={cn(
              "w-full text-base justify-center",
              !isHomePage && "border-primary text-primary hover:bg-primary/10"
            )}
            asChild
          >
            <a href="/signup">Apply as an Expert</a>
          </Button>

          <Button variant="secondary" size="default" className="w-full" asChild>
            <a href="/search?q=">Hire an Expert</a>
          </Button>
        </div>
      </div>
    </header>
  );
}