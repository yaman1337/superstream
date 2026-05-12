"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWalletContext } from "@/providers/WalletProvider";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { TipLinksSection } from "@/components/dashboard/TipLinksSection";
import { RecentTipsSection } from "@/components/dashboard/RecentTipsSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

export default function DashboardPage() {
  const { status, publicKey, disconnect } = useWalletContext();
  const router = useRouter();

  useEffect(() => {
    if (status === "disconnected") {
      router.push("/");
    }
  }, [status, router]);

  if (status === "connecting" || status === "disconnected") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const walletAddress = publicKey?.toBase58() || "";

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b-4 border-border bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center">
            <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" />
            <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" />
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/creators">
              <Button variant="outline" size="sm">
                Creators
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm">
                Home
              </Button>
            </Link>
            <Button variant="destructive" size="sm" onClick={disconnect}>
              Disconnect
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black">Streamer Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your tip links and view your earnings
          </p>
        </div>

        <div className="space-y-6">
          <DashboardStats wallet={walletAddress} />
          <div className="grid gap-6 lg:grid-cols-2">
            <TipLinksSection wallet={walletAddress} />
            <RecentTipsSection wallet={walletAddress} />
          </div>
        </div>
      </div>
    </main>
  );
}
