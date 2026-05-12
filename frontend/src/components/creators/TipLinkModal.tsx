"use client";

import { useState, useEffect } from "react";
import { getTipLinkTips, TipLinkTip, TipLink } from "@/lib/api";
import { X, ExternalLink, Copy, Check, Trophy, Medal, Award } from "lucide-react";

interface TipLinkModalProps {
  tipLink: TipLink | null;
  creatorUsername: string;
  isOpen: boolean;
  onClose: () => void;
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
  });
}

function truncateAddress(address: string): string {
  if (!address || address.length <= 12) return address || "-";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function TipLinkModal({ tipLink, creatorUsername, isOpen, onClose }: TipLinkModalProps) {
  const [tips, setTips] = useState<TipLinkTip[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const tipLinkUrl = tipLink ? `${window.location.origin}/tip/${tipLink.link_uuid}` : "";

  useEffect(() => {
    if (isOpen && tipLink) {
      setLoading(true);
      getTipLinkTips(tipLink.link_uuid)
        .then(setTips)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, tipLink]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tipLinkUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !tipLink) return null;

  const sortedTips = [...tips].sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
  const topThree = sortedTips.slice(0, 3);
  const remainingTips = sortedTips.slice(3);

  const totalAmount = tips.reduce((sum, tip) => sum + parseFloat(tip.amount), 0);

  const tipTypeLabels: Record<string, string> = {
    livestream: "Live Stream",
    support: "Support",
    goal: "Goal",
  };

  const trophyIcons = [Trophy, Medal, Award];
  const trophyColors = ["text-yellow-500", "text-gray-400", "text-amber-600"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border-4 border-border bg-background shadow-[6px_6px_0px_0px_var(--border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-background border-b-4 border-border p-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {tipTypeLabels[tipLink.tip_type] || tipLink.tip_type}
            </span>
            <h2 className="text-xl font-black mt-1">{tipLink.name || "Tip Link"}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 border-b-2 border-border">
          <div className="flex gap-2">
            <a
              href={`/tip/${tipLink.link_uuid}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border-2 border-border bg-primary px-4 py-2 font-bold text-white hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="h-4 w-4" />
              Open Tip Page
            </a>
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border-2 border-border bg-background px-4 py-2 font-bold hover:bg-muted transition-colors"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        <div className="p-4 border-b-2 border-border bg-muted/30">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm font-bold text-muted-foreground">Total Tips</p>
              <p className="text-2xl font-black">{tips.length}</p>
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground">Total Amount</p>
              <p className="text-2xl font-black text-primary">${formatAmount(totalAmount.toString())}</p>
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground">Tippers</p>
              <p className="text-2xl font-black">{new Set(tips.map(t => t.sender_username)).size}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          </div>
        ) : tips.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <p className="font-bold">No tips yet</p>
            <p className="text-sm">Share the link to start receiving tips</p>
          </div>
        ) : (
          <div className="p-4">
            {topThree.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-black mb-3 flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Top Tippers
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {topThree.map((tip, index) => {
                    const Icon = trophyIcons[index];
                    return (
                      <div
                        key={tip.id}
                        className={`rounded-xl border-2 border-border p-4 ${index === 0 ? "bg-yellow-50" : index === 1 ? "bg-gray-50" : "bg-amber-50"}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className={`h-5 w-5 ${trophyColors[index]}`} />
                          <span className="font-bold truncate">{tip.sender_username}</span>
                        </div>
                        <p className="text-xl font-black text-primary">${formatAmount(tip.amount)}</p>
                        <p className="text-xs text-muted-foreground">
                          {tip.sender_wallet ? truncateAddress(tip.sender_wallet) : "No wallet"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {remainingTips.length > 0 && (
              <div>
                <h3 className="text-lg font-black mb-3">All Tippers</h3>
                <div className="overflow-x-auto rounded-lg border-2 border-border">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-border bg-muted/50">
                        <th className="px-3 py-2 text-left text-sm font-bold text-muted-foreground">#</th>
                        <th className="px-3 py-2 text-left text-sm font-bold text-muted-foreground">Tipper</th>
                        <th className="px-3 py-2 text-left text-sm font-bold text-muted-foreground">Amount</th>
                        <th className="px-3 py-2 text-left text-sm font-bold text-muted-foreground">Message</th>
                        <th className="px-3 py-2 text-left text-sm font-bold text-muted-foreground">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {remainingTips.map((tip, index) => (
                        <tr key={tip.id} className="border-b border-border last:border-0">
                          <td className="px-3 py-2 text-sm text-muted-foreground">{index + 4}</td>
                          <td className="px-3 py-2">
                            <p className="text-sm font-bold truncate max-w-[120px]">{tip.sender_username}</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {tip.sender_wallet ? truncateAddress(tip.sender_wallet) : "-"}
                            </p>
                          </td>
                          <td className="px-3 py-2 text-sm font-bold text-primary">
                            ${formatAmount(tip.amount)}
                          </td>
                          <td className="px-3 py-2 text-sm text-muted-foreground max-w-[150px] truncate">
                            {tip.message || "-"}
                          </td>
                          <td className="px-3 py-2 text-sm text-muted-foreground">
                            {formatDate(tip.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
