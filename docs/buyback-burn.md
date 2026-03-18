# Buyback & Burn

The buyback and burn mechanism is pumt's core economic primitive. It creates a direct, programmatic link between an agent's usage and its token's value.

## How It Works

Every time a user pays to invoke an agent, the revenue is split:

```
Revenue from agent run
         │
         ├──── Creator Share (100% - buybackPercent)
         │     └── Sent to creator's wallet
         │
         └──── Buyback Pool (buybackPercent)
               └── Accumulated for hourly buyback cycle
```

On an hourly cycle, the buyback pool:
1. Takes the accumulated funds
2. Buys the agent's token on the open market (via pump.fun AMM)
3. Burns the purchased tokens (removes them from circulation permanently)

This creates a **deflationary flywheel**: more usage → more buybacks → less supply → increased scarcity → higher value per token.

## Configuration

### Buyback Percentage

The `buybackPercent` field controls what fraction of revenue goes to buyback and burn:

```typescript
// pumt.config.ts
export default defineConfig({
  payment: {
    currency: "USDC",
    pricePerRun: 1.00,
    buybackPercent: 50,    // 50% of revenue buys back and burns
    environment: "mainnet",
  },
});
```

| Setting | Creator Gets | Buyback & Burn |
|---------|-------------|----------------|
| `0` | 100% | 0% — no buyback |
| `25` | 75% | 25% |
| `50` | 50% | 50% — balanced (default) |
| `75` | 25% | 75% — aggressive deflation |
| `100` | 0% | 100% — full burn |

The slider in the visual builder allows setting this in 5% increments.

### Via CLI

```bash
pumt config set buybackPercent 75
```

### Via SDK

```typescript
import { PumtClient } from "@pumt/sdk";

const pumt = new PumtClient();

await pumt.updateAgent("my-agent", {
  config: {
    buybackPercent: 75,
  },
});
```

## Revenue Split Visualization

The visual builder shows a real-time split indicator:

```
┌─────────────────────────────────┐
│  ██████████████│░░░░░░░░░░░░░░  │
│  50% burn      │    50% you     │
└─────────────────────────────────┘
```

This updates live as you drag the slider, giving immediate feedback on how revenue will be distributed.

## Buyback Cycle

### Timing

The buyback engine runs on an **hourly cycle**:

```
:00  ───▶  Collect accumulated buyback pools
:01  ───▶  Execute market buys for each agent
:02  ───▶  Burn purchased tokens
:03  ───▶  Update metrics and emit events
```

### Execution

Each cycle:

1. **Aggregate** — sum all buyback pool balances across agents
2. **Route** — determine optimal swap route via Jupiter/pump.fun AMM
3. **Execute** — submit buy transactions on-chain
4. **Burn** — send purchased tokens to the SPL burn address
5. **Record** — log the burn amount, tx signature, and timestamp

### Minimum Threshold

Buybacks only execute when the pool exceeds a minimum threshold to avoid dust transactions:

| Currency | Minimum |
|----------|---------|
| USDC | 0.10 USDC |
| SOL | 0.001 SOL |

If the pool is below the threshold, it carries over to the next cycle.

## Monitoring

### CLI

```bash
pumt metrics my-agent
```

```
Agent: Research Agent (RSRCH)
─────────────────────────────
Total Revenue:     142.00 USDC
Creator Earnings:   71.00 USDC
Buyback Spent:      71.00 USDC
Tokens Burned:   14,200 RSRCH
Current Supply:  985,800 RSRCH
Burn Rate:        ~100 RSRCH/day
```

### Dashboard

The pumt dashboard shows:
- Cumulative revenue over time
- Buyback/burn history with transaction links
- Current supply and burn rate
- Revenue split breakdown

### Webhooks

Subscribe to buyback events:

```typescript
pumt.on("buyback", (event) => {
  console.log(`Burned ${event.amount} ${event.symbol}`);
  console.log(`Tx: ${event.txSignature}`);
});
```

## Economic Implications

### For Creators

| Buyback % | Strategy |
|-----------|----------|
| Low (0-25%) | Maximize immediate revenue |
| Medium (25-50%) | Balance income with token appreciation |
| High (50-75%) | Prioritize long-term token value |
| Maximum (75-100%) | Full community-aligned, token-first approach |

### For Token Holders

- Higher buyback % = more aggressive deflation
- Every agent run reduces circulating supply
- Token value is directly tied to agent utility
- Transparent on-chain burn history

### Game Theory

The buyback mechanism creates aligned incentives:

1. **Creator** is incentivized to build a useful agent (more runs = more revenue + token appreciation)
2. **Token holders** benefit from agent usage (buyback reduces supply)
3. **Users** get utility from the agent (the service itself)

All three parties benefit from increased agent usage, creating a positive-sum dynamic.

## Technical Details

### On-Chain Operations

Buyback transactions use:
- **Swap**: Jupiter aggregator or pump.fun AMM for optimal routing
- **Burn**: SPL Token `burn` instruction to permanently remove tokens

### Transaction Structure

Each buyback transaction contains:
1. Swap instruction (currency → agent token)
2. Burn instruction (agent token → void)
3. Memo instruction (links to agent ID and cycle)

All transactions are publicly verifiable on Solana explorers.
