"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWalletContext } from "@/providers/WalletProvider";
import { getTipLinkDetail, getTipLinkTips, deleteTipLink, toggleTipLinkActive, TipLinkDetail, TipLinkTip } from "@/lib/api";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TipDetailPage() {
  const { status } = useWalletContext();
  const router = useRouter();
  const params = useParams();
  const uuid = params.id as string;

  const [tipLink, setTipLink] = useState<TipLinkDetail | null>(null);
  const [tips, setTips] = useState<TipLinkTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (status === "disconnected") {
      router.push("/");
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchData() {
      if (!uuid) return;
      try {
        setLoading(true);
        const [tipLinkData, tipsData] = await Promise.all([
          getTipLinkDetail(uuid),
          getTipLinkTips(uuid),
        ]);
        setTipLink(tipLinkData);
        setTips(tipsData);
      } catch (err) {
        setError("Failed to load tip link details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [uuid]);

  const handleToggleActive = async () => {
    if (!tipLink) return;
    try {
      setToggling(true);
      const { is_active } = await toggleTipLinkActive(String(tipLink.id));
      setTipLink({ ...tipLink, is_active });
    } catch (err) {
      console.error(err);
      setError("Failed to toggle tip link status");
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!tipLink) return;
    if (!confirm("Are you sure you want to delete this tip link? This action cannot be undone.")) {
      return;
    }
    try {
      setDeleting(true);
      await deleteTipLink(String(tipLink.id));
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Failed to delete tip link");
    } finally {
      setDeleting(false);
    }
  };

  if (status === "connecting" || status === "disconnected") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen">
        <header className="sticky top-0 z-50 w-full border-b-4 border-border bg-background">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Link href="/dashboard" className="flex items-center">
              <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" />
              <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" />
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="mb-6 h-8 w-48 rounded bg-muted" />
            <div className="h-64 rounded-lg border-2 border-border bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !tipLink) {
    return (
      <main className="min-h-screen">
        <header className="sticky top-0 z-50 w-full border-b-4 border-border bg-background">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Link href="/dashboard" className="flex items-center">
              <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" />
              <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" />
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <div className="rounded-lg border-2 border-red-500 bg-red-50 p-6 text-red-600">
            <p className="font-bold">Error loading tip link</p>
            <p className="text-sm">{error || "Tip link not found"}</p>
          </div>
        </div>
      </main>
    );
  }

  const overlayUrl = `${window.location.origin}/overlay?tipLinkId=${uuid}`;

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b-4 border-border bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center">
            <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" />
            <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" />
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-black">{tipLink.name || "Untitled Tip Link"}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-primary/20 px-3 py-1 text-sm font-bold text-primary">
              {tipLink.tip_type}
            </span>
            {tipLink.is_active ? (
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">
                Active
              </span>
            ) : (
              <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-600">
                Inactive
              </span>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant={tipLink.is_active ? "secondary" : "default"}
              onClick={handleToggleActive}
              disabled={toggling}
            >
              {toggling ? "..." : tipLink.is_active ? "Deactivate" : "Activate"}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Tip Link"}
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
              <h2 className="mb-4 text-xl font-black">Tip Link Details</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Link URL</p>
                  <p className="font-bold">{`${window.location.origin}/tip/${uuid}`}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Streamer</p>
                  <p className="font-bold">@{tipLink.streamer_username}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="font-bold">{formatDate(tipLink.created_at)}</p>
                </div>
              </div>
            </div>

            {tipLink.tip_type === "livestream" && (
              <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
                <h2 className="mb-4 text-xl font-black">Stream Overlay</h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  Add this URL as a Browser Source in OBS to show live tips on your stream.
                  Make sure the background is transparent.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={overlayUrl}
                    className="flex-1 rounded-lg border-2 border-border bg-muted px-4 py-2 text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(overlayUrl)}
                  >
                    Copy URL
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => window.open(overlayUrl, "_blank")}
                  >
                    Open Overlay
                  </Button>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  💡 In OBS: Sources → + → Browser → Paste URL → Width: 400, Height: 600
                </p>
              </div>
            )}
          </div>

          <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">Statistics</h2>
              <p className="text-sm text-muted-foreground">
                {tipLink.total_tips} tips • ${Number(tipLink.total_amount) / 1_000_000}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
          <h2 className="mb-4 text-xl font-black">Recent Tips</h2>
          {tips.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p className="font-bold">No tips yet</p>
              <p className="text-sm">Share your tip link to start receiving tips</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tips.map((tip) => (
                <div
                  key={tip.id}
                  className="rounded-lg border-2 border-border bg-muted p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-bold">{tip.sender_username}</p>
                      {tip.message && (
                        <p className="mt-1 text-sm text-muted-foreground">{tip.message}</p>
                      )}
                      <p className="mt-2 text-xs text-muted-foreground">
                        {formatDateTime(tip.created_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-primary">
                        ${Number(tip.amount) / 1_000_000}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
