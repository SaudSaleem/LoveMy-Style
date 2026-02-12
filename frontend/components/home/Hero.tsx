"use client";
import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Hero() {
  const [activeTab, setActiveTab] = useState<"hour" | "consulting">("hour");

  return (
    <section className="relative w-full h-screen overflow-hidden flex items-center justify-center">
      
      {/* --- BACKGROUND LAYERS --- */}
      
      {/* 1. Desktop Video (Hidden on Mobile) */}
      <div className="absolute inset-0 w-full h-full hidden sm:block">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/hero-bg-video.mp4" type="video/mp4" />
        </video>
      </div>  

      {/* 2. Mobile GIF (Visible ONLY on Mobile) */}
      <div className="absolute inset-0 w-full h-full block sm:hidden">
        <Image 
          src="/gifs/hero-bg.gif" 
          alt="Hero gif" 
          fill 
          className="object-cover" 
          unoptimized
          priority
        />
      </div>

      {/* 3. Dark Gradient Overlay (Applies to BOTH) */}
      <div className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />


      {/* --- CONTENT CONTAINER --- */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-white px-4">
        
        {/* Tab Selector */}
        <div className="mb-7.5 mt-0 sm:mt-50 bg-background/8 backdrop-blur-sm rounded-full shadow-[0px_4px_16px_0px_rgba(0,0,0,0.3)] px-8 py-4 flex items-center flex-wrap sm:flex-nowrap gap-4 justify-center sm:justify-start">
          <span className="text-white/80 text-base font-medium whitespace-nowrap">
            I'm looking for
          </span>
          <div className="flex gap-2 flex-wrap sm:flex-nowrap justify-center sm:justify-start">
            <Link
              href="/search?q="
              onClick={() => setActiveTab("hour")}
              className={cn(
                "px-8 py-3 rounded-full font-bold text-base transition-all whitespace-nowrap",
                activeTab === "hour"
                  ? "bg-background text-foreground border border-primary shadow-primary-bottom"
                  : "bg-transparent text-white hover:bg-background hover:text-foreground"
              )}
            >
              Experts by the Hour
            </Link>
            <Link
              href="/search?q="
              onClick={() => setActiveTab("consulting")}
              className={cn(
                "px-8 py-3 rounded-full font-bold text-base transition-all whitespace-nowrap",
                activeTab === "consulting"
                  ? "bg-background text-foreground border border-primary shadow-primary-bottom"
                  : "bg-transparent text-white hover:bg-background hover:text-foreground"
              )}
            >
              Consulting & Services
            </Link>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="max-w-200 mx-auto text-center space-y-7">
          <h1 className="text-5xl sm:text-6xl font-bold leading-tight">
            Hire the Industry's Experts; On Demand.
          </h1>
          
          <h2 className="text-3xl sm:text-[1.75rem] font-bold">
          Book One Expert For Hours, Or a Whole Team
          </h2>
          
          <p className="text-base sm:text-2xl font-bold tracking-[7.2px] uppercase">
           DEMOCRATISING INDUSTRY EXPERTISE FOR ALL
          </p>
          
          <p className="text-base sm:text-[1.5rem] font-medium leading-7 max-w-180 mx-auto">
            LoveMy Fashion is a network uniting the top 25% of fashion professionals — 
            from C-suite leaders to designers, buyers, marketers, supply chain experts & more. 
            Brands and Retailers (£1–20m), use it to boost their revenue, profit, and business value.
          </p>
        </div>

        {/* CTA Button */}
        <div className="mt-12 mb-12">
          <Button variant="primary" size="default" asChild>
            <Link href="/search?q=">Hire an Industry Expert</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}