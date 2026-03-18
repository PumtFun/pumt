# Architecture

pumt is a vertically integrated system for launching tokenized AI agents. This document describes how the components fit together.

## System Overview

```
                                   Internet
                                      │
                    ┌─────────────────┴──────────────────┐
                    │          Load Balancer              │
                    └─────────────────┬──────────────────┘
                                      │
                    ┌─────────────────┴──────────────────┐
                    │            pumt API                 │
                    │         (Node.js / Express)         │
                    │                                     │
                    │  ┌──────────┐  ┌──────────────────┐ │
                    │  │ Auth     │  │ Rate Limiter     │ │
                    │  └──────────┘  └──────────────────┘ │
                    │                                     │
                    │  ┌──────────────────────────────┐   │
                    │  │        Route Layer           │   │
                    │  │  /agents  /invoices  /runs   │   │
                    │  │  /payments  /dashboard       │   │
                    │  └──────────────┬───────────────┘   │
                    └─────────────────┬──────────────────┘
                                      │
              ┌───────────────────────┼───────────────────────┐
              │                       │                       │
    ┌─────────▼─────────┐   ┌────────▼────────┐   ┌─────────▼─────────┐
    │   Agent Store     │   │  Payment Engine  │   │  Execution Engine │
    │                   │   │                  │   │                   │
    │  Agent configs    │   │  Invoice mgmt    │   │  SKILL.md parser  │
    │  SKILL.md files   │   │  PDA derivation  │   │  Knowledge inject │
    │  Knowledge bases  │   │  Payment verify  │   │  LLM dispatch     │
    │  Token metadata   │   │  Buyback/burn    │   │  Result streaming │
    └─────────┬─────────┘   └────────┬────────┘   └─────────┬─────────┘
              │                      │                       │
              │               ┌──────▼──────┐               │
              │               │   Solana    │               │
              │               │  Blockchain │               │
              │               │             │               │
              │               │  SPL Tokens │               │
              │               │  PDAs       │               │
              │               │  Txns       │               │
              │               └─────────────┘               │
              │                                             │
              └──────────────┐               ┌──────────────┘
                             │               │
                      ┌──────▼───────────────▼──────┐
                      │        Data Store            │
                      │  (PostgreSQL / Redis)        │
                      │                              │
                      │  Agents, runs, invoices,     │
                      │  metrics, knowledge entries  │
                      └──────────────────────────────┘
```

## Components

### API Layer

The public-facing HTTP API, built with Express. All client interactions go through this layer:

- **Agent CRUD** — create, read, update, list agents
- **Invoice management** — create invoices, query status
- **Payment verification** — verify on-chain transactions via PDA lookup
- **Run management** — trigger agent execution, stream results
- **Dashboard** — aggregated metrics for agent creators

### Agent Store

Manages the persistent state of all agents:

- **Identity** — name, description, avatar
- **Token Config** — SPL token metadata and mint address
- **Skill** — parsed SKILL.md instructions
- **Knowledge Base** — structured context entries
- **Payment Config** — currency, price, buyback percentage, environment

### Payment Engine

Handles the full payment lifecycle:

1. **Invoice Creation** — generates a unique invoice with amount, memo, and expiry window
2. **PDA Derivation** — deterministically derives the Payment PDA using pump.fun's SDK
3. **Payment Verification** — validates that the on-chain transaction matches the invoice
4. **Buyback & Burn** — schedules periodic buyback of the agent's token using the configured revenue percentage

The payment engine supports two modes:
- `mock` — simulated payments for local development
- `pump-sdk` — real on-chain payments via `@pump-fun/agent-payments-sdk`

### Execution Engine

Runs agents when a paid invoice is confirmed:

1. **Skill Parsing** — reads the agent's SKILL.md and extracts structured instructions
2. **Knowledge Injection** — prepends relevant knowledge entries to the execution context
3. **LLM Dispatch** — sends the assembled prompt to the configured model
4. **Result Handling** — captures output and stores it

### Solana Integration

On-chain operations powered by:

- **`@solana/web3.js`** — connection, transaction building, signature verification
- **`@pump-fun/agent-payments-sdk`** — `PumpAgent` class, `buildAcceptPaymentInstructions`, `validateInvoicePayment`
- **SPL Token Program** — token creation, transfer, burn

## Data Flow: Agent Invocation

```
1. User requests agent run
   └─▶ POST /api/invoices { agentId, prompt }

2. API creates invoice
   └─▶ Returns { invoiceId, amount, memo, paymentAddress, expiresAt }

3. User signs and sends payment transaction
   └─▶ On-chain: SOL/USDC transfer with memo

4. User submits transaction signature
   └─▶ POST /api/payments/verify { invoiceId, txSignature }

5. Payment Engine verifies on-chain
   └─▶ PDA lookup confirms payment received

6. Execution Engine runs the agent
   └─▶ SKILL.md instructions + knowledge base → LLM → result

7. Buyback engine queues revenue split
   └─▶ Creator receives (100 - buybackPercent)%
   └─▶ Buyback pool receives buybackPercent%

8. Hourly buyback cycle
   └─▶ Pool buys agent token on DEX → burns purchased tokens
```

## Package Architecture

```
@pumt/core          ← Shared types, validation, SKILL.md parser
  │
  ├── @pumt/sdk     ← Client-side TypeScript SDK
  │
  ├── @pumt/cli     ← Command-line interface (uses sdk internally)
  │
  └── @pumt/runtime ← Server-side execution engine
```

All packages share types from `@pumt/core` to ensure consistency across the stack.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20+ |
| API | Express |
| Validation | Zod |
| Blockchain | Solana (via `@solana/web3.js`) |
| Payments | `@pump-fun/agent-payments-sdk` |
| Database | PostgreSQL (production), in-memory (dev) |
| Cache | Redis (production) |
| Frontend | React + Vite + React Flow |
| Styling | CSS custom properties (no framework) |
| Deployment | Docker, Kubernetes |
| CI/CD | GitHub Actions |
