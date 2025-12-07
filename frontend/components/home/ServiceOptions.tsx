"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

export function ServiceOptions() {
  return (
    <section className="bg-black py-20 px-4">
      <div className="max-w-400 mx-auto">
        {/* Header */}
        <div className="text-center text-white mb-16">
          <h2 className="text-5xl font-bold mb-5 max-w-272 mx-auto">
            Self Service or Our Managed Solution?
          </h2>
          <p className="text-2xl font-medium max-w-328 mx-auto">
            Use Self Service to onboard, browse experts, and book by the hour or as consultants. 
            For complex need – teams, specialist projects, or turnaround/growth/exit plans - 
            contact us for our managed solution.
          </p>
        </div>

        {/* Cards Container */}
        <div className="flex gap-6 justify-center items-stretch max-w-348 mx-auto">
          {/* Self Service Card */}
          <div className="bg-white rounded-[5px] p-8 flex-1 max-w-220 h-[351px] relative overflow-hidden">
            <div className="inline-flex h-full">
                <div className="relative z-10 flex flex-col justify-between">
                <h3 className="text-[3rem] font-bold text-black mb-4">
                    Self Service
                </h3>
                <p className="text-[1.1rem] font-medium text-black max-w-120 leading-normal">
                    Onboard & Login to browse profiles and find who you need - book them in 
                    using their live calendar; by the hour or on a monthly retainer.
                </p>
                <Button 
                    variant="secondary-primary-outline" 
                    size="default"
                    className="w-fit"
                    asChild
                >
                    <a href="/coming-soon">Login</a>
                    
                </Button>
                </div>
                {/* Decorative Image */}
                <div className="">
                <Image
                    src="/images/service0ptions/self-service.png"
                    alt=""
                    width={400}
                    height={351}
                    className="object-contain"
                />
                </div>
            </div>
          </div>

          {/* Managed Solution Card */}
          <div className="bg-white rounded-[5px] p-8 flex-1 max-w-150 h-[351px] relative">
            <div className="inline-flex flex-col justify-between h-full">
              <h3 className="text-[3rem] font-bold text-black">
                Managed Solution
              </h3>
              <Button 
                variant="secondary-primary-outline" 
                size="default"
                className="w-fit"
                asChild
              >
                <a href="/coming-soon">Contact Us</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

