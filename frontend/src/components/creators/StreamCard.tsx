"use client";

import Link from "next/link";
import { Stream } from "@/lib/api";
import { GoalProgress } from "./GoalProgress";

interface StreamCardProps {
  stream: Stream;
  streamerUsername: string;
}

export function StreamCard({ stream, streamerUsername }: StreamCardProps) {
  return (
    <Link href={`/stream/${stream.uuid}`}>
      <div className="rounded-xl border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_var(--border)]">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-black">{stream.name || "Untitled Stream"}</h3>
            <p className="text-sm text-muted-foreground">by {streamerUsername}</p>
          </div>
          <div className="flex items-center gap-2">
            {stream.is_live && (
              <span className="rounded-lg border-2 border-border bg-red-500 px-2 py-1 text-xs font-bold text-white shadow-[2px_2px_0px_0px_var(--border)]">
                LIVE
              </span>
            )}
            <span className="rounded-lg border-2 border-border bg-secondary px-2 py-1 text-xs font-bold shadow-[2px_2px_0px_0px_var(--border)]">
              {stream.tip_type}
            </span>
          </div>
        </div>

        {stream.goal_amount && (
          <GoalProgress
            current={stream.current_amount}
            goal={stream.goal_amount}
            showAmount
          />
        )}
      </div>
    </Link>
  );
}
