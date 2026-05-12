import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { WalletProvider } from "@/providers/WalletProvider";
import { TestnetBanner } from "@/components/layout/TestnetBanner";
import { env } from "@/lib/env";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Superstream - Tip Your Favorite Streamers",
  description:
    "The easiest way to support streamers with stablecoin tips on Solana. Pay with USDC, PYUSD, or credit card. Instant, cheap, and global.",
  icons: {
    icon: [
      { url: "/icon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: "/icon.png",
  },
  openGraph: {
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} font-sans antialiased`}>
        {env.testnet && <TestnetBanner />}
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
