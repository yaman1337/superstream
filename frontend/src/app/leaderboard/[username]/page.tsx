"use client";

import { use } from "react";
import { getStreamerByUsername, getLeaderboard, Streamer, LeaderboardEntry } from "@/lib/api";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

interface LeaderboardPageProps {
  params: Promise<{ username: string }>;
}

function ShareButtons({ url, username }: { url: string; username: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(`Check out ${username}'s tip leaderboard on Superstream! 💰`);
    const shareUrl = encodeURIComponent(url);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${shareUrl}`, "_blank");
  };

  return (
    <div className="flex gap-3">
      <Button variant="outline" onClick={handleCopy}>
        {copied ? (
          <>
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Copied!
          </>
        ) : (
          <>
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            Copy Link
          </>
        )}
      </Button>
      <Button variant="secondary" onClick={handleTwitterShare}>
        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Share on X
      </Button>
    </div>
  );
}

function formatTotalUSDC(amount: string): string {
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

export default function LeaderboardPage({ params }: LeaderboardPageProps) {
  const { username } = use(params);
  const [streamer, setStreamer] = useState<Streamer | null>(null);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [totalAmount, setTotalAmount] = useState("0");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const streamerData = await getStreamerByUsername(username);
        if (!streamerData) {
          setError(true);
          return;
        }
        setStreamer(streamerData);

        const leaderboardData = await getLeaderboard(streamerData.wallet_address, 50);
        setEntries(leaderboardData);
        
        const total = leaderboardData.reduce((sum, entry) => sum + parseFloat(entry.total_amount), 0);
        setTotalAmount(total.toString());
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [username]);

  if (loading) {
    return (
      <main className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <div className="animate-pulse space-y-6">
              <div className="h-12 w-48 rounded-lg bg-muted" />
              <div className="h-32 rounded-xl border-4 border-border bg-card" />
              <div className="h-96 rounded-xl border-4 border-border bg-card" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !streamer) {
    return (
      <main className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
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
              <h2 className="text-2xl font-black">Streamer not found</h2>
              <p className="mt-2 text-muted-foreground">
                The streamer &quot;{username}&quot; doesn&apos;t exist or hasn&apos;t registered yet.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <main className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 rounded-xl border-4 border-border bg-card p-6 shadow-[6px_6px_0px_0px_var(--border)]">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-primary font-black text-lg shadow-[3px_3px_0px_0px_var(--border)]">
                    {streamer.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-2xl font-black md:text-3xl">@{streamer.username}</h1>
                    <p className="text-sm text-muted-foreground">Tip Leaderboard</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-6">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                      Total Tips Received
                    </p>
                    <p className="text-3xl font-black text-primary">
                      ${formatTotalUSDC(totalAmount)}
                      <span className="ml-1 text-base font-bold text-muted-foreground">USDC</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                      Top Supporters
                    </p>
                    <p className="text-3xl font-black">
                      {entries.length}
                    </p>
                  </div>
                </div>
              </div>
              <ShareButtons url={pageUrl} username={streamer.username} />
            </div>
          </div>

          <LeaderboardTable entries={entries} />
        </div>
      </div>
    </main>
  );
}
