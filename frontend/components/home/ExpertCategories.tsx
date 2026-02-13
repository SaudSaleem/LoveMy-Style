"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

const categories = [
  "C-Suite Leaders",
  "Merchandisers",
  "Buyers",
  "Designers",
  "Ecommerce",
  "Marketing",
  "Finance",
];

export function ExpertCategories() {
  return (
    <section className="bg-primary py-20 px-4">
      <div className="max-w-400 mx-auto flex flex-col items-center gap-10">
        {/* Header */}
        <div className="text-center text-white max-w-360">
          <h2 className="text-5xl font-bold mb-5">
            Harness the Best Experts in the Fashion Industry
          </h2>
          <p className="text-2xl font-medium max-w-300 mx-auto">
            Book an expert to work with you by the hour, or a consultant to advise; 
            for the time you need & get skills you could not previously afford in your 
            business immediately within budget.
          </p>
        </div>

        {/* Category Tags */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {categories.map((category) => (
            <Link href={`/search?q=${category}`} key={category}>
            <button
              key={category}
              className="backdrop-blur-[12.5px] bg-foreground/16 border border-white rounded-full px-7 py-2.5 text-white text-xl font-medium hover:bg-foreground/30 transition-all"
            >
              {category}
            </button>
            </Link>
          ))}
          <Link href="/search?q=" className="backdrop-blur-[12.5px] bg-foreground/16 border border-white rounded-full px-7 py-2.5 text-white text-xl font-medium hover:bg-foreground/30 transition-all">
            + More
          </Link>
        </div>

        {/* Tagline */}
        <p className="text-white text-2xl font-bold tracking-[7.2px] uppercase text-center max-w-236">
          Plus many more key disciplines...
        </p>

        {/* CTA Button */}
        <Button
          variant="transparent"
          size="default"
          className="text-lg border-white"
          asChild
        >
          <a href="/search?q=">View All</a> 
        </Button>
      </div>
    </section>
  );
}

