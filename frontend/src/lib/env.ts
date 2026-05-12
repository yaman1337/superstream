export const env = {
  waitlistMode: process.env.NEXT_PUBLIC_WAITLIST_MODE === "true",
  testnet: process.env.NEXT_PUBLIC_TESTNET === "true",
  usdcMintTestnet: process.env.NEXT_PUBLIC_USDC_MINT_TESTNET || "GfKE9HhkKTSY2sAQJsvRx8Tyz3AQ8naC9vQCsyHp7jRM",
  usdcMintMainnet: process.env.NEXT_PUBLIC_USDC_MINT_MAINNET || "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  waitlistId: process.env.NEXT_PUBLIC_WAITLIST_ID || "",
  solanaNetwork: process.env.NEXT_PUBLIC_SOLANA_NETWORK || "devnet",
} as const;

export function getUsdcMint(): string {
  return env.solanaNetwork === "mainnet-beta" ? env.usdcMintMainnet : env.usdcMintTestnet;
}
