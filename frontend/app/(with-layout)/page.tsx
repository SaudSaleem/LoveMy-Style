import { Hero } from "@/components/home/Hero";
import { Experts } from "@/components/home/Experts";
import { Meeting } from "@/components/home/Meeting";
import { ExpertCategories } from "@/components/home/ExpertCategories";
import { ServiceOptions } from "@/components/home/ServiceOptions";
import { VideoSection } from "@/components/home/VideoSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Testimonials } from "@/components/home/Testimonials";
import { Advantages } from "@/components/home/Advantages";
import { CTASection } from "@/components/home/CTASection";

export default function Home() {
  return (
    <main>
      <Hero />
      <Experts />
      <Meeting />
      <ExpertCategories />
      <ServiceOptions />
      <VideoSection />
      <HowItWorks />
      <Testimonials />
      <Advantages />
      <CTASection />
    </main>
  );
}
