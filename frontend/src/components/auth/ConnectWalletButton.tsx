"use client";

import { useWalletContext } from "@/providers/WalletProvider";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

function truncateAddress(address: string): string {
  if (address.length <= 8) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function ConnectWalletButton() {
  const { status, publicKey, disconnect } = useWalletContext();
  const { setVisible } = useWalletModal();

  const handleClick = () => {
    if (status === "connected") {
      disconnect();
    } else {
      setVisible(true);
    }
  };

  const isConnected = status === "connected";
  const displayText = isConnected && publicKey
    ? truncateAddress(publicKey.toBase58())
    : "Connect Wallet";

  return (
    <Button
      variant={isConnected ? "outline" : "default"}
      onClick={handleClick}
      disabled={status === "connecting"}
      className="gap-2"
    >
      <Wallet className="h-4 w-4" />
      {status === "connecting" ? "Connecting..." : displayText}
    </Button>
  );
}
