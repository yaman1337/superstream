"use client";

import { useState, useCallback } from "react";
import { useAccount, useSignMessage } from "wagmi";
import { registerStreamer, getStreamerByUsername, Streamer } from "@/lib/api";

const REGISTRATION_MESSAGE = (username: string, nonce: string) =>
  `Register as streamer on Superstream\n\nUsername: ${username}\nNonce: ${nonce}`;

function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function useStreamerRegistration() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredStreamer, setRegisteredStreamer] = useState<Streamer | null>(null);

  const register = useCallback(
    async (username: string): Promise<Streamer | null> => {
      if (!address || !isConnected) {
        setError("Wallet not connected");
        return null;
      }

      if (!username || username.trim().length < 3) {
        setError("Username must be at least 3 characters");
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
        
        const signature = await signMessageAsync({ message });

        const result = await registerStreamer(address, username.trim(), signature);

        setIsSuccess(true);
        setRegisteredStreamer(result.data);
        return result.data;
      } catch (err) {
        let errorMessage = "Registration failed";
        if (err && typeof err === "object" && "response" in err) {
          const axiosErr = err as { response?: { data?: { error?: string } } };
          errorMessage = axiosErr.response?.data?.error || errorMessage;
        } else if (err instanceof Error) {
          errorMessage = err.message;
        }
        setError(errorMessage);
        setIsSuccess(false);
        return null;
      } finally {
        setIsRegistering(false);
      }
    },
    [address, isConnected, signMessageAsync]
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
  };
}
