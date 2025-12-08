"use client";

import { Button } from "@/components/ui/button";
import { HeartHandshake, CalendarClock, ShieldCheck, Check, Headphones, CircleCheck, TrendingUp, Clock4, Users, RefreshCcw, X, Star, MessageCircle, Repeat } from "lucide-react";

interface FeaturePoint {
  text: string;
  icon?: React.ReactNode;
}

interface AdvantageCard {
  icon: React.ReactNode;
  title: string;
  description: string;
  points: FeaturePoint[];
}

const advantages: AdvantageCard[] = [
  {
    icon: <HeartHandshake className="w-8 h-8 text-primary" />,
    title: "Supported Expertise or Consultancy",
    description: "Whether you opt for a self-service approach or our managed solution, LoveMy Style are with you all the way to assist. If something is not working out, let us know and we will work with you to resolve it and get back to growth.",
    points: [
      { text: "We don't just leave you to it - active support included", icon: <Headphones className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
      { text: "We take an active interest in the work carried out", icon: <CircleCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
      { text: "We step in to assist if needed to get you back to growth", icon: <TrendingUp className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
    ],
  },
  {
    icon: <CalendarClock className="w-8 h-8 text-primary" />,
    title: "Total Flexibility - Cancel Any Time",
    description: "You can book a single consultant for 3 hours or have a team of 5 on monthly retainer and switch experts or cancel all services at any time - keep in close contact with LoveMy and we will support you.",
    points: [
      { text: "Book from 3 hours to full teams on retainer", icon: <Clock4 className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
      { text: "Switch experts anytime to match your needs", icon: <Repeat className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
      { text: "No long-term commitments - cancel anytime", icon: <CircleCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
    ],
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-primary" />,
    title: "Vetted Quality of Experts",
    description: "All of our LoveMy experts have not only been vetted by LoveMy Style but interviewed more than once and we are comfortable that the services they advertise and hourly rate represent excellent value.",
    points: [
      { text: "Multiple interviews ensure expert quality", icon: <CircleCheck className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
      { text: "Services and rates represent excellent value", icon: <Star className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
      { text: "We welcome feedback and stay in constant contact", icon: <Users className="w-5 h-5 text-primary mt-0.5 shrink-0" />   },
    ],
  },
];

function AdvantageCard({ card }: { card: AdvantageCard }) {
  return (
    <div className="bg-background rounded-2xl p-9 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] flex flex-col h-140">
      {/* Icon */}
      <div className="bg-gray-200 rounded-[14px] w-16 h-16 flex items-center justify-center mb-6">
        {card.icon}
      </div>

      {/* Title */}
      <h3 className="text-3xl font-bold text-neutral-950 leading-9 mb-4">
        {card.title}
      </h3>

      {/* Description */}
      <p className="text-[15px] font-medium text-black/80 leading-6 mb-8">
        {card.description}
      </p>

      {/* Feature Points */}
      <div className="flex flex-col gap-3 mt-auto">
        {card.points.map((point, index) => (
          <div key={index} className="flex items-start gap-3">
            {point.icon || <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />}
            <p className="text-base sm:text-sm font-bold text-black/80 leading-5">
              {point.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Advantages() {
  return (
    <section className="bg-foreground py-20 pt-28 px-4">
      <div className="max-w-340 mx-auto flex flex-col items-center gap-16">
        {/* Header */}
        <div className="text-center text-white max-w-212">
          <p className="text-[2rem] font-bold tracking-[9.3px] uppercase mb-5">
            The LoveMy Advantage:
          </p>
          <h2 className="text-5xl font-bold">
            Affordable Industry Experts From the Fashion Industry that Understand Your Business.
          </h2>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {advantages.map((card, index) => (
            <AdvantageCard key={index} card={card} />
          ))}
        </div>

        {/* CTA Button */}
        <Button variant="secondary" size="default" asChild>
          <a href="/coming-soon">Hire an Expert</a>
        </Button>
      </div>
    </section>
  );
}

