"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Creator, getCreators } from "@/lib/api";
import { useWalletContext } from "@/providers/WalletProvider";

function formatAmount(lamports: string): string {
  const amount = parseInt(lamports) / 1_000_000;
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  return `$${amount.toFixed(2)}`;
}

function CreatorCard({ creator }: { creator: Creator }) {
  return (
    <Link href={`/creators/${creator.username}`}>
      <div className="group h-full rounded-xl border-4 border-border bg-white p-6 shadow-[4px_4px_0px_0px_var(--border)] transition-all hover:shadow-[6px_6px_0px_0px_var(--border)] hover:-translate-x-0.5 hover:-translate-y-0.5">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-xl border-2 border-border bg-primary text-2xl font-black shadow-[3px_3px_0px_0px_var(--border)]">
          {creator.username.charAt(0).toUpperCase()}
        </div>

        <h3 className="mb-2 text-xl font-black">@{creator.username}</h3>

        <p className="mb-4 text-sm text-muted-foreground">
          {creator.wallet_address.slice(0, 6)}...{creator.wallet_address.slice(-4)}
        </p>

        <div className="flex items-center gap-4">
          <div>
            <div className="text-lg font-bold text-primary">
              {formatAmount(creator.total_amount)}
            </div>
            <div className="text-xs text-muted-foreground">Earned</div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <div className="text-lg font-bold">{creator.total_tips}</div>
            <div className="text-xs text-muted-foreground">Tips</div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function CreatorsPage() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const data = await getCreators();
        setCreators(data);
      } catch (error) {
        console.error("Failed to fetch creators:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCreators();
  }, []);

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b-4 border-border bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center">
            <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" />
            <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" />
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="outline" size="sm">
                Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b-4 border-border py-16">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-10 top-10 h-24 w-24 rotate-12 rounded-xl border-4 border-border bg-secondary opacity-60" />
          <div className="absolute right-20 top-20 h-20 w-20 rounded-full border-4 border-border bg-accent opacity-60" />
          <div className="absolute bottom-10 right-1/4 h-16 w-16 -rotate-6 rounded-lg border-4 border-border bg-primary opacity-60" />
        </div>

        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-4 text-4xl font-black leading-tight tracking-tight md:text-5xl">
              <span className="relative inline-block">
                <span className="relative z-10">Creators</span>
                <span className="absolute -bottom-2 left-0 right-0 -z-0 h-4 bg-primary" />
              </span>{" "}
              on Superstream
            </h1>

            <p className="mx-auto mb-8 max-w-xl text-lg text-muted-foreground">
              Discover and support amazing creators. Send tips with stablecoins instantly.
            </p>

            <Link href="/">
              <Button size="lg" className="gap-2">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Become a Creator
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : creators.length === 0 ? (
          <div className="rounded-xl border-4 border-border bg-white p-12 text-center shadow-[4px_4px_0px_0px_var(--border)]">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl border-2 border-border bg-muted">
              <svg
                className="h-8 w-8 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-black">No creators yet</h3>
            <p className="text-muted-foreground">Be the first to join as a creator!</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => (
              <CreatorCard key={creator.username} creator={creator} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
