"use client";

import { use } from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getCreatorProfile, CreatorProfile, TipLink } from "@/lib/api";
import { CreatorNavbar } from "@/components/layout/CreatorNavbar";

interface CreatorPageProps {
  params: Promise<{ username: string }>;
}

function formatUSDC(amount: string): string {
  const value = parseFloat(amount) / 1_000_000;
  if (value >= 1000) {
    return value.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function StreamCard({ name, uuid, tipType }: { name: string | null; uuid: string; tipType: string }) {
  const tipTypeLabels: Record<string, string> = {
    livestream: "Live Stream",
    support: "Support",
    goal: "Goal",
  };

  return (
    <Link
      href={`/tip-link/${uuid}`}
      className="group block rounded-xl border-4 border-border bg-card p-5 shadow-[4px_4px_0px_0px_var(--border)] transition-all hover:shadow-[6px_6px_0px_0px_var(--border)] hover:-translate-x-[2px] hover:-translate-y-[2px]"
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {tipTypeLabels[tipType] || tipType}
            </span>
          </div>
          <h3 className="text-lg font-black group-hover:text-primary transition-colors">
            {name || "Tip Link"}
          </h3>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t-2 border-border">
        <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground transition-colors">
          View Details & Leaderboard →
        </span>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full rounded-xl border-4 border-border bg-card p-12 text-center shadow-[4px_4px_0px_0px_var(--border)]">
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
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      </div>
      <h3 className="text-xl font-black">No Active Campaigns</h3>
      <p className="mt-2 text-muted-foreground">
        This creator hasn&apos;t set up any streams or campaigns yet.
      </p>
    </div>
  );
}

export default function CreatorPage({ params }: CreatorPageProps) {
  const { username } = use(params);
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const data = await getCreatorProfile(username);
        setCreator(data);
      } catch (err) {
        console.error("Error fetching creator:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [username]);

  if (loading) {
    return (
      <>
        <CreatorNavbar />
        <main className="min-h-screen bg-background py-12">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-5xl">
              <div className="animate-pulse space-y-8">
                <div className="h-48 rounded-xl border-4 border-border bg-card" />
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-64 rounded-xl border-4 border-border bg-card" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error || !creator) {
    return (
      <>
        <CreatorNavbar />
        <main className="min-h-screen bg-background py-12">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-5xl">
              <div className="rounded-xl border-4 border-border bg-card p-12 text-center shadow-[6px_6px_0px_0px_var(--border)]">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl border-2 border-border bg-destructive/10">
                  <svg
                    className="h-8 w-8 text-destructive"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h2 className="text-2xl font-black">Creator not found</h2>
                <p className="mt-2 text-muted-foreground">
                  The creator &quot;{username}&quot; doesn&apos;t exist or hasn&apos;t registered yet.
                </p>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  const tipLinks: TipLink[] = creator.tip_links || [];

  return (
    <>
      <CreatorNavbar />
      <main className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-5xl">
          <div className="mb-10 rounded-xl border-4 border-border bg-card p-6 shadow-[6px_6px_0px_0px_var(--border)] md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-border bg-gradient-to-br from-primary to-accent font-black text-4xl text-white shadow-[4px_4px_0px_0px_var(--border)]">
                {creator.streamer.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-black md:text-4xl">
                  @{creator.streamer.username}
                </h1>
                <p className="mt-1 text-muted-foreground">Creator Profile</p>
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              <div className="rounded-xl border-2 border-border bg-background p-4">
                <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Total Tips
                </p>
                <p className="mt-1 text-3xl font-black">
                  {creator.total_tips.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border-2 border-border bg-background p-4">
                <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Total Earned
                </p>
                <p className="mt-1 text-3xl font-black text-primary">
                  ${formatUSDC(creator.total_amount)}
                  <span className="ml-1 text-base font-bold text-muted-foreground">USDC</span>
                </p>
              </div>
              <div className="rounded-xl border-2 border-border bg-background p-4">
                <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Active Tip Links
                </p>
                <p className="mt-1 text-3xl font-black">
                  {tipLinks.length}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-black">Tip Links</h2>
          </div>

          {tipLinks.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tipLinks.map((link) => (
                <StreamCard
                  key={link.link_uuid}
                  name={link.name}
                  uuid={link.link_uuid}
                  tipType={link.tip_type}
                />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
      </div>
    </main>
    </>
  );
}
