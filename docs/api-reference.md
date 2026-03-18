# API Reference

Base URL: `https://api.pumt.fun` (managed) or your self-hosted endpoint.

## Agents

### List Agents

```http
GET /api/agents
```

Response: `200 OK`
```json
[
  {
    "id": "agent-123",
    "slug": "token-analyzer",
    "identity": { "name": "Token Analyzer", "description": "..." },
    "token": { "name": "AnalyzerToken", "symbol": "ANLZ", "mint": "7xKX..." },
    "config": { "currency": "USDC", "priceAmount": 500000, "priceLabel": "0.50", "buybackPercent": 50, "environment": "mainnet" },
    "skill": { "name": "Token Analysis", "description": "...", "instructions": "...", "category": "Research", "tags": ["solana"] },
    "knowledge": [],
    "status": "live",
    "createdAt": "2026-03-15T10:00:00Z",
    "metrics": { "paidRuns": 142, "revenue": "71.00 USDC", "conversionRate": "68%" }
  }
]
```

### Get Agent

```http
GET /api/agents/:slug
```

Response: `200 OK` -- single agent object.

### Create Agent

```http
POST /api/agents
Content-Type: application/json
```

Body:
```json
{
  "identity": {
    "name": "Token Analyzer",
    "description": "AI-powered Solana token risk analysis"
  },
  "token": {
    "name": "AnalyzerToken",
    "symbol": "ANLZ",
    "description": "Utility token for the Token Analyzer"
  },
  "skill": {
    "name": "Token Analysis",
    "description": "Analyzes tokens and returns risk reports",
    "instructions": "1. Accept token address...",
    "category": "Research",
    "tags": ["solana", "defi"]
  },
  "config": {
    "currency": "USDC",
    "priceAmount": 500000,
    "priceLabel": "0.50",
    "buybackPercent": 50,
    "environment": "mainnet"
  },
  "knowledge": [
    {
      "id": "kb-1",
      "title": "Risk Rules",
      "content": "Never recommend tokens with >90% holder concentration",
      "type": "text"
    }
  ]
}
```

Response: `201 Created` -- the created agent object with generated `id`, `slug`, and `token.mint`.

## Invoices

### Create Invoice

```http
POST /api/invoices
Content-Type: application/json
```

Body:
```json
{
  "agentId": "agent-123",
  "prompt": "Analyze the JUP token"
}
```

Response: `201 Created`
```json
{
  "id": "inv-1710000000",
  "agentId": "agent-123",
  "amount": 500000,
  "currency": "USDC",
  "memo": 42,
  "startTime": 1710000000,
  "endTime": 1710000900,
  "state": "pending",
  "mode": "pump-sdk"
}
```

### Get Invoice

```http
GET /api/invoices/:id
```

## Payments

### Verify Payment

```http
POST /api/payments/verify
Content-Type: application/json
```

Body:
```json
{
  "invoiceId": "inv-1710000000",
  "txSignature": "5xYz..."
}
```

Response: `200 OK`
```json
{
  "verified": true,
  "invoiceId": "inv-1710000000",
  "runId": "run-1710000001"
}
```

## Runs

### Get Run

```http
GET /api/runs/:id
```

Response: `200 OK`
```json
{
  "id": "run-1710000001",
  "agentId": "agent-123",
  "invoiceId": "inv-1710000000",
  "status": "completed",
  "prompt": "Analyze the JUP token",
  "result": "{ ... agent output ... }"
}
```

## Dashboard

### Get Dashboard

```http
GET /api/dashboard/:agentId
```

Response: `200 OK`
```json
{
  "revenue": "71.00 USDC",
  "paidRuns": 142,
  "conversionRate": "68%",
  "openInvoices": 2,
  "recentRuns": []
}
```

## Error Responses

All errors follow a consistent format:

```json
{
  "error": "Descriptive error message"
}
```

| Status | Meaning |
|--------|---------|
| `400` | Validation error (check `error` field for details) |
| `404` | Resource not found |
| `429` | Rate limit exceeded |
| `500` | Internal server error |
