"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTipLinks, createTipLink, deleteTipLink, toggleTipLinkActive, TipLink } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface TipLinksSectionProps {
  wallet: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TipLinksSection({ wallet }: TipLinksSectionProps) {
  const router = useRouter();
  const [tipLinks, setTipLinks] = useState<TipLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<"livestream" | "support">("livestream");
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  useEffect(() => {
    async function fetchTipLinks() {
      try {
        setLoading(true);
        const data = await getTipLinks(wallet);
        setTipLinks(data);
      } catch {
        setError("Failed to load tip links");
      } finally {
        setLoading(false);
      }
    }
    if (wallet) {
      fetchTipLinks();
    }
  }, [wallet]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      setCreating(true);
      const newLink = await createTipLink(wallet, newName.trim(), newType);
      setTipLinks([...tipLinks, newLink]);
      setNewName("");
      setNewType("livestream");
    } catch {
      setError("Failed to create tip link");
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = async (uuid: string) => {
    const url = `${window.location.origin}/tip/${uuid}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(uuid);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
        <div className="h-8 w-48 animate-pulse rounded bg-muted mb-4" />
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-border bg-background p-6 shadow-[4px_4px_0px_0px_var(--border)]">
      <h2 className="mb-4 text-xl font-black">Tip Links</h2>

      {error && (
        <div className="mb-4 rounded-lg border-2 border-red-500 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-6 rounded-lg border-2 border-border bg-muted p-4">
        <h3 className="mb-3 font-bold">Create New Tip Link</h3>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Link name (e.g., My Stream)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 rounded-lg border-2 border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as "livestream" | "support")}
            className="rounded-lg border-2 border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="livestream">Livestream</option>
            <option value="support">Support</option>
          </select>
          <Button onClick={handleCreate} disabled={!newName.trim() || creating}>
            {creating ? "Creating..." : "Create"}
          </Button>
        </div>
      </div>

      {tipLinks.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <svg className="mx-auto mb-3 h-12 w-12 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <p className="font-bold">No tip links yet</p>
          <p className="text-sm">Create a tip link to start receiving tips</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tipLinks.map((link) => (
            <div
              key={link.id}
              className="flex flex-col gap-3 rounded-lg border-2 border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{link.name}</span>
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-bold text-primary">
                    {link.tip_type}
                  </span>
                  {!link.is_active && (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {typeof window !== "undefined" ? `${window.location.origin}/tip/${link.link_uuid}` : `/tip/${link.link_uuid}`}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Created {formatDate(link.created_at)}</p>
              </div>
               <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(link.link_uuid)}
                >
                  {copiedId === link.link_uuid ? "Copied!" : "Copy"}
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => router.push(`/dashboard/tip/${link.link_uuid}`)}
                >
                  View Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
