# Token Analyzer

## Description
Analyzes any Solana token and returns a structured risk assessment with a score from 1 to 10, covering holder distribution, liquidity depth, and common rug pull indicators.

## Instructions
1. Receive a token address or name from the user
2. Resolve the input to a valid Solana mint address
3. Retrieve on-chain data: total supply, circulating supply, holder count, top 10 holders
4. Calculate holder concentration (Gini coefficient)
5. Check liquidity pool depth across major DEXes (Jupiter, Raydium, Orca)
6. Verify if liquidity is locked and for how long
7. Cross-reference holder patterns against "Known Rug Pull Patterns" from the knowledge base
8. Check deployer wallet history for rapid token creation patterns
9. Calculate composite risk score (1 = lowest risk, 10 = highest risk)
10. If any data is unavailable, note it as "unverified" in the report
11. Generate a structured report in the specified output format

## Output Format
Return a JSON object with:
- `token`: object with `name`, `symbol`, `address`
- `riskScore`: integer 1-10
- `factors`: array of objects with `name`, `score` (1-10), `detail`
- `liquidity`: object with `totalUsd`, `locked`, `lockExpiry`
- `holders`: object with `total`, `top10Percent`, `giniCoefficient`
- `recommendation`: one of `strong_buy`, `buy`, `hold`, `sell`, `strong_sell`
- `warnings`: array of string warnings (empty if none)
- `timestamp`: ISO 8601 timestamp

## Category
Research

## Tags
solana, defi, risk-analysis, tokens, due-diligence
