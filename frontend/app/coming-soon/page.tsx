import { Button } from "@/components/ui/button";
export default function ComingSoon() {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-300px)] gap-10">
      <h1 className="text-4xl font-bold">Coming Soon</h1>
      <p className="text-2xl">We are working on something great. Please check back soon.</p>
      <Button variant="primary" size="default" asChild>
        <a href="https://calendly.com/john-lovemy/meeting-with-john-alston-lovemy-dofygate?utm_source=schedule_from_linkedin&month=2025-12" target="_blank">Book Meeting</a>
      </Button>
    </div>
  );
}