"use client";

import { useState, useCallback, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Connection, PublicKey } from "@solana/web3.js";
import { Button } from "@/components/ui/button";
import { ENDPOINT, COMMITMENT, USDC_MINT } from "@/lib/solana-config";
import {
  generateTipUuid,
  getSenderTokenAccount,
  getUsdcBalance,
  getATA,
  createATAIdempotentInstruction,
  createSendTipInstruction,
  getExplorerUrl,
} from "@/lib/tip-program";
import { env } from "@/lib/env";

interface TipFormProps {
  streamerUsername: string;
  streamerWallet: string;
  tipLinkName: string;
  tipType: string;
  tipLinkUuid?: string;
}

export function TipForm({ streamerUsername, streamerWallet, tipLinkName, tipType, tipLinkUuid }: TipFormProps) {
  const { publicKey, signTransaction } = useWallet();
  const { setVisible } = useWalletModal();
  
  const [senderUsername, setSenderUsername] = useState("");
  const [amount, setAmount] = useState("1");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ signature: string } | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<number | null>(null);

  const fetchBalance = useCallback(async () => {
    if (!publicKey) return;
    const connection = new Connection(ENDPOINT, { commitment: COMMITMENT });
    const balance = await getUsdcBalance(connection, publicKey);
    setUsdcBalance(balance);
  }, [publicKey]);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  const handleConnectWallet = () => {
    setVisible(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!publicKey || !signTransaction) {
      setVisible(true);
      return;
    }

    const trimmedUsername = senderUsername.trim();
    const parsedAmount = parseFloat(amount);

    if (!trimmedUsername) {
      setError("Please enter your username");
      return;
    }

    if (trimmedUsername.length > 50) {
      setError("Username must be 50 characters or less");
      return;
    }

    if (!parsedAmount || parsedAmount < 0.01) {
      setError("Amount must be at least 0.01 USDC");
      return;
    }

    if (message.length > 280) {
      setError("Message must be 280 characters or less");
      return;
    }

    if (streamerWallet === publicKey.toBase58()) {
      setError("You cannot tip yourself");
      return;
    }

    setIsSending(true);
    setError(null);
    setSuccess(null);

    try {
      const connection = new Connection(ENDPOINT, { commitment: COMMITMENT });
      
      const senderTokenAccount = await getSenderTokenAccount(connection, publicKey);
      if (!senderTokenAccount) {
        throw new Error("No USDC token account found. Please get some USDC first.");
      }

      const balance = await getUsdcBalance(connection, publicKey);
      if (balance < parsedAmount) {
        throw new Error(`Insufficient USDC balance. Have ${balance.toFixed(2)}, need ${parsedAmount.toFixed(2)}`);
      }

      const streamerAuthority = new PublicKey(streamerWallet);
      const tipUuid = generateTipUuid();
      const recipientATA = getATA(USDC_MINT, streamerAuthority);

      const { Transaction } = await import("@solana/web3.js");
      const tx = new Transaction();

      const createATAIx = createATAIdempotentInstruction(publicKey, recipientATA, streamerAuthority, USDC_MINT);
      tx.add(createATAIx);

      const sendTipIx = createSendTipInstruction({
        streamerUsername,
        streamerAuthority,
        senderUsername: trimmedUsername,
        sender: publicKey,
        senderTokenAccount,
        amount: parsedAmount,
        message: message.trim() || undefined,
        tipUuid,
        tipLinkId: tipLinkUuid,
      });
      tx.add(sendTipIx);

      tx.feePayer = publicKey;
      const { blockhash } = await connection.getLatestBlockhash();
      tx.recentBlockhash = blockhash;

      const signedTx = await signTransaction(tx);
      const signature = await connection.sendRawTransaction(signedTx.serialize());
      
      const confirmation = await connection.confirmTransaction(signature, COMMITMENT);
      if (confirmation.value.err) {
        throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
      }

      setSuccess({ signature });
      setSenderUsername("");
      setAmount("1");
      setMessage("");
      fetchBalance();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to send tip";
      if (errorMessage.includes("AccountNotInitialized") || errorMessage.includes("0xbc4")) {
        setError("Streamer is not registered on-chain");
      } else if (errorMessage.includes("CannotTipYourself") || errorMessage.includes("0x6b")) {
        setError("You cannot tip yourself");
      } else if (errorMessage.includes("InsufficientFundsForRent") || errorMessage.includes("insufficient funds")) {
        setError("Insufficient SOL for transaction fees");
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleSendAnother = () => {
    setSuccess(null);
    setError(null);
  };

  if (success) {
    const cluster = env.solanaNetwork === "mainnet-beta" ? "mainnet" : env.solanaNetwork;
    return (
      <div className="text-center space-y-6">
        <div className="w-16 h-16 mx-auto border-4 border-border bg-emerald-400 flex items-center justify-center shadow-[4px_4px_0px_0px_var(--border)]">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h3 className="text-2xl font-black text-zinc-900 mb-2">Tip Sent!</h3>
          <p className="text-zinc-600 font-medium">
            You sent {amount} USDC to {streamerUsername}
          </p>
        </div>
        <a
          href={getExplorerUrl(success.signature, cluster)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-zinc-900 font-bold hover:underline underline-offset-2"
        >
          View on Explorer →
        </a>
        <Button onClick={handleSendAnother} variant="outline" className="w-full">
          Send Another Tip
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="bg-zinc-100 border-4 border-border p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 border-4 border-border bg-gradient-to-br from-violet-400 to-fuchsia-400 flex items-center justify-center text-white font-black">
            {streamerUsername.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-zinc-900">{streamerUsername}</p>
            <p className="text-xs text-zinc-600 font-medium">{tipLinkName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 text-xs font-bold border-2 border-border bg-white">
            {tipType}
          </span>
        </div>
      </div>

      {!publicKey ? (
        <div className="space-y-4">
          <div className="text-center py-4">
            <p className="text-zinc-600 font-medium mb-4">Connect your wallet to send a tip</p>
            <Button onClick={handleConnectWallet} type="button" className="w-full">
              Connect Wallet
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-bold text-zinc-900 mb-1.5">Your Username</label>
            <input
              type="text"
              value={senderUsername}
              onChange={(e) => setSenderUsername(e.target.value)}
              placeholder="Enter your username"
              maxLength={50}
              className="w-full px-4 py-3 border-4 border-border bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[4px_4px_0px_0px_var(--border)] transition-all font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-zinc-900 mb-1.5">Amount (USDC)</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                className="w-full px-4 py-3 border-4 border-border bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[4px_4px_0px_0px_var(--border)] transition-all font-medium pr-16"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-900 text-sm font-bold">USDC</span>
            </div>
            {usdcBalance !== null && (
              <p className="text-xs text-zinc-600 mt-1 font-medium">Balance: {usdcBalance.toFixed(2)} USDC</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-zinc-900 mb-1.5">Message (optional)</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Add a message with your tip..."
              maxLength={280}
              rows={3}
              className="w-full px-4 py-3 border-4 border-border bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[4px_4px_0px_0px_var(--border)] transition-all resize-none font-medium"
            />
            <p className="text-xs text-zinc-600 mt-1 text-right font-medium">{message.length}/280</p>
          </div>

          {error && (
            <div className="px-4 py-3 border-4 border-red-400 bg-red-100 text-red-700 font-bold">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSending}
            className="w-full h-12 font-bold"
          >
            {isSending ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Sending...
              </span>
            ) : (
              `Send ${amount} USDC`
            )}
          </Button>
        </>
      )}
    </form>
  );
}
