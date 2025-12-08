"use client";

import Image from "next/image";
import { Star } from "lucide-react";

interface Testimonial {
  id: number;
  title: string;
  quote: string;
  author: string;
  role: string;
  image: string;
  isTrustpilot?: boolean;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    title: "100% positive experience",
    quote: "LoveMy is now my favorite consulting agency and I wish every agency operated like this!",
    author: "Imran Brown",
    role: "Founder & CTO | Statewell",
    image: "/images/client/client-1.jpg",
  },
  {
    id: 2,
    title: "Exceeding expectations",
    quote: "It's hard to put into words how well our contractor is working out. His contributions are so valuable and his communication exceeds my expectations.",
    author: "Laura Facciani",
    role: "Director of Product | Broadway Media",
    image: "/images/client/client-2.jpg",
  },
  {
    id: 3,
    title: "Knowledgeable professional",
    quote: "Great experience and very useful in helping to move our business objectives forward.",
    author: "Michael Rogan",
    role: "Operations Director | ATC Systems",
    image: "/images/client/client-3.jpg",
    isTrustpilot: true,
  },
  {
    id: 4,
    title: "Our Client Manager, John, is awesome",
    quote: "We found quality talent for our needs. The developers are knowledgeable and offer good insights.",
    author: "Charlene Coleman",
    role: "Fractional VP, Marketing | Next12Me",
    image: "/images/client/client-1.jpg",
  },
  {
    id: 5,
    title: "Proxify made hiring developers easy",
    quote: "The technical screening is excellent and saved our organisation a lot of work. They are also quick to reply and fun to work with.",
    author: "Iain Macnab",
    role: "Development Tech Lead | Dayshape",
    image: "/images/client/client-2.jpg",
  },
  {
    id: 6,
    title: "A wholly positive experience",
    quote: "The developers we have employed have integrated well with the rest of the team and been a great success.",
    author: "Daniel Orteu",
    role: "Founder and CEO | Frog Stack Ltd.",
    image: "/images/client/client-3.jpg",
  },
  {
    id: 7,
    title: "A quick and easy process",
    quote: "LoveMy were very helpful and found us a really good individual to help us with our project.",
    author: "Solomon Drury",
    role: "Chief Financial Officer | Despatch Cloud",
    image: "/images/client/client-1.jpg",
    isTrustpilot: true,
  },
  {
    id: 8,
    title: "Great service",
    quote: "Fast turnaround, great talent sourced and fantastic ongoing support provided.",
    author: "Michael Cotter",
    role: "Co-owner | Wireless Connect Ltd.",
    image: "/images/client/client-2.jpg",
    isTrustpilot: true,
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="bg-background/8 border border-[rgba(49,65,88,0.5)] rounded-3xl p-10 flex flex-col gap-5">
      {/* Trustpilot Badge */}
      {testimonial.isTrustpilot && (
        <div className="flex items-center gap-2">
          <Star className="w-6 h-6 text-green-500 fill-green-500" />
          <span className="text-white text-lg font-medium">Trustpilot</span>
        </div>
      )}

      {/* Title */}
      <h3 className="text-white text-2xl font-medium leading-8">
        {testimonial.title}
      </h3>

      {/* Quote */}
      <p className="text-white/70 text-lg font-medium leading-[29px]">
        {testimonial.quote}
      </p>

      {/* Author */}
      <div className="flex items-center gap-4 mt-auto pt-4">
        <div className="relative w-[64px] h-[64px] rounded-full overflow-hidden shadow-[0px_0px_0px_2px_#314158]">
          <Image
            src={testimonial.image}
            alt={testimonial.author}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex-1">
          <p className="text-white text-lg font-bold leading-7">
            {testimonial.author}
          </p>
          <p className="text-white/70 text-[15px] font-medium leading-[23px]">
            {testimonial.role}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Testimonials() {

  return (
    <section className="bg-foreground  overflow-hidden">
      <div className="max-w-412 mx-auto border border-primary rounded-[10px] py-20 px-12">
        {/* Header */}
        <div className="text-center text-white mb-20">
          <h2 className="text-5xl font-bold mb-5 max-w-292 mx-auto">
            Why Our Clients Choose LoveMy Fashion:
          </h2>
          <p className="text-2xl font-medium max-w-3xl mx-auto">
            Take a look at the successful stories from LoveMy
          </p>
        </div>

        {/* Testimonials Grid - Masonry Layout */}
        <div className="flex flex-wrap gap-8 sm:pt-16 justify-between">
          {testimonials.map((testimonial, colIndex) => (
            <div key={colIndex} className="flex flex-col gap-8 w-full sm:w-88">
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />

            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

