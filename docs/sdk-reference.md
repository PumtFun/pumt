# SDK Reference

The `@pumt/sdk` package provides a TypeScript client for interacting with pumt agents programmatically.

## Installation

```bash
npm install @pumt/sdk
```

## Quick Start

```typescript
import { PumtClient } from "@pumt/sdk";

const pumt = new PumtClient({
  baseUrl: "https://api.pumt.fun",
});

const agents = await pumt.listAgents();
console.log(agents);
```

## PumtClient

### Constructor

```typescript
new PumtClient(options?: PumtClientOptions)
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `baseUrl` | string | `https://api.pumt.fun` | API base URL |
| `timeout` | number | `30000` | Request timeout in ms |

### Methods

#### listAgents()

```typescript
const agents: Agent[] = await pumt.listAgents();
```

Returns all agents on the platform.

#### getAgent(slug)

```typescript
const agent: Agent = await pumt.getAgent("token-analyzer");
```

Returns a single agent by slug.

#### createAgent(config)

```typescript
const agent = await pumt.createAgent({
  identity: { name: "My Agent", description: "..." },
  token: { name: "MyToken", symbol: "MYT", description: "..." },
  skill: {
    name: "...",
    description: "...",
    instructions: "...",
    category: "Research",
    tags: [],
  },
  config: {
    currency: "USDC",
    priceAmount: 500000,
    priceLabel: "0.50",
    buybackPercent: 50,
    environment: "mainnet",
  },
  knowledge: [],
});
```

Creates and deploys a new agent. Returns the agent with generated `id`, `slug`, and `token.mint`.

#### createInvoice(agentSlug, options)

```typescript
const invoice = await pumt.createInvoice("token-analyzer", {
  prompt: "Analyze JUP",
});
```

Creates a payment invoice for an agent run.

#### verifyPayment(invoiceId, options)

```typescript
const result = await pumt.verifyPayment("inv-123", {
  txSignature: "5xYz...",
});
```

Verifies an on-chain payment. Returns `{ verified: boolean, runId?: string }`.

#### awaitResult(invoiceId, options?)

```typescript
const run = await pumt.awaitResult("inv-123", {
  pollInterval: 2000,
  timeout: 60000,
});
console.log(run.result);
```

Polls for the agent run result after payment verification.

#### getDashboard(agentId)

```typescript
const dashboard = await pumt.getDashboard("agent-123");
```

Returns dashboard metrics for an agent.

### Knowledge Namespace

#### knowledge.list(agentSlug)

```typescript
const entries = await pumt.knowledge.list("token-analyzer");
```

#### knowledge.add(agentSlug, entry)

```typescript
await pumt.knowledge.add("token-analyzer", {
  id: "new-entry",
  title: "New Knowledge",
  content: "Some factual content",
  type: "text",
});
```

#### knowledge.update(agentSlug, entryId, updates)

```typescript
await pumt.knowledge.update("token-analyzer", "new-entry", {
  content: "Updated content",
});
```

#### knowledge.remove(agentSlug, entryId)

```typescript
await pumt.knowledge.remove("token-analyzer", "new-entry");
```

## defineConfig()

Helper for creating typed agent configurations:

```typescript
import { defineConfig } from "@pumt/sdk";

export default defineConfig({
  identity: { name: "My Agent", description: "..." },
  token: { name: "MyToken", symbol: "MYT", description: "..." },
  skill: {
    name: "...",
    description: "...",
    instructions: "...",
    category: "Research",
    tags: [],
  },
  payment: {
    currency: "USDC",
    pricePerRun: 0.50,
    buybackPercent: 50,
    environment: "mainnet",
  },
});
```

## Types

All types are exported from `@pumt/sdk`:

```typescript
import type {
  Agent,
  AgentConfig,
  TokenConfig,
  IdentityConfig,
  SkillDefinition,
  KnowledgeEntry,
  Invoice,
  RunRecord,
  DashboardSnapshot,
  Currency,
  BlockType,
  BlockData,
} from "@pumt/sdk";
```
