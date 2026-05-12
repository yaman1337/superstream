"use client";

import { useState, useCallback } from "react";
import { useWalletContext } from "@/providers/WalletProvider";
import { registerStreamer, getStreamerByUsername, Streamer } from "@/lib/api";

const REGISTRATION_MESSAGE = (username: string, nonce: string) =>
  `Register as streamer on Superstream\n\nUsername: ${username}\nNonce: ${nonce}`;

function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

export function useSolanaStreamerRegistration() {
  const { status, publicKey, signMessage } = useWalletContext();
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredStreamer, setRegisteredStreamer] = useState<Streamer | null>(null);

  const register = useCallback(
    async (username: string): Promise<Streamer | null> => {
      if (status !== "connected" || !publicKey) {
        setError("Wallet not connected");
        return null;
      }

      if (!username || username.trim().length < 3) {
        setError("Username must be at least 3 characters");
        return null;
      }

      if (username.trim().length > 50) {
        setError("Username must be 50 characters or less");
        return null;
      }

      setIsRegistering(true);
      setError(null);
      setIsSuccess(false);

      try {
        const existingStreamer = await getStreamerByUsername(username.trim());
        if (existingStreamer) {
          setError("Username is already taken");
          setIsRegistering(false);
          return null;
        }

        const nonce = generateNonce();
        const message = REGISTRATION_MESSAGE(username.trim(), nonce);
        const messageBytes = new TextEncoder().encode(message);

        const signatureBytes = await signMessage(messageBytes);
        if (!signatureBytes) {
          setError("Failed to sign message");
          setIsRegistering(false);
          return null;
        }

        const signature = uint8ArrayToBase64(signatureBytes);
        const walletAddress = publicKey.toBase58();

        const result = await registerStreamer(walletAddress, username.trim(), signature);

        setIsSuccess(true);
        setRegisteredStreamer(result.data);
        return result.data;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Registration failed";
        setError(errorMessage);
        setIsSuccess(false);
        return null;
      } finally {
        setIsRegistering(false);
      }
    },
    [status, publicKey, signMessage]
  );

  const reset = useCallback(() => {
    setError(null);
    setIsSuccess(false);
    setRegisteredStreamer(null);
  }, []);

  return {
    register,
    isRegistering,
    error,
    isSuccess,
    registeredStreamer,
    reset,
    isConnected: status === "connected",
  };
}
