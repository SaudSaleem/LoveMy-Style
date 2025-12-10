"use client";

import Link from "next/link";
import Image from "next/image";

const linksColumn1 = [
  { label: "Invest in LoveMy", href: "/invest", fallback: "/coming-soon" },
  { label: "Mission Statement", href: "/mission", fallback: "/coming-soon" },
  { label: "Join The LoveMy Team", href: "/careers", fallback: "/coming-soon" },
];

const linksColumn2 = [
  { label: "Press", href: "/press", fallback: "/coming-soon"   },
  { label: "Partner With Us", href: "/partner", fallback: "/coming-soon" },
  { label: "Referral Program", href: "/referral", fallback: "/coming-soon" },
];

const socialLinks = [
  { icon: "/images/social/linkedin.svg", href: "https://linkedin.com", label: "LinkedIn" },
  { icon: "/images/social/facebook.svg", href: "https://facebook.com", label: "Facebook" },
  { icon: "/images/social/youtube.svg", href: "https://youtube.com", label: "YouTube" },
];

const bottomLinks = [
  { label: "Privacy Policy", href: "/privacy", fallback: "/coming-soon" },
  { label: "Website Terms", href: "/terms", fallback: "/coming-soon" },
  { label: "Sitemap", href: "/sitemap", fallback: "/coming-soon" },
  { label: "Login/Sign Up", href: "/login", fallback: "/coming-soon" },
];

export function FooterBottom() {
  return (
    <div className="bg-background" id="footer-bottom">
      {/* Top Section */}
      <div className="px-10 sm:px-24 py-7 sm:py-14 flex items-center justify-between flex-wrap sm:flex-nowrap gap-5 sm:gap-0">
        {/* Logo */}
        <div className="w-60 h-38 relative shrink-0">
          <Image
            src="/images/logos/LoveMyFashion-Black.png"
            alt="LoveMy Fashion Logo"
            fill
            className="object-contain"
          />
        </div>

        {/* Slogan */}
        <div className="max-w-104">
          <p className="text-2xl font-medium text-black">
            Your Dream. Our Way. One Expert by the Hour, Or a Whole Team
          </p>
          <p className="text-[1.3rem] font-medium italic text-black">
            Democratising Expertise for All.
          </p>
        </div>

        {/* Links Column 1 */}
        <nav className="flex flex-col text-2xl font-medium text-black">
          {linksColumn1.map((link, index) => (
            <Link
              key={index}
              href={link.fallback}
              className="hover:text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Links Column 2 */}
        <nav className="flex flex-col text-2xl font-medium text-black">
          {linksColumn2.map((link, index) => (
            <Link
              key={index}
              href={link.fallback}
              className="hover:text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Social Icons */}
        <div className="flex items-center gap-7">
          {socialLinks.map((social, index) => (
            <Link
              key={index}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-70 transition-opacity"
              aria-label={social.label}
            >
              <Image
                src={social.icon}
                alt={social.label}
                width={57}
                height={57}
                className="w-14 h-14"
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-10 sm:px-20 py-5 sm:py-10 border-t border-gray-200">
        <div className="flex items-center justify-between text-base sm:text-lg font-medium text-black flex-wrap sm:flex-nowrap gap-5 sm:gap-0">
          <p>Copyright © 2025 LoveMy Network - All Rights Reserved.</p>
          <p>LoveMy Ltd Company Reg. 16636800</p>
          <nav className="flex items-center gap-5 sm:gap-16">
            {bottomLinks.map((link, index) => (
              <Link
                key={index}
                href={link.fallback}
                className="hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

