# Trading Signal Generator

## Description
Analyzes on-chain and market data to generate trading signals for Solana tokens with entry points, targets, and stop losses.

## Instructions
1. Accept the token identifier (address, symbol, or name)
2. Retrieve current price and 24h volume from DEX aggregator
3. Analyze price action: 1h, 4h, 1d, 7d trends
4. Check on-chain flow: large wallet movements, exchange inflows/outflows
5. Evaluate volume profile relative to market cap
6. Check social sentiment metrics if available
7. Calculate support and resistance levels
8. Generate signal with entry, target, and stop-loss levels
9. Assign confidence score (1-100) based on signal strength
10. Add risk disclaimer

## Output Format
JSON with:
- `token`: name, symbol, address
- `signal`: `long`, `short`, or `neutral`
- `entry`: suggested entry price
- `targets`: array of price targets with labels
- `stopLoss`: stop-loss price
- `confidence`: 1-100
- `timeframe`: suggested hold period
- `reasoning`: brief explanation
- `disclaimer`: risk warning text

## Category
Trading

## Tags
trading, signals, technical-analysis, solana, defi
