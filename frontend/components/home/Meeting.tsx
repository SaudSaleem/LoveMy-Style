"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

export function Meeting() {
  return (
    <section className="relative bg-foreground overflow-hidden">
      {/* Background Images Grid */}
      <div className="relative w-full h-204 opacity-60">
        <div className="grid grid-cols-3 h-full">
          {/* Left Image */}
          <div className="relative w-full h-full">
            <Image
              src="/images/expert/john-alston-profile.png"
              alt="Expert"
              fill
              className="object-cover"
            />
          </div>
          
          {/* Center Image */}
          <div className="relative w-full h-full">
            <Image
              src="/images/expert/john-group-image-1.jpg"
              alt="John Alston Group Photo"
              fill
              className="object-cover"
            />
          </div>
          
          {/* Right Image */}
          <div className="relative w-full h-full">
            <Image
              src="/images/expert/john-group-image-3.png"
              alt="Industry Experts"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white px-4 max-w-[1029px] flex flex-col items-center gap-16">
          {/* Text Content */}
          <div className="flex flex-col gap-5">
            <h2 className="text-5xl font-bold max-w-[1111px]">
              Interested & would like to learn more?
            </h2>
            <p className="text-2xl max-w-[881px]">
              <span className="font-medium">Book a meeting with our </span>
              <span className="font-bold">Founder & CEO, John Alston</span>
            </p>
          </div>

          {/* CTA Button */}
          <Button variant="secondary" size="default" asChild>
          <a href="https://calendly.com/john-lovemy/meeting-with-john-alston-lovemy-dofygate?utm_source=schedule_from_linkedin&month=2025-12" target="_blank"
    rel="noopener noreferrer">Book Meeting</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

