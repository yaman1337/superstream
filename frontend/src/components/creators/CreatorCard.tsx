"use client";

import Link from "next/link";
import { Creator } from "@/lib/api";

interface CreatorCardProps {
  creator: Creator;
}

export function CreatorCard({ creator }: CreatorCardProps) {
  const formatAmount = (amount: string) => {
    const value = parseFloat(amount) || 0;
    return (value / 1000000).toFixed(2);
  };

  return (
    <Link href={`/creators/${creator.username}`}>
      <div className="rounded-xl border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_var(--border)]">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border-2 border-border bg-primary text-xl font-black uppercase shadow-[3px_3px_0px_0px_var(--border)]">
            {creator.username.charAt(0)}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-black">{creator.username}</h3>
            <p className="text-sm text-muted-foreground">
              {creator.total_tips} tips received
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-black text-primary">
              ${formatAmount(creator.total_amount)}
            </p>
            <p className="text-xs font-bold text-muted-foreground">USDC</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
