"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

const hireTalentColumn1 = [
  "Hire a Fashion CEO",
  "Hire a Fashion COO",
  "Hire a Fashion CMO",
  "Hire a Fashion CTO",
  "Hire a Fashion CPO",
  "Hire a Fashion CFO",
  "Hire a Fashion Creative Director",
  "Hire a Fashion Executive Assistant",
  "Hire a Fashion Buyer",
  "Hire a Fashion Designer",
  "Hire a Fashion Garment Technologist",
  "Hire a Fashion Marketing Expert",
  "Hire a Fashion Social Media Manager",
];

const hireTalentColumn2 = [
  "Hire a Fashion Merchandiser",
  "Hire a Fashion Production Manager",
  "Hire a Fashion E-Commerce Manager",
  "Hire a Fashion Digital Trading Manager",
  "Hire a Fashion Paid Ads Expert (PPC)",
  "Hire a Fashion Email/CRM Expert",
  "Hire a Fashion Website Developer",
  "Hire a Fashion Shopify Developer",
  "Hire a Fashion Graphic Designer",
];

const hireTalentColumn3 = [
  "Hire a Fashion SEO Expert",
  "Hire a Fashion Head of Marketing",
  "Hire a Fashion Brand Manager",
  "Hire a Fashion Content Creator",
  "Hire a Fashion Photographer",
  "Hire a Fashion Videographer",
  "Hire a Fashion Retail Operations Manager",
  "Hire a Fashion Store Manager",
  "Hire a Fashion Customer Service Manager",
  "Hire a Fashion Operations Manager",
  "Hire a Fashion Data Analyst",
];

const aboutLinks = [
  "About LoveMy Style",
  "Browse Profiles",
  "List your Expertise",
  "Terms of Service",
];

export function Footer() {
  return (
    <footer className="bg-foreground text-white sm:py-20 sm:px-24 py-10 px-12">
      <div className="max-w-452 mx-auto">
        <div className="flex justify-between items-start gap-10 flex-wrap sm:flex-nowrap">
          {/* Left Side - Hire Talent Columns */}
          <div className="flex flex-wrap sm:flex-nowrap gap-0 sm:gap-20">
            {/* Column 1 */}
            <div className="flex flex-col gap-6 w-100">
              <h3 className="text-2xl font-bold mb-2">
                Hire Talent
              </h3>
              <nav className="flex flex-col text-2xl font-medium gap-4">
                {hireTalentColumn1.map((link, index) => (
                  <Link
                    key={index}
                    // href={`/${link.toLowerCase().replace(/\s+/g, "-")}`}
                    href="/coming-soon"
                    className="hover:text-primary transition-colors"
                  >
                    {link}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-6 w-100">
              <h3 className="text-2xl font-bold mb-2 opacity-0 hidden sm:block">
                .
              </h3>
              <nav className="flex flex-col text-2xl font-medium gap-4">
                {hireTalentColumn2.map((link, index) => (
                  <Link
                    key={index}
                    // href={`/${link.toLowerCase().replace(/\s+/g, "-")}`}
                    href="/coming-soon"
                    className="hover:text-primary transition-colors"
                  >
                    {link}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Column 3 */}
            <div className="flex flex-col gap-6 w-100">
              <h3 className="text-2xl font-bold mb-2 opacity-0 hidden sm:block">
                .
              </h3>
              <nav className="flex flex-col text-2xl font-medium gap-4">
                {hireTalentColumn3.map((link, index) => (
                  <Link
                    key={index}
                    // href={`/${link.toLowerCase().replace(/\s+/g, "-")}`}
                    href="/coming-soon"
                    className="hover:text-primary transition-colors"
                  >
                    {link}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Right Side - About & CTA */}
          <div className="flex flex-col w-100">
            {/* About Section */}
            <div className="flex flex-col gap-6 mb-20">
              <h3 className="text-2xl font-bold">About Us</h3>
              <nav className="flex flex-col text-2xl font-medium gap-4">
                {aboutLinks.map((link, index) => (
                  <Link
                    key={index}
                    // href={`/${link.toLowerCase().replace(/\s+/g, "-")}`, fallback: "/coming-soon" }
                    className="hover:text-primary transition-colors w-fit"
                    href="/coming-soon"
                  >
                    {link}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Join CTA */}
            <div className="flex flex-col gap-8 w-100">
              <h2 className="text-3xl font-bold capitalize">
                Join LoveMy Fashion as an Expert or Consultant
              </h2>
              <p className="text-2xl font-medium capitalize">
                Earn Fairly; Work Flexibly.
              </p>
              <Button variant="primary" size="default" className="w-fit" asChild>
                <a href="/coming-soon">Apply to Become an Expert</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

