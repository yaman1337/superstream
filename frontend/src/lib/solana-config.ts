import { clusterApiUrl, PublicKey } from "@solana/web3.js";
import { env, getUsdcMint } from "./env";

export const CLUSTER = env.solanaNetwork as "devnet" | "testnet" | "mainnet-beta";
export const ENDPOINT = clusterApiUrl(CLUSTER);
export const COMMITMENT = "confirmed" as const;
export const USDC_MINT = new PublicKey(getUsdcMint());
