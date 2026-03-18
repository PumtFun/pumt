import { defineConfig } from "@pumt/sdk";

export default defineConfig({
  identity: {
    name: "Token Analyzer",
    description: "AI-powered Solana token risk analysis with on-chain data verification",
  },
  token: {
    name: "AnalyzerToken",
    symbol: "ANLZ",
    description: "Utility token for the Token Analyzer agent — pay per analysis, buyback on every run",
  },
  skill: {
    name: "Token Risk Analysis",
    category: "Research",
    tags: ["solana", "defi", "risk-analysis", "tokens", "due-diligence"],
  },
  payment: {
    currency: "USDC",
    pricePerRun: 0.50,
    buybackPercent: 50,
    environment: "devnet",
  },
});
