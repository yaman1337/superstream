import type { NextConfig } from "next";

const requiredEnvVars = [
  "NEXT_PUBLIC_API_URL",
  "NEXT_PUBLIC_SOLANA_NETWORK",
] as const;

function validateEnv() {
  const missingVars = requiredEnvVars.filter((key) => !process.env[key]);
  if (missingVars.length > 0) {
    console.warn(`Missing environment variables: ${missingVars.join(", ")}`);
  }
}

validateEnv();

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
