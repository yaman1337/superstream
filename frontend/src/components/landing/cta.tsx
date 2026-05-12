"use client";

import { Button } from "@/components/ui/button";
import { useWaitlist } from "./waitlist-context";

export function CTA() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="border-b-4 border-border py-20">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-2xl border-4 border-border bg-primary p-8 shadow-[6px_6px_0px_0px_var(--border)] md:p-12">
          <div className="absolute -right-10 -top-10 h-40 w-40 rotate-12 rounded-xl border-4 border-border bg-secondary opacity-40" />
          <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full border-4 border-border bg-accent opacity-40" />
          
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-black md:text-4xl">
              Ready to Support Streamers?
            </h2>
            <p className="mb-8 text-lg">
              Join thousands of viewers supporting their favorite content
              creators with instant stablecoin tips on Solana.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button variant="outline" size="lg" className="bg-white" onClick={openWaitlist}>
                Join Waitlist
              </Button>
              <Button
                size="lg"
                className="border-primary-foreground bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                onClick={openWaitlist}
              >
                Register as Streamer
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
