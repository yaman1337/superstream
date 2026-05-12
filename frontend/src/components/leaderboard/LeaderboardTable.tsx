"use client";

import { LeaderboardEntry } from "@/lib/api";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border bg-amber-400 font-black text-foreground shadow-[2px_2px_0px_0px_var(--border)]">
        1
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border bg-slate-300 font-black text-foreground shadow-[2px_2px_0px_0px_var(--border)]">
        2
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border bg-amber-600 font-black text-white shadow-[2px 2px 0px 0px_var(--border)]">
        3
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border bg-muted font-bold text-muted-foreground">
      {rank}
    </div>
  );
}

function formatUSDC(amount: string): string {
  const value = parseFloat(amount) / 1_000_000;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function LeaderboardTable({ entries }: LeaderboardTableProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border-4 border-border bg-card p-12 text-center shadow-[6px_6px 0px 0px_var(--border)]">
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
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0116 0z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold">No tips yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Be the first to tip this streamer!
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border-4 border-border bg-card shadow-[6px 6px 0px 0px_var(--border)]">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-4 border-border bg-muted">
              <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                Rank
              </th>
              <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                Username
              </th>
              <th className="px-6 py-4 text-right text-sm font-black uppercase tracking-wider">
                Total Tipped (USDC)
              </th>
              <th className="px-6 py-4 text-right text-sm font-black uppercase tracking-wider">
                Tips Count
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-border">
            {entries.map((entry, index) => {
              const rank = index + 1;
              const isTopThree = rank <= 3;
              return (
                <tr
                  key={entry.sender_username}
                  className={`transition-colors hover:bg-muted/50 ${
                    rank === 1
                      ? "bg-amber-50"
                      : rank === 2
                      ? "bg-slate-50"
                      : rank === 3
                      ? "bg-amber-50/50"
                      : ""
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-6 py-4">
                    <RankBadge rank={rank} />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {isTopThree && (
                        <div
                          className={`h-2 w-2 rounded-full ${
                            rank === 1
                              ? "bg-amber-400"
                              : rank === 2
                              ? "bg-slate-400"
                              : "bg-amber-600"
                          }`}
                        />
                      )}
                      <span className="font-bold">{entry.sender_username}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span
                      className={`font-bold ${
                        rank === 1
                          ? "text-lg text-amber-600"
                          : rank === 2
                          ? "text-lg text-slate-600"
                          : rank === 3
                          ? "text-lg text-amber-700"
                          : ""
                      }`}
                    >
                      ${formatUSDC(entry.total_amount)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center rounded-md border-2 border-border bg-background px-2.5 py-0.5 text-sm font-bold">
                      {entry.tip_count}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}