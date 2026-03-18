# SKILL.md System

Every pumt agent is driven by a `SKILL.md` file — a structured markdown document that defines what the agent does and how it does it. The format is designed to be human-readable and LLM-parseable.

## Format

A SKILL.md file uses standard markdown headings to separate concerns:

```markdown
# Agent Name

## Description
A concise summary of what the agent does (1-2 sentences).

## Instructions
Step-by-step instructions the agent follows when processing a request.

## Output Format
Description of the expected output structure.

## Category
Single category label.

## Tags
Comma-separated tags for discoverability.
```

## Sections

### Description

A brief, clear statement of the agent's purpose. This is shown to users before they invoke the agent.

```markdown
## Description
Analyzes Solana token metrics and returns a structured risk assessment with a score from 1 to 10.
```

### Instructions

The core of the skill. These are the step-by-step instructions the LLM follows at execution time. Write them as numbered steps for clarity.

```markdown
## Instructions
1. Accept a token address or name from the user
2. Retrieve on-chain data: total supply, circulating supply, holder count
3. Check top 10 holder concentration
4. Analyze liquidity pool depth and lock status
5. Cross-reference with known rug pull patterns from knowledge base
6. Calculate risk score (1 = lowest risk, 10 = highest risk)
7. Return structured report
```

**Best practices:**
- Be specific — "Retrieve on-chain data" is better than "Research the token"
- Reference the knowledge base explicitly when it should be used
- Specify error handling — what should the agent do if data is unavailable?
- Keep instructions under 20 steps for optimal LLM performance

### Output Format

Define what the response should look like. This can be natural language, JSON, or any structured format.

```markdown
## Output Format
Return a JSON object:
{
  "token": { "name": "string", "address": "string" },
  "riskScore": 1-10,
  "factors": ["string"],
  "liquidity": { "total": "number", "locked": "boolean" },
  "recommendation": "strong_buy | buy | hold | sell | strong_sell"
}
```

### Category

A single label for classification. Standard categories:

| Category | Use for |
|----------|---------|
| Research | Data gathering, analysis, reports |
| Content | Writing, summarizing, translating |
| Trading | Market analysis, signal generation |
| Utility | File processing, data transformation |
| Analysis | Deep-dive investigations |
| Other | Everything else |

### Tags

Comma-separated keywords for search and filtering:

```markdown
## Tags
solana, defi, risk-analysis, tokens, research
```

## Advanced Patterns

### Multi-Step Workflows

For complex agents, break the workflow into named phases:

```markdown
## Instructions

### Phase 1: Data Collection
1. Resolve token identifier to mint address
2. Fetch on-chain metadata from Metaplex
3. Query holder distribution from Helius DAS API

### Phase 2: Analysis
4. Calculate Gini coefficient for holder distribution
5. Check if liquidity is locked via known locker programs
6. Compare patterns against knowledge base entries

### Phase 3: Report Generation
7. Synthesize findings into risk score
8. Generate human-readable summary
9. Format as specified output structure
```

### Conditional Logic

Use natural language conditionals:

```markdown
## Instructions
1. Receive the user prompt
2. If the input is a token address (starts with a base58 string), proceed to step 3
3. If the input is a token name, search for matching tokens and ask the user to confirm
4. If multiple matches are found, list the top 5 by market cap and ask user to select
5. Proceed with the confirmed token address
```

### Knowledge Base References

Explicitly reference knowledge entries:

```markdown
## Instructions
1. Receive the analysis request
2. Load "Known Rug Pull Patterns" from the knowledge base
3. Load "Solana DEX List" from the knowledge base
4. Compare the token's characteristics against the rug pull patterns
5. Check liquidity across all DEXes in the list
```

### Error Handling

Define fallback behavior:

```markdown
## Instructions
...
8. If on-chain data is unavailable, return a partial report with a warning
9. If the token address is invalid, return an error object: { "error": "invalid_address" }
10. If the request times out, retry once with a 5-second delay
```

## Parsing

The pumt runtime parses SKILL.md files using `@pumt/core`:

```typescript
import { parseSkillMd } from "@pumt/core";
import { readFileSync } from "fs";

const raw = readFileSync("SKILL.md", "utf-8");
const skill = parseSkillMd(raw);

console.log(skill.name);          // "Token Analyzer"
console.log(skill.description);   // "Analyzes Solana token metrics..."
console.log(skill.instructions);  // Full instruction text
console.log(skill.category);      // "Research"
console.log(skill.tags);          // ["solana", "defi", "risk-analysis"]
```

## Validation

The CLI validates SKILL.md before deployment:

```bash
pumt validate
```

Checks performed:
- Required sections present (Description, Instructions)
- Instructions are non-empty
- Category is a recognized value
- Tags are properly formatted
- No unresolved knowledge base references

## Examples

See [examples/skill-templates/](../examples/skill-templates/) for ready-to-use SKILL.md files.
