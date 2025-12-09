"use client";

import Image from "next/image";

export function HowItWorks() {
  return (
    <section className="bg-foreground py-20 pb-32 px-10 sm:px-80">
      <div className="max-w-400 mx-auto flex flex-col items-center gap-10">
        {/* Header */}
        <div className="text-center text-white max-w-220">
          <h2 className="text-[3.125rem] font-bold mb-5">
            Find an Expert or Consultant.
          </h2>
          <p className="text-2xl font-medium max-w-5xl mx-auto">
            Book an expert or consultant for the time you need & get skills you could not 
            previously afford into your business immediately within budget.
          </p>
        </div>

        {/* Steps Illustration */}
        <div className="w-full flex items-center justify-center">
          <Image
            src="/images/general/usage-example.svg"
            alt="How it works: Create Your Profile, Find what you need, Make a secure Payment"
            width={1955}
            height={250}
            className="w-full max-w-488 mx-auto h-auto hidden sm:block"
          />
          <Image
            src="/images/general/usage-example-mobile.png"
            alt="How it works: Create Your Profile, Find what you need, Make a secure Payment"
            width={375}
            height={250}
            className="w-full max-w-488 mx-auto h-auto block sm:hidden"
          />
        </div>
      </div>
    </section>
  );
}

