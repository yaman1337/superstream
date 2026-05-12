"use client";

import { useEffect, useState } from "react";
import { getDashboard, DashboardData } from "@/lib/api";

interface DashboardStatsProps {
  wallet: string;
}

export function DashboardStats({ wallet }: DashboardStatsProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const response = await getDashboard(wallet);
        setData(response);
      } catch {
        setError("Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    }
    if (wallet) {
      fetchStats();
    }
  }, [wallet]);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-lg border-2 border-border bg-muted" />
        ))}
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

  const formatAmount = (amount: string) => {
    const value = parseFloat(amount);
    if (isNaN(value)) return "0.00";
    return (value / 1000000).toFixed(2);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border bg-primary shadow-[3px_3px_0px_0px_var(--border)]">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 .895 3 2-1.343 2-3 2m0 8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground">Total Tips</p>
            <p className="text-2xl font-black">{data?.total_tips ?? 0}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border bg-secondary shadow-[3px_3px_0px_0px_var(--border)]">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground">Total Amount</p>
            <p className="text-2xl font-black">{formatAmount(data?.total_amount ?? "0")} USDC</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border bg-accent shadow-[3px_3px_0px_0px_var(--border)]">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground">Tip Links</p>
            <p className="text-2xl font-black">{data?.tip_links?.length ?? 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
