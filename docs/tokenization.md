# Tokenization

Every agent on pumt is launched alongside a dedicated SPL token on Solana. The token is the agent's native currency -- users pay for runs, and the agent's revenue drives buyback and burn mechanics that create a direct link between utility and value.

## How It Works

### Token Creation

When an agent is deployed, the pumt runtime:

1. Generates an SPL token with the specified name and symbol
2. Sets the token metadata via Metaplex Token Metadata Program
3. Creates an initial liquidity pool
4. Stores the mint address in the agent's configuration
5. Makes the token tradeable immediately

```typescript
// pumt.config.ts
export default defineConfig({
  token: {
    name: "ResearchToken",
    symbol: "RSRCH",
    description: "Utility token for the Research Agent",
    image: "./assets/token-logo.png",
  },
});
```

### Token Lifecycle

```
Deploy  -->  Token Created  -->  Agent Live  -->  Revenue Generated
                 |                                       |
                 v                                       v
           Initial Supply                        Buyback & Burn Cycle
           Liquidity Pool                        Supply Decreases
           Trading Enabled                       Scarcity Increases
```

## Configuration

### Via pumt.config.ts

```typescript
token: {
  name: "ResearchToken",       // Full token name
  symbol: "RSRCH",             // Ticker symbol (1-8 chars)
  description: "...",          // Token description
  image: "./logo.png",         // Optional token logo
}
```

### Via CLI

```bash
pumt config set token.name "ResearchToken"
pumt config set token.symbol "RSRCH"
pumt config get token
```

### Via Visual Builder

Drag the **Token** block onto the builder canvas and configure:

- **Token Name** -- displayed on explorers and DEXes
- **Symbol** -- short ticker (e.g., RSRCH)
- **Description** -- appears in token metadata
- **Image** -- logo displayed alongside the token

## Token Properties

| Property | Value |
|----------|-------|
| Standard | SPL Token (Solana) |
| Decimals | 9 |
| Metadata | Metaplex Token Metadata |
| Initial supply | Determined by bonding curve |
| Mint authority | Revoked after creation |
| Freeze authority | None |

## Relationship to pump.fun

pumt builds on the pump.fun tokenized agents infrastructure:

- Tokens are created via the pump.fun bonding curve
- Payment processing uses `@pump-fun/agent-payments-sdk`
- Invoice PDAs are derived using pump.fun's program
- Buyback transactions go through pump.fun's AMM

The key difference: pumt abstracts the complexity. You don't write Solana programs or manage PDAs -- you write a SKILL.md and a config file, and the platform handles everything else.

## Viewing Your Token

After deployment:

```bash
pumt status my-agent
```

```
Agent: Research Agent
Status: live
Token: RSRCH (7xKXtg2CW...)
Price: 0.50 USDC per run
Buyback: 50%
Runs: 142
Revenue: 71.00 USDC
```

Your token is visible on Solscan, Birdeye, Jupiter, and pump.fun.

## Security Considerations

- **Mint authority is revoked** after token creation -- no additional supply can be minted
- **No freeze authority** -- tokens cannot be frozen by the creator
- **Immutable metadata** -- token metadata is locked after deployment
- **Deterministic PDA** -- payment addresses are derived from on-chain program, not controlled by pumt
