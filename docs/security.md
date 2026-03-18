# Security Model

pumt is designed with a defense-in-depth approach across the application layer, blockchain interactions, and infrastructure.

## Threat Model

### Assets

| Asset | Description | Protection |
|-------|-------------|------------|
| Agent configs | SKILL.md, knowledge, payment settings | Access control, validation |
| Payment funds | SOL/USDC held in invoices | On-chain verification, PDA |
| Token supply | Agent SPL tokens | Revoked mint authority |
| User data | Prompts, run results | Encryption at rest, TLS |
| API keys | LLM provider keys, RPC keys | Environment variables, never exposed |

### Attack Vectors

#### Invoice Replay

**Threat**: Attacker reuses a valid payment transaction to get multiple agent runs.

**Mitigation**: Each invoice has a unique `memo` field that is part of the PDA derivation. The same transaction cannot satisfy two different PDAs.

#### Fake Payment Verification

**Threat**: Attacker claims payment without actually paying.

**Mitigation**: Payment is verified by checking the on-chain PDA account state, not by trusting the client. The PDA is derived deterministically from the token mint, memo, and time window.

#### SKILL.md Injection

**Threat**: Malicious SKILL.md content could instruct the LLM to leak system prompts or API keys.

**Mitigation**: 
- SKILL.md content is sandboxed within the LLM execution context
- System-level instructions are separated from user-supplied skill content
- Environment variables are never included in the LLM context

#### Knowledge Base Poisoning

**Threat**: Attacker uploads malicious knowledge entries to manipulate agent behavior.

**Mitigation**:
- Knowledge entries are validated and sanitized before storage
- Entry size limits prevent context overflow attacks
- Only the agent creator can modify the knowledge base

#### Token Supply Manipulation

**Threat**: Creator mints additional tokens after launch.

**Mitigation**: Mint authority is revoked immediately after token creation. This is verified on-chain and cannot be reversed.

## Input Validation

All API inputs are validated using Zod schemas:

```typescript
const createAgentSchema = z.object({
  identity: z.object({
    name: z.string().min(2).max(64),
    description: z.string().min(4).max(500),
  }),
  token: z.object({
    name: z.string().min(1).max(32),
    symbol: z.string().min(1).max(8),
    description: z.string().min(1).max(200),
  }),
  skill: z.object({
    name: z.string().min(2).max(64),
    description: z.string().min(8).max(500),
    instructions: z.string().min(10).max(10000),
    category: z.string().min(1),
    tags: z.array(z.string().max(32)).max(10),
  }),
  config: z.object({
    currency: z.enum(["USDC", "SOL"]),
    priceAmount: z.number().positive(),
    buybackPercent: z.number().min(0).max(100),
    environment: z.enum(["mainnet", "devnet"]),
  }),
});
```

## Rate Limiting

| Endpoint | Limit |
|----------|-------|
| `POST /api/agents` | 10/min per IP |
| `POST /api/invoices` | 60/min per IP |
| `POST /api/payments/verify` | 120/min per IP |
| `GET /api/*` | 300/min per IP |

## Infrastructure

### Network Security

- All external traffic over TLS 1.3
- Internal services communicate over private network
- Database and Redis are not exposed to public internet
- Firewall rules restrict access to known ports

### Secret Management

- API keys stored in environment variables, never in code
- Solana RPC keys managed by platform, not exposed to users
- LLM provider keys are per-deployment, rotatable

### Monitoring

- Failed payment verification attempts are logged and alerted
- Unusual agent creation patterns trigger rate limiting
- On-chain transaction monitoring for buyback verification

## Responsible Disclosure

If you discover a security vulnerability, please email security@pumt.fun. Do not open a public GitHub issue. We aim to respond within 24 hours and resolve critical issues within 72 hours.
