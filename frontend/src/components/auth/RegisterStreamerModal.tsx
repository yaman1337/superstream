"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useWalletContext } from "@/providers/WalletProvider";
import { useSolanaStreamerRegistration } from "@/hooks/useSolanaStreamerRegistration";
import { Loader2, CheckCircle2, XCircle, Wallet } from "lucide-react";

interface RegisterStreamerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

export function RegisterStreamerModal({
  open,
  onOpenChange,
}: RegisterStreamerModalProps) {
  const { publicKey } = useWalletContext();
  const {
    register,
    isRegistering,
    error,
    isSuccess,
    registeredStreamer,
    reset,
    isConnected,
  } = useSolanaStreamerRegistration();

  const [username, setUsername] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setUsername("");
      reset();
      setLocalError(null);
    }
    onOpenChange(newOpen);
  };

  const handleSubmit = async () => {
    setLocalError(null);

    if (!username.trim()) {
      setLocalError("Username is required");
      return;
    }

    if (username.trim().length < 3) {
      setLocalError("Username must be at least 3 characters");
      return;
    }

    if (username.trim().length > 50) {
      setLocalError("Username must be 50 characters or less");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
      setLocalError("Username can only contain letters, numbers, and underscores");
      return;
    }

    await register(username.trim());
  };

  const displayError = error || localError;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="border-4 border-border bg-white shadow-[6px_6px_0px_0px_var(--border)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-black">
            Register as Streamer
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Create your streamer profile to start receiving tips
          </DialogDescription>
        </DialogHeader>

        {isSuccess && registeredStreamer ? (
          <div className="py-6">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-border bg-green-100 shadow-[4px_4px_0px_0px_var(--border)]">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-black">Registration Successful!</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Welcome, <span className="font-bold">@{registeredStreamer.username}</span>
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-border bg-secondary px-4 py-2 shadow-[3px_3px_0px_0px_var(--border)]">
                <span className="text-xs font-bold">Status:</span>
                <span className="text-xs font-bold text-amber-600">
                  onchain_registered: false
                </span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Complete on-chain registration to enable instant settlements
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 rounded-lg border-2 border-border bg-muted/50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-border bg-secondary shadow-[2px_2px_0px_0px_var(--border)]">
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-muted-foreground">
                    Connected Wallet
                  </p>
                  <p className="text-sm font-bold">
                    {isConnected && publicKey
                      ? truncateAddress(publicKey.toBase58())
                      : "Not connected"}
                  </p>
                </div>
                <div
                  className={`h-3 w-3 rounded-full border-2 border-border ${
                    isConnected ? "bg-green-500" : "bg-red-400"
                  }`}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="username"
                  className="text-sm font-bold"
                >
                  Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    @
                  </span>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="your_username"
                    maxLength={50}
                    disabled={!isConnected || isRegistering}
                    className="w-full rounded-lg border-2 border-border bg-white px-8 py-3 text-sm font-medium shadow-[3px_3px_0px_0px_var(--border)] outline-none transition-all focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[2px_2px_0px_0px_var(--border)] disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {username.length}/50 characters
                </p>
              </div>

              {displayError && (
                <div className="flex items-start gap-2 rounded-lg border-2 border-red-300 bg-red-50 p-3">
                  <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                  <p className="text-sm font-medium text-red-600">
                    {displayError}
                  </p>
                </div>
              )}
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-row">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isRegistering}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!isConnected || isRegistering}
                className="gap-2"
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : (
                  "Register"
                )}
              </Button>
            </DialogFooter>
          </>
        )}

        {isSuccess && (
          <DialogFooter>
            <Button
              onClick={() => onOpenChange(false)}
              className="w-full"
            >
              Done
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
