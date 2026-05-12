"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useWaitlist } from "./waitlist-context";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useRouter } from "next/navigation";
import { env } from "@/lib/env";

export function Hero() {
  const { openWaitlist } = useWaitlist();
  const { connected } = useWallet();
  const { setVisible } = useWalletModal();
  const router = useRouter();

  const handleLaunchApp = () => {
    if (connected) {
      router.push("/dashboard");
    } else {
      setVisible(true);
    }
  };

  return (
    <section className="relative overflow-hidden border-b-4 border-border py-20 md:py-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-10 top-20 h-32 w-32 rotate-12 rounded-xl border-4 border-border bg-secondary opacity-60" />
        <div className="absolute right-20 top-40 h-24 w-24 rounded-full border-4 border-border bg-accent opacity-60" />
        <div className="absolute bottom-20 left-1/4 h-20 w-20 -rotate-6 rounded-lg border-4 border-border bg-primary opacity-60" />
        <div className="absolute right-1/3 bottom-10 h-16 w-16 rotate-12 rounded-full border-4 border-border bg-pink-400 opacity-60" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border-2 border-border bg-white px-4 py-2 shadow-[3px_3px_0px_0px_var(--border)]">
            <Image src="/solana.png" alt="Solana" width={20} height={20} className="h-5 w-5" />
            <span className="text-sm font-bold">Built on Solana</span>
          </div>

          <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight md:text-6xl lg:text-7xl">
            Support Your Favorite
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">Streamers</span>
              <span className="absolute -bottom-2 left-0 right-0 -z-0 h-4 bg-primary" />
            </span>{" "}
            with Stablecoins
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground md:text-xl">
            The fastest way to tip streamers. Pay with USDC, PYUSD, or any stablecoin.
            Instant settlement, near-zero fees, powered by Solana.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            {env.waitlistMode ? (
              <>
                <Button size="xl" className="w-full sm:w-auto" onClick={openWaitlist}>
                  Join Waitlist
                </Button>
                <Button variant="outline" size="xl" className="w-full sm:w-auto" onClick={openWaitlist}>
                  Register as Streamer
                </Button>
              </>
            ) : (
              <>
                <Button size="xl" className="w-full sm:w-auto" onClick={handleLaunchApp}>
                  {connected ? "Launch App" : "Connect Wallet"}
                </Button>
                <Button variant="outline" size="xl" className="w-full sm:w-auto" onClick={openWaitlist}>
                  Register as Streamer
                </Button>
              </>
            )}
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border bg-secondary shadow-[3px_3px_0px_0px_var(--border)]">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-lg font-bold">Instant</div>
                <div className="text-sm text-muted-foreground">Settlement</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border bg-accent shadow-[3px_3px_0px_0px_var(--border)]">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-lg font-bold">Any Stablecoin</div>
                <div className="text-sm text-muted-foreground">USDC, PYUSD & more</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border bg-primary shadow-[3px_3px_0px_0px_var(--border)]">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-lg font-bold">Secure</div>
                <div className="text-sm text-muted-foreground">
                  On-chain transparency
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
