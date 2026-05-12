"use client";

import { useState, useEffect, useCallback } from "react";
import { useAccount, useSignMessage } from "wagmi";
import { getStreamerByWallet, Streamer } from "@/lib/api";

const AUTH_STORAGE_KEY = "superstream_auth";
const AUTH_MESSAGE = "Sign this message to authenticate with Superstream. This will not cost you any gas.";

interface AuthState {
  user: Streamer | null;
  isAuthenticated: boolean;
}

export function useAuth() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync, isPending: isSigningMessage } = useSignMessage();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStoredAuth = async () => {
      if (!address) {
        setAuthState({ user: null, isAuthenticated: false });
        setIsLoading(false);
        return;
      }

      try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as { walletAddress: string; user: Streamer };
          if (parsed.walletAddress === address) {
            const freshUser = await getStreamerByWallet(address);
            if (freshUser) {
              setAuthState({ user: freshUser, isAuthenticated: true });
            } else {
              localStorage.removeItem(AUTH_STORAGE_KEY);
              setAuthState({ user: null, isAuthenticated: false });
            }
          } else {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            setAuthState({ user: null, isAuthenticated: false });
          }
        }
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setAuthState({ user: null, isAuthenticated: false });
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredAuth();
  }, [address]);

  const signMessage = useCallback(
    async (message: string): Promise<string> => {
      const signature = await signMessageAsync({ message });
      return signature;
    },
    [signMessageAsync]
  );

  const login = useCallback(async (): Promise<Streamer | null> => {
    if (!address || !isConnected) {
      throw new Error("Wallet not connected");
    }

    setIsLoading(true);
    try {
      const signature = await signMessageAsync({ message: AUTH_MESSAGE });
      
      const user = await getStreamerByWallet(address);
      
      if (user) {
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ walletAddress: address, user, signature })
        );
        setAuthState({ user, isAuthenticated: true });
        return user;
      }
      
      setAuthState({ user: null, isAuthenticated: false });
      return null;
    } catch (error) {
      setAuthState({ user: null, isAuthenticated: false });
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [address, isConnected, signMessageAsync]);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuthState({ user: null, isAuthenticated: false });
  }, []);

  useEffect(() => {
    if (!isConnected && authState.isAuthenticated) {
      logout();
    }
  }, [isConnected, authState.isAuthenticated, logout]);

  return {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading: isLoading || isSigningMessage,
    login,
    logout,
    signMessage,
  };
}
