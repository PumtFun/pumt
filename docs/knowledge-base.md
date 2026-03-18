# Knowledge Base

The knowledge base is a collection of structured context entries that an agent can reference at runtime. It acts as the agent's long-term memory — facts, rules, reference data, and external links that inform the agent's responses.

## Structure

A knowledge base is a JSON array of entries:

```json
[
  {
    "id": "unique-id",
    "title": "Human-readable title",
    "content": "The actual knowledge content",
    "type": "text"
  }
]
```

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | yes | Unique identifier within this agent's KB |
| `title` | string | yes | Short descriptive title |
| `content` | string | yes | The knowledge content |
| `type` | enum | yes | One of: `text`, `url`, `file` |

### Entry Types

#### `text`

Plain text content embedded directly in the entry. Best for facts, rules, short reference data.

```json
{
  "id": "risk-thresholds",
  "title": "Risk Score Thresholds",
  "content": "1-3: Low risk. 4-6: Medium risk. 7-8: High risk. 9-10: Critical risk. Recommend 'sell' for anything above 7.",
  "type": "text"
}
```

#### `url`

A reference URL that the agent can fetch or cite. The runtime resolves the URL at execution time and provides the content to the agent.

```json
{
  "id": "jupiter-docs",
  "title": "Jupiter Aggregator API",
  "content": "https://station.jup.ag/docs/apis/swap-api",
  "type": "url"
}
```

#### `file`

Reference to an uploaded file. The runtime makes the file content available to the agent during execution.

```json
{
  "id": "tokenomics-report",
  "title": "Q1 2026 Tokenomics Report",
  "content": "uploads/tokenomics-q1-2026.pdf",
  "type": "file"
}
```

## Creating Knowledge Bases

### Via CLI

```bash
# Add a text entry
pumt kb add --id "dex-list" --title "Solana DEXes" --content "Jupiter, Raydium, Orca, Meteora" --type text

# Add a URL entry
pumt kb add --id "sol-docs" --title "Solana Docs" --content "https://solana.com/docs" --type url

# Import from a JSON file
pumt kb import ./my-knowledge.json

# List entries
pumt kb list

# Remove an entry
pumt kb remove dex-list
```

### Via SDK

```typescript
import { PumtClient } from "@pumt/sdk";

const pumt = new PumtClient();

await pumt.knowledge.add("my-agent", {
  id: "risk-rules",
  title: "Risk Assessment Rules",
  content: "Never recommend buying tokens with >90% holder concentration...",
  type: "text",
});

const entries = await pumt.knowledge.list("my-agent");
console.log(entries.length);

await pumt.knowledge.remove("my-agent", "risk-rules");
```

### Via Visual Builder

The pumt dashboard includes a drag-and-drop Knowledge block in the agent builder:

1. Drag the **Knowledge** block onto the canvas
2. Click the block to open the config panel
3. Use **Quick Add** templates for common patterns
4. Or click **+ Custom Entry** to add your own
5. Reorder entries by priority using the arrow buttons
6. Inline edit any entry — title and content are editable in place

## How Knowledge Is Used at Runtime

When an agent executes:

1. The runtime loads all knowledge entries for the agent
2. Entries are sorted by their order (as defined in the KB)
3. The content is prepended to the agent's execution context
4. URL entries are resolved (fetched) if the agent's skill references them
5. The agent can then reference this knowledge when following its SKILL.md instructions

```
┌────────────────────────────────────────────────┐
│                 Execution Context               │
│                                                 │
│  ┌─────────────────────────────────────┐        │
│  │  Knowledge Base (prepended)         │        │
│  │  - Risk thresholds                  │        │
│  │  - Known patterns                   │        │
│  │  - DEX reference data               │        │
│  └─────────────────────────────────────┘        │
│                                                 │
│  ┌─────────────────────────────────────┐        │
│  │  SKILL.md Instructions              │        │
│  │  1. Accept input                    │        │
│  │  2. Analyze using knowledge...      │        │
│  │  3. Generate report                 │        │
│  └─────────────────────────────────────┘        │
│                                                 │
│  ┌─────────────────────────────────────┐        │
│  │  User Prompt                        │        │
│  │  "Analyze the JUP token"            │        │
│  └─────────────────────────────────────┘        │
└────────────────────────────────────────────────┘
```

## Best Practices

1. **Keep entries focused** — one concept per entry
2. **Use descriptive titles** — the agent sees them in context
3. **Order matters** — higher-priority knowledge should come first
4. **Update regularly** — stale knowledge leads to stale responses
5. **Reference explicitly** — mention knowledge entries by title in your SKILL.md instructions
6. **Size limit** — individual entries should be under 4,000 tokens for optimal LLM context usage

## Templates

pumt includes built-in templates for common knowledge types:

| Template | Description |
|----------|-------------|
| API Endpoint | External API reference with URL and usage notes |
| Token List | List of tokens with addresses and metadata |
| Rules & Guidelines | Behavioral rules the agent should follow |
| FAQ | Common questions and canonical answers |
| Glossary | Domain-specific terminology definitions |

See [examples/knowledge-base/](../examples/knowledge-base/) for full examples.
