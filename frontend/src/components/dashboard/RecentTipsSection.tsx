"use client";

import { useEffect, useState, useMemo } from "react";
import { getTips, Tip } from "@/lib/api";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface RecentTipsSectionProps {
  wallet: string;
}

const ITEMS_PER_PAGE = 5;

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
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

function formatAmount(amount: string): string {
  const value = parseFloat(amount);
  if (isNaN(value)) return "0.00";
  return (value / 1000000).toFixed(2);
}

export function RecentTipsSection({ wallet }: RecentTipsSectionProps) {
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchTips() {
      try {
        setLoading(true);
        const data = await getTips(wallet);
        setTips(data);
        setCurrentPage(1);
      } catch {
        setError("Failed to load recent tips");
      } finally {
        setLoading(false);
      }
    }
    if (wallet) {
      fetchTips();
    }
  }, [wallet]);

  const sortedTips = useMemo(() => {
    return [...tips].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [tips]);

  const totalPages = Math.ceil(sortedTips.length / ITEMS_PER_PAGE);
  const paginatedTips = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedTips.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedTips, currentPage]);

  if (loading) {
    return (
      <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
        <div className="h-8 w-48 animate-pulse rounded bg-muted mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border-2 border-red-500 bg-red-50 p-4 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
      <h2 className="mb-4 text-xl font-black">Recent Tips</h2>

      {tips.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <svg className="mx-auto mb-3 h-12 w-12 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-bold">No tips yet</p>
          <p className="text-sm">Tips you receive will appear here</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-border">
                <th className="pb-3 text-left text-sm font-bold text-muted-foreground">Sender</th>
                <th className="pb-3 text-left text-sm font-bold text-muted-foreground">Amount</th>
                <th className="pb-3 text-left text-sm font-bold text-muted-foreground">Message</th>
                <th className="pb-3 text-left text-sm font-bold text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTips.map((tip) => (
                <tr key={tip.id} className="border-b border-border last:border-0">
                  <td className="py-3 text-sm font-mono">{tip.sender_username ? truncateAddress(tip.sender_username) : tip.sender_wallet}</td>
                  <td className="py-3 text-sm font-bold text-primary">${formatAmount(tip.amount)} USDC</td>
                  <td className="py-3 text-sm text-muted-foreground max-w-xs truncate">
                    {tip.message || "-"}
                  </td>
                  <td className="py-3 text-sm text-muted-foreground">{formatDate(tip.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t-2 border-border pt-4 mt-4">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-md border-2 border-border px-3 py-1.5 text-sm font-bold hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-md border-2 border-border px-3 py-1.5 text-sm font-bold hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
