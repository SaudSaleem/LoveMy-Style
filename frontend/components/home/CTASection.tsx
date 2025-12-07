"use client";

import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="bg-primary py-28 px-4">
      <div className="max-w-[999px] mx-auto flex flex-col items-center gap-8 text-center">
        {/* Heading */}
        <h2 className="text-5xl font-bold text-white max-w-[1209px]">
          Interested & would like to learn more?
        </h2>

        {/* Subheading */}
        <p className="text-2xl text-white max-w-[849px]">
          Book a meeting with our{" "}
          <span className="font-bold">Founder & CEO, John Alston</span>
        </p>

        {/* CTA Button */}
        <Button variant="secondary" size="default" asChild>
          <a href="https://calendly.com/john-lovemy/meeting-with-john-alston-lovemy-dofygate?utm_source=schedule_from_linkedin&month=2025-12" target="_blank"
    rel="noopener noreferrer">Book Meeting</a>
        </Button>
      </div>
    </section>
  );
}

