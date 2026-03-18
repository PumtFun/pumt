# Payments

pumt uses an invoice-based payment system built on the pump.fun Agent Payments SDK. Users pay to invoke agents, and payments are verified on-chain before the agent executes.

## Payment Flow

```
User               pumt API           Solana             Runtime
 |  Create Invoice    |                  |                   |
 |------------------>|                  |                   |
 |  Invoice Details   |                  |                   |
 |<------------------|                  |                   |
 |                    |                  |                   |
 |  Sign & Send Tx    |                  |                   |
 |---------------------------------------->|                |
 |  Tx Confirmed      |                  |                   |
 |<----------------------------------------|                |
 |                    |                  |                   |
 |  Verify Payment    |                  |                   |
 |------------------>|  Check PDA       |                   |
 |                    |---------------->|                   |
 |                    |  Payment Valid   |                   |
 |                    |<----------------|                   |
 |                    |                  |  Execute Agent    |
 |                    |---------------------------------------->|
 |                    |                  |  Result           |
 |                    |<----------------------------------------|
 |  Agent Result      |                  |                   |
 |<------------------|                  |                   |
```

## Currencies

| Currency | Mint Address | Decimals |
|----------|-------------|----------|
| USDC | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | 6 |
| SOL | Native SOL (wrapped) | 9 |

## Invoices

### Creating an Invoice

```typescript
import { PumtClient } from "@pumt/sdk";

const pumt = new PumtClient();

const invoice = await pumt.createInvoice("my-agent", {
  prompt: "Analyze the JUP token",
});
```

### Invoice States

| State | Description |
|-------|-------------|
| `pending` | Created, awaiting payment |
| `paid` | Payment verified on-chain |
| `expired` | Payment window elapsed |

### REST API

```http
POST /api/invoices
Content-Type: application/json

{
  "agentId": "agent-123",
  "prompt": "Analyze the JUP token"
}
```

## Payment Verification

After the user signs and sends the payment transaction:

```typescript
const result = await pumt.verifyPayment(invoice.id, {
  txSignature: "5xYz...",
});

if (result.verified) {
  const output = await pumt.awaitResult(invoice.id);
  console.log(output);
}
```

### How Verification Works

1. The API receives the transaction signature
2. It derives the Invoice PDA using the pump.fun SDK
3. It checks the on-chain PDA account to confirm payment
4. If valid, the invoice state transitions to `paid`
5. The agent execution is triggered

## Mock Mode

For local development, pumt supports mock payments:

```bash
PAYMENT_MODE=mock pumt dev
```

In mock mode:
- Invoices are created normally
- Payment verification is simulated (always succeeds)
- No on-chain transactions are required
- Buyback/burn is skipped

## Configuration

### Price

```typescript
payment: {
  currency: "USDC",
  pricePerRun: 0.50,
}
```

The SDK handles decimal conversion:
- USDC: `0.50` becomes `500000` (6 decimals)
- SOL: `0.05` becomes `50000000` (9 decimals)

### Environment

| Environment | Use |
|-------------|-----|
| `devnet` | Testing with free SOL |
| `mainnet` | Production |

The RPC endpoint is managed by the pumt platform and does not need manual configuration.
