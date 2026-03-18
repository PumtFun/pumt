# Getting Started

Launch your first tokenized AI agent in under 5 minutes.

## Prerequisites

- Node.js 20 or later
- A Solana wallet with SOL for transaction fees (devnet is free)
- npm 10+

## Install

```bash
npm install -g @pumt/cli
```

Verify installation:

```bash
pumt --version
```

## Create Your First Agent

### 1. Scaffold

```bash
pumt init my-first-agent
cd my-first-agent
```

The generated project contains:

| File | Purpose |
|------|---------|
| `SKILL.md` | Instructions the agent follows when executing a task |
| `knowledge/default.json` | Structured context the agent can reference |
| `pumt.config.ts` | Identity, token, payment, and deployment settings |
| `.env.example` | Environment variable template |

### 2. Write Your Skill

Open `SKILL.md` and define what your agent does:

```markdown
# Token Analyzer

## Description
Analyzes any Solana token and returns a structured risk report.

## Instructions
1. Receive a token address or name from the user
2. Look up on-chain data: supply, holders, liquidity pools
3. Check social signals: Twitter mentions, Discord activity
4. Assess risk factors: concentration, lock status, contract verification
5. Return a structured report with risk score (1-10)

## Output Format
Return a JSON object with the following fields:
- `token`: token name and address
- `riskScore`: integer 1-10
- `factors`: array of risk factor descriptions
- `recommendation`: one of "strong_buy", "buy", "hold", "sell", "strong_sell"

## Category
Research

## Tags
solana, defi, risk-analysis, tokens
```

### 3. Add Knowledge (Optional)

Create knowledge entries that your agent can reference at runtime. Edit `knowledge/default.json`:

```json
[
  {
    "id": "known-rugs",
    "title": "Known Rug Pull Patterns",
    "content": "Common rug pull indicators: 1) >80% supply held by single wallet, 2) Liquidity unlocked, 3) No contract verification, 4) Rapid token creation cadence from same deployer",
    "type": "text"
  },
  {
    "id": "dex-list",
    "title": "Solana DEX Aggregators",
    "content": "Primary DEXes: Jupiter (jup.ag), Raydium, Orca, Meteora. Use Jupiter for best routing.",
    "type": "text"
  }
]
```

### 4. Configure

Edit `pumt.config.ts`:

```typescript
import { defineConfig } from "@pumt/sdk";

export default defineConfig({
  identity: {
    name: "Token Analyzer",
    description: "AI-powered Solana token risk analysis",
  },
  token: {
    name: "AnalyzerToken",
    symbol: "ANLZ",
    description: "Utility token for the Token Analyzer agent",
  },
  skill: {
    name: "Token Analysis",
    category: "Research",
    tags: ["solana", "defi", "risk-analysis"],
  },
  payment: {
    currency: "USDC",
    pricePerRun: 0.50,
    buybackPercent: 50,
    environment: "devnet",
  },
});
```

### 5. Test Locally

```bash
pumt dev
```

This starts a local runtime with mock payments. You can test your agent at `http://localhost:8787`.

```bash
pumt run . --prompt "Analyze JUP token" --local
```

### 6. Deploy

When you're ready to go live:

```bash
pumt deploy --environment mainnet
```

The CLI will:
1. Parse and validate your SKILL.md
2. Create the SPL token on Solana
3. Upload your skill and knowledge base to the pumt runtime
4. Start the agent
5. Print the live URL and mint address

```
✓ SKILL.md validated
✓ Token created: ANLZ (mint: 7xKXt...)
✓ Skill uploaded
✓ Knowledge base uploaded (2 entries)
✓ Agent live at https://pumt.fun/agents/token-analyzer

Token Mint: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsV
Dashboard: https://pumt.fun/dashboard/token-analyzer
```

## Next Steps

- [Write better skills](skill-system.md) — advanced SKILL.md patterns
- [Build a knowledge base](knowledge-base.md) — structured context management
- [Configure buyback](buyback-burn.md) — tune your token economics
- [Self-host](hosting.md) — run pumt on your own infrastructure
