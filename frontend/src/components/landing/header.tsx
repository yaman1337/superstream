"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ConnectWalletButton, RegisterStreamerModal } from "@/components/auth";
import { useWalletContext } from "@/providers/WalletProvider";
import { ChevronDown, User, LogOut, Wallet, LayoutDashboard } from "lucide-react";

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

export function Header() {
  const { status, publicKey, disconnect } = useWalletContext();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isConnected = status === "connected";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDisconnect = () => {
    disconnect();
    setShowDropdown(false);
  };

  const handleRegister = () => {
    setShowDropdown(false);
    setShowRegisterModal(true);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b-4 border-border bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center">
            <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" priority />
            <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" priority />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/creators"
              className="text-sm font-bold hover:text-primary transition-colors"
            >
              Creators
            </Link>
            <Link
              href="#features"
              className="text-sm font-bold hover:text-primary transition-colors"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm font-bold hover:text-primary transition-colors"
            >
              How it Works
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {!isConnected ? (
              <ConnectWalletButton />
            ) : (
              <div className="relative" ref={dropdownRef}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="gap-2"
                >
                  <Wallet className="h-4 w-4" />
                  {publicKey && truncateAddress(publicKey.toBase58())}
                  <ChevronDown className={`h-4 w-4 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
                </Button>
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-lg border-2 border-border bg-background shadow-[4px_4px_0px_0px_var(--border)]">
                    <div className="p-1">
                      <Link
                        href="/dashboard"
                        onClick={() => setShowDropdown(false)}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-bold hover:bg-muted"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                      <button
                        onClick={handleRegister}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-bold hover:bg-muted"
                      >
                        <User className="h-4 w-4" />
                        Register as Streamer
                      </button>
                      <button
                        onClick={handleDisconnect}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-bold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Disconnect
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <RegisterStreamerModal
        open={showRegisterModal}
        onOpenChange={setShowRegisterModal}
      />
    </>
  );
}
