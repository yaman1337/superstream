"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getTipLinkDetail, getTipLinkTips, TipLinkDetail, TipLinkTip } from "@/lib/api";
import { CreatorNavbar } from "@/components/layout/CreatorNavbar";
import { Trophy, Medal, Award, ExternalLink, Copy, Check, ChevronLeft } from "lucide-react";

interface TipLinkPageProps {
  params: Promise<{ uuid: string }>;
}

function formatAmount(amount: string): string {
  const value = parseFloat(amount) / 1_000_000;
  if (value >= 1000) {
    return value.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function truncateAddress(address: string): string {
  if (!address || address.length <= 12) return address || "-";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function ShareButtons({ url, tipLinkName, creatorUsername }: { url: string; tipLinkName: string; creatorUsername: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTwitterShare = () => {
    const text = encodeURIComponent(`Support ${creatorUsername} by tipping on "${tipLinkName}"! 🎁💰`);
    const shareUrl = encodeURIComponent(url);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${shareUrl}`, "_blank");
  };

  return (
    <div className="flex gap-3">
      <button
        onClick={handleCopy}
        className="flex items-center gap-2 rounded-lg border-2 border-border bg-background px-4 py-2 font-bold hover:bg-muted transition-colors"
      >
        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied!" : "Copy Link"}
      </button>
      <button
        onClick={handleTwitterShare}
        className="flex items-center gap-2 rounded-lg border-2 border-border bg-black text-white px-4 py-2 font-bold hover:bg-zinc-800 transition-colors"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Share on X
      </button>
    </div>
  );
}

function TopTipperCard({ tip, rank }: { tip: TipLinkTip; rank: number }) {
  const icons = [Trophy, Medal, Award];
  const colors = [
    "from-amber-200 to-yellow-300 border-amber-400",
    "from-slate-200 to-slate-300 border-slate-400",
    "from-amber-100 to-orange-200 border-amber-500",
  ];
  const iconColors = ["text-yellow-600", "text-slate-500", "text-amber-600"];
  const bgColors = ["bg-amber-50", "bg-slate-50", "bg-orange-50"];

  const Icon = icons[rank - 1];
  const gradientClass = colors[rank - 1];
  const iconColor = iconColors[rank - 1];
  const bgColor = bgColors[rank - 1];

  return (
    <div className={`relative rounded-xl border-2 border-border ${bgColor} p-5 shadow-[4px_4px_0px_0px_var(--border)] overflow-hidden`}>
      <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br ${gradientClass} opacity-30 blur-xl`} />
      <div className="relative">
        <div className="mb-3 flex items-center gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-gradient-to-br ${gradientClass} shadow-[2px_2px_0px_0px_var(--border)]`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-lg font-black truncate">{tip.sender_username}</p>
            <p className="text-xs text-muted-foreground font-mono">
              {tip.sender_wallet ? truncateAddress(tip.sender_wallet) : "No wallet"}
            </p>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Amount</p>
            <p className="text-2xl font-black text-primary">${formatAmount(tip.amount)}</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border bg-white font-black text-lg">
            {rank}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TipLinkPage({ params }: TipLinkPageProps) {
  const { uuid } = use(params);
  const [tipLink, setTipLink] = useState<TipLinkDetail | null>(null);
  const [tips, setTips] = useState<TipLinkTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [linkData, tipsData] = await Promise.all([
          getTipLinkDetail(uuid),
          getTipLinkTips(uuid),
        ]);
        if (!linkData) {
          setError("Tip link not found");
          return;
        }
        setTipLink(linkData);
        setTips(tipsData);
      } catch (err) {
        console.error("Error fetching tip link:", err);
        setError("Failed to load tip link");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [uuid]);

  if (loading) {
    return (
      <>
        <CreatorNavbar />
        <main className="min-h-screen bg-background py-12">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-5xl animate-pulse space-y-8">
              <div className="h-8 w-32 rounded-lg bg-muted" />
              <div className="h-48 rounded-xl border-4 border-border bg-card" />
              <div className="h-32 rounded-xl border-4 border-border bg-card" />
              <div className="grid gap-6 sm:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-48 rounded-xl border-4 border-border bg-card" />
                ))}
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error || !tipLink) {
    return (
      <>
        <CreatorNavbar />
        <main className="min-h-screen bg-background py-12">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-5xl">
              <div className="rounded-xl border-4 border-border bg-card p-12 text-center shadow-[6px_6px_0px_0px_var(--border)]">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl border-2 border-border bg-destructive/10">
                  <svg className="h-8 w-8 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black">Tip Link Not Found</h2>
                <p className="mt-2 text-muted-foreground">{error || "This tip link doesn't exist or has been deactivated."}</p>
                <Link href="/creators" className="mt-6 inline-block">
                  <button className="rounded-lg border-2 border-border bg-primary px-6 py-2 font-bold text-white hover:opacity-90 transition-opacity">
                    Browse Creators
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  const sortedTips = [...tips].sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
  const topThree = sortedTips.slice(0, 3);

  const tipTypeLabels: Record<string, string> = {
    livestream: "Live Stream",
    support: "Support",
    goal: "Goal",
  };

  const tipLinkUrl = typeof window !== "undefined" ? `${window.location.origin}/tip/${tipLink.link_uuid}` : "";
  const pageUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <>
      <CreatorNavbar />
      <main className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-5xl">
            <Link href={`/creators/${tipLink.streamer_username}`} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="h-4 w-4" />
              Back to @{tipLink.streamer_username}
            </Link>

            <div className="mb-8 rounded-xl border-4 border-border bg-card p-6 shadow-[6px_6px_0px_0px_var(--border)] md:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="rounded-md bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
                      {tipTypeLabels[tipLink.tip_type] || tipLink.tip_type}
                    </span>
                    {!tipLink.is_active && (
                      <span className="rounded-md bg-destructive/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-destructive">
                        Inactive
                      </span>
                    )}
                  </div>
                  <h1 className="text-3xl font-black md:text-4xl">{tipLink.name || "Tip Link"}</h1>
                  <p className="mt-1 text-muted-foreground">by @{tipLink.streamer_username}</p>
                </div>
                <a
                  href={`/tip/${tipLink.link_uuid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg border-2 border-border bg-primary px-5 py-2.5 font-bold text-white hover:opacity-90 transition-opacity"
                >
                  <ExternalLink className="h-4 w-4" />
                  Send a Tip
                </a>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border-2 border-border bg-background p-4">
                  <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total Tips</p>
                  <p className="mt-1 text-3xl font-black">{tips.length}</p>
                </div>
                <div className="rounded-xl border-2 border-border bg-background p-4">
                  <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total Raised</p>
                  <p className="mt-1 text-3xl font-black text-primary">
                    ${formatAmount(tipLink.total_amount || "0")}
                    <span className="ml-1 text-base font-bold text-muted-foreground">USDC</span>
                  </p>
                </div>
                <div className="rounded-xl border-2 border-border bg-background p-4">
                  <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Unique Tippers</p>
                  <p className="mt-1 text-3xl font-black">{new Set(tips.map(t => t.sender_username)).size}</p>
                </div>
              </div>
            </div>

            {tips.length > 0 && (
              <div className="mb-8">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-black flex items-center gap-2">
                      <Trophy className="h-6 w-6 text-yellow-500" />
                      Leaderboard
                    </h2>
                    <p className="text-muted-foreground">Top supporters ranked by tip amount</p>
                  </div>
                  <ShareButtons
                    url={pageUrl}
                    tipLinkName={tipLink.name || "Tip Link"}
                    creatorUsername={tipLink.streamer_username}
                  />
                </div>

                {topThree.length > 0 && (
                  <div className="mb-8 grid gap-6 sm:grid-cols-3">
                    {topThree.map((tip, index) => (
                      <TopTipperCard key={tip.id} tip={tip} rank={index + 1} />
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border-4 border-border bg-card shadow-[6px_6px_0px_0px_var(--border)] overflow-hidden">
              <div className="border-b-4 border-border bg-muted p-4">
                <h2 className="text-xl font-black">All Tips</h2>
                <p className="text-sm text-muted-foreground">
                  {tips.length === 0 ? "No tips yet" : `${tips.length} tip${tips.length === 1 ? "" : "s"} received`}
                </p>
              </div>

              {tips.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl border-2 border-border bg-muted">
                    <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold">No tips yet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Be the first to tip!</p>
                  <a
                    href={`/tip/${tipLink.link_uuid}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg border-2 border-border bg-primary px-6 py-2.5 font-bold text-white hover:opacity-90 transition-opacity"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Send a Tip
                  </a>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-border bg-muted/50">
                        <th className="px-4 py-3 text-left text-sm font-black uppercase tracking-wider">#</th>
                        <th className="px-4 py-3 text-left text-sm font-black uppercase tracking-wider">Tipper</th>
                        <th className="px-4 py-3 text-left text-sm font-black uppercase tracking-wider">Amount</th>
                        <th className="px-4 py-3 text-left text-sm font-black uppercase tracking-wider">Message</th>
                        <th className="px-4 py-3 text-left text-sm font-black uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedTips.map((tip, index) => (
                        <tr key={tip.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3">
                            {index < 3 ? (
                              <div className={`flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border font-black ${
                                index === 0 ? "bg-amber-100 text-amber-700" :
                                index === 1 ? "bg-slate-100 text-slate-600" :
                                "bg-orange-100 text-orange-700"
                              }`}>
                                {index + 1}
                              </div>
                            ) : (
                              <span className="text-muted-foreground font-bold">{index + 1}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-bold truncate max-w-[150px]">{tip.sender_username}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {tip.sender_wallet ? truncateAddress(tip.sender_wallet) : "-"}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-bold text-primary">${formatAmount(tip.amount)}</span>
                          </td>
                          <td className="px-4 py-3 max-w-[200px]">
                            <p className="text-sm text-muted-foreground truncate">
                              {tip.message || "-"}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                            {formatDate(tip.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Share this page to let others see the leaderboard
              </p>
              <div className="flex gap-3">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(tipLinkUrl);
                  }}
                  className="flex items-center gap-2 rounded-lg border-2 border-border bg-background px-4 py-2 font-bold hover:bg-muted transition-colors"
                >
                  <Copy className="h-4 w-4" />
                  Copy Tip Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
