"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import { TipForm } from "@/components/tip/TipForm";
import { getPublicTipLink, PublicTipLink } from "@/lib/api";

interface TipPageProps {
  params: Promise<{ uuid: string }>;
}

export default function TipPage({ params }: TipPageProps) {
  const { uuid } = use(params);
  const [tipLink, setTipLink] = useState<PublicTipLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTipLink() {
      try {
        const link = await getPublicTipLink(uuid);
        setTipLink(link);
        if (!link) {
          setError("Tip link not found or inactive");
        }
      } catch {
        setError("Failed to load tip link");
      } finally {
        setLoading(false);
      }
    }
    fetchTipLink();
  }, [uuid]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-border border-t-transparent animate-spin" />
          <p className="text-zinc-600 text-sm font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !tipLink) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-white border-4 border-border shadow-[6px_6px_0px_0px_var(--border)] p-8">
          <div className="w-16 h-16 mx-auto mb-6 border-4 border-border bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-zinc-900 mb-2">Tip Link Not Found</h1>
          <p className="text-zinc-600 font-medium">
            {error || "This tip link doesn't exist or has been deactivated."}
          </p>
        </div>
      </div>
    );
  }

  if (!tipLink.is_active) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-white border-4 border-border shadow-[6px_6px_0px_0px_var(--border)] p-8">
          <div className="w-16 h-16 mx-auto mb-6 border-4 border-border bg-amber-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m0 0v2m0-2h2m-2 0H10m9-9a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-zinc-900 mb-2">Tip Link Inactive</h1>
          <p className="text-zinc-600 font-medium">
            This tip link has been deactivated by the streamer.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border-4 border-border shadow-[4px_4px_0px_0px_var(--border)] text-sm font-bold mb-4">
            <Image src="/icon.png" alt="Superstream" width={20} height={20} className="w-5 h-5" />
            Powered by Superstream
          </div>
          <h1 className="text-4xl font-black text-zinc-900">Send a Tip</h1>
        </div>

        {(tipLink as PublicTipLink & { goal_amount?: number; current_amount?: number }).goal_amount && (
          <div className="mb-6 bg-white border-4 border-border shadow-[6px_6px_0px_0px_var(--border)] p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-zinc-900">Goal Progress</span>
              <span className="font-bold text-zinc-900">
                ${((tipLink as PublicTipLink & { goal_amount?: number; current_amount?: number }).current_amount ?? 0).toFixed(2)} / ${((tipLink as PublicTipLink & { goal_amount?: number; current_amount?: number }).goal_amount ?? 0).toFixed(2)}
              </span>
            </div>
            <div className="h-4 bg-zinc-200 border-2 border-border overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-500"
                style={{
                  width: `${Math.min(100, (((tipLink as PublicTipLink & { goal_amount?: number; current_amount?: number }).current_amount ?? 0) / ((tipLink as PublicTipLink & { goal_amount?: number; current_amount?: number }).goal_amount ?? 1)) * 100)}%`
                }}
              />
            </div>
          </div>
        )}

        <div className="bg-white border-4 border-border shadow-[6px_6px_0px_0px_var(--border)] p-6">
          <TipForm
            streamerUsername={tipLink.streamer_username}
            streamerWallet={tipLink.streamer_wallet}
            tipLinkName={tipLink.name ?? ""}
            tipType={tipLink.tip_type}
            tipLinkUuid={uuid}
          />
        </div>

        <p className="text-center text-sm text-zinc-600 mt-6 font-medium">
          Tips are sent on Solana. Transaction fees may apply.
        </p>
      </div>
    </div>
  );
}
