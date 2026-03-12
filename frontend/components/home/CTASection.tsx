"use client";

import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="bg-primary px-4 py-28">
      <div className="mx-auto flex max-w-249.75 flex-col items-center gap-8 text-center">
        {/* Heading */}
        <h2 className="max-w-302.25 text-5xl font-bold text-white">
          Interested & would like to learn more?
        </h2>

        {/* Subheading */}
        <p className="max-w-212.25 text-2xl text-white">
          Book a meeting with our{" "}
          <span className="font-bold">Founder & CEO, John Alston</span>
        </p>

        {/* CTA Button */}
        <Button variant="secondary" size="default" asChild>
          <a
            href="https://calendly.com/john-lovemy/meeting-with-john-alston-lovemy-dofygate?utm_source=schedule_from_linkedin&month=2025-12"
            target="_blank"
            rel="noopener noreferrer"
          >
            Book Meeting
          </a>
        </Button>

        <div className="mt-8 flex flex-col items-center gap-5 text-center text-white">
          <div className="flex flex-col gap-1">
            <p className="text-[2.125rem] font-bold leading-tight">John Alston</p>
            <p className="text-[2rem] leading-tight">Founder & CEO, LoveMy Ltd</p>
          </div>

          <a
            href="mailto:john@lovemy.community"
            className="text-[2.125rem] font-bold leading-tight hover:underline"
          >
            john@lovemy.community
          </a>

          <a
            href="https://www.lovemy.fashion"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[2.125rem] font-bold leading-tight hover:underline"
          >
            www.LoveMy.Fashion
          </a>

          <a href="tel:+447540269369" className="text-[2.125rem] font-bold leading-tight">
            +44 (0) 7540 269 369
          </a>

          <p className="text-[2rem] leading-tight">
            5-6 Grays Yard, Springfield Road, Chelmsford, CM2 6QR
          </p>
        </div>
      </div>
    </section>
  );
}

