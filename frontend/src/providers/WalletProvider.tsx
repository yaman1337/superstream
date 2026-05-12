"use client";

import { createContext, useContext, useMemo, ReactNode } from "react";
import { ConnectionProvider, WalletProvider as SolanaWalletProvider } from "@solana/wallet-adapter-react";
import { PhantomWalletAdapter, SolflareWalletAdapter } from "@solana/wallet-adapter-wallets";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { ENDPOINT, COMMITMENT } from "@/lib/solana-config";

import "@solana/wallet-adapter-react-ui/styles.css";

type WalletStatus = "connected" | "connecting" | "disconnected";

interface WalletContextType {
  status: WalletStatus;
  publicKey: PublicKey | null;
  signMessage: (message: Uint8Array) => Promise<Uint8Array | undefined>;
  connect: () => void;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

function WalletContextProvider({ children }: { children: ReactNode }) {
  const { publicKey, signMessage, wallet, connect, connecting, connected, disconnect } = useWallet();

  const status: WalletStatus = connecting ? "connecting" : connected ? "connected" : "disconnected";

  const value = useMemo(
    () => ({
      status,
      publicKey,
      signMessage: async (message: Uint8Array) => {
        if (!signMessage) return undefined;
        return signMessage(message);
      },
      connect: () => {
        if (wallet) {
          connect().catch(console.error);
        }
      },
      disconnect: () => {
        disconnect().catch(console.error);
      },
    }),
    [status, publicKey, signMessage, wallet, connect, disconnect]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter()], []);

  return (
    <ConnectionProvider endpoint={ENDPOINT} config={{ commitment: COMMITMENT }}>
      <SolanaWalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <WalletContextProvider>{children}</WalletContextProvider>
        </WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
}

export function useWalletContext() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWalletContext must be used within a WalletProvider");
  }
  return context;
}
