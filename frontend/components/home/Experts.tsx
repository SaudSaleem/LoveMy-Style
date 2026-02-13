"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Expert {
  id: string;
  name: string;
  title: string;
  company: string;
  location: string;
  image: string;
  verified: boolean;
}

function ExpertCard({ expert }: { expert: Expert }) {
  return (
    <div className="relative w-[18rem] h-120 shrink-0 rounded-[10px] overflow-hidden border border-[#eeeeee] bg-linear-to-b from-[rgba(252,252,252,0.7)] to-[rgba(252,252,252,0.56)] shadow-[0px_16px_35px_0px_rgba(21,32,30,0.04)]">
      {/* Profile Image Container */}
      <div className="absolute inset-[7px] rounded-[10px] overflow-hidden border-[1.5px] border-[rgba(124,139,137,0.27)]">
        <div className="relative w-full h-full">
          <Image
            src={expert.image}
            alt={expert.name}
            fill
            className="object-cover object-center"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-black opacity-100" />
        </div>
      </div>

      {/* Profile Info */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col">
        {/* User Info */}
        <div className="px-7 py-5 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="text-white text-xl font-bold leading-normal">
              {expert.name}
            </h3>
            {expert.verified && (
              <div className="w-4 h-4 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
  <g clipPath="url(#clip0_758_24)">
    <path d="M11.5 4.5H4.5V11.5H11.5V4.5Z" fill="black"/>
    <path d="M2.3438 5.6562L0 8L2.3438 10.3438V13.6575H5.6575L8 16L10.3425 13.6575H13.6575V10.3425L16 8L13.6575 5.6575V2.3438H10.3437L8 0L5.6562 2.3438H2.3437L2.3438 5.6562ZM7.3926 8.409L10.1466 5.6436L11.1171 6.6175L7.3926 10.3574L6.4221 9.3835L5.0549 8.0102L6.0254 7.035L7.3926 8.409Z" fill="#05947C"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M10.1465 5.6438L7.39256 8.40916L6.02537 7.03524L5.05487 8.01045L6.42206 9.3837L7.39256 10.3576L11.117 6.61767L10.1465 5.6438Z" fill="white"/>
  </g>
  <defs>
    <clipPath id="clip0_758_24">
      <rect width="16" height="16" fill="white"/>
    </clipPath>
  </defs>
</svg>
              </div>
            )}
          </div>
          <div className="text-white text-sm leading-normal tracking-[-0.3px]">
            <p className="font-medium mb-0">{expert.title}</p>
            <p className="font-bold">{expert.company}</p>
          </div>
        </div>

        {/* User Stats */}
        <div className="px-6 pb-6 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-white" />
          <span className="text-white text-[15px] font-bold">
            United Kingdom
          </span>
        </div>
      </div>
    </div>
  );
}

export function Experts() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchExperts = async () => {
      try {
        const response = await fetch("/api/experts-query?perPage=24", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch experts");
        }

        const result = await response.json();
        if (isMounted) {
          setExperts(Array.isArray(result?.data) ? result.data : []);
        }
      } catch (error) {
        console.error("Error fetching experts:", error);
        if (isMounted) {
          setExperts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchExperts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const checkScrollable = () => {
      if (!scrollContainerRef.current) {
        setIsScrollable(false);
        return;
      }

      const { scrollWidth, clientWidth, scrollLeft } = scrollContainerRef.current;
      const canScroll = scrollWidth > clientWidth + 1;
      setIsScrollable(canScroll);

      if (!canScroll) {
        setScrollProgress(0);
        return;
      }

      const maxScroll = scrollWidth - clientWidth;
      const progress = (scrollLeft / maxScroll) * 100;
      setScrollProgress(progress);
    };

    checkScrollable();
    window.addEventListener("resize", checkScrollable);
    return () => {
      window.removeEventListener("resize", checkScrollable);
    };
  }, [experts, isLoading]);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      const maxScroll = scrollWidth - clientWidth;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      const progress = (scrollLeft / maxScroll) * 100;
      setScrollProgress(progress);
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320; // card width + gap
      const newScroll =
        direction === "left"
          ? scrollContainerRef.current.scrollLeft - scrollAmount
          : scrollContainerRef.current.scrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScroll,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="bg-foreground py-20 sm:px-72 px-4">
      <div className="max-w-[1608px] mx-auto">
        {/* Header */}
        <div className="text-center text-white mb-20">
          <h2 className="text-5xl font-bold mb-5 mx-auto" style={{ maxWidth: "46rem" }}>
            Meet the Experts Driving Fashion Growth.
          </h2>
          <p className="text-2xl font-medium mx-auto" style={{ maxWidth: "56.125rem" }}>
            The experts you can rely on. Choose from one of the Industries top talent 
            in each field to find the partner or team you want to work with.
          </p>
        </div>

        {/* Expert Cards Carousel */}
        <div className="mb-20">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-10 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {experts.map((expert) => (
              <Link
                key={expert.id}
                href={`/u/${encodeURIComponent(expert.id)}`}
                className="block rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                aria-label={`View ${expert.name} profile`}
              >
                <ExpertCard expert={expert} />
              </Link>
            ))}

            {!isLoading && experts.length === 0 && (
              <div className="w-full py-10 text-center text-white text-lg font-medium">
                No experts found.
              </div>
            )}
          </div>

          {/* Slider and Navigation */}
          {isScrollable && (
            <div className="flex items-center justify-between mt-10">
              {/* Progress Bar */}
              <div className="flex-1 max-w-[1344px]">
                <div className="relative h-1 bg-[#424242] rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(20, scrollProgress)}%` }}
                  />
                </div>
              </div>

              {/* Navigation Arrows */}
              <div className="flex items-center gap-5 ml-12">
                <button
                  onClick={() => scroll("left")}
                  className="w-15 h-15 rounded-[29px] border-2 border-primary flex items-center justify-center hover:bg-primary/10 transition-all"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                <button
                  onClick={() => scroll("right")}
                  className="w-15 h-15 rounded-[29px] border-2 border-primary flex items-center justify-center hover:bg-primary/10 transition-all"
                  aria-label="Next"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <p className="text-white text-2xl font-bold tracking-[7.2px] uppercase mb-8">
            Stop Guessing, Start Growing.
          </p>
          <Button variant="primary" size="default" asChild>
            <a href="/search?q=">Browse Experts</a>
          </Button>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}

