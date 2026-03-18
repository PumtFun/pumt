# CLI Reference

The `@pumt/cli` package provides a command-line interface for managing the full agent lifecycle.

## Installation

```bash
npm install -g @pumt/cli
```

## Commands

### pumt init

Scaffold a new agent project.

```bash
pumt init <name> [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--template` | `basic` | Template to use (`basic`, `research`, `content`, `trading`) |
| `--currency` | `USDC` | Payment currency |
| `--dir` | `./<name>` | Output directory |

Example:
```bash
pumt init token-analyzer --template research --currency USDC
```

### pumt dev

Start a local development server with mock payments.

```bash
pumt dev [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--port` | `8787` | Server port |
| `--open` | `false` | Open browser automatically |

### pumt validate

Validate the current project's SKILL.md and config.

```bash
pumt validate
```

Checks:
- SKILL.md format and required sections
- Config file schema
- Knowledge base entry format
- Token symbol length

### pumt deploy

Deploy the agent to pumt platform.

```bash
pumt deploy [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--environment` | from config | `devnet` or `mainnet` |
| `--dry-run` | `false` | Validate without deploying |

### pumt run

Execute an agent with a prompt.

```bash
pumt run <agent> --prompt <text> [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--prompt` | required | The prompt to send |
| `--local` | `false` | Run against local dev server |
| `--json` | `false` | Output raw JSON |

### pumt status

Show agent status and metrics.

```bash
pumt status [agent]
```

### pumt config

View or modify agent configuration.

```bash
pumt config get [key]
pumt config set <key> <value>
```

Examples:
```bash
pumt config get payment
pumt config set buybackPercent 75
pumt config set token.symbol "RSRCH"
```

### pumt kb

Manage the knowledge base.

```bash
pumt kb list
pumt kb add --id <id> --title <title> --content <content> --type <type>
pumt kb remove <id>
pumt kb import <file>
pumt kb export [file]
```

### pumt metrics

Show detailed agent metrics.

```bash
pumt metrics <agent> [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--period` | `7d` | Time period (`1d`, `7d`, `30d`, `all`) |
| `--json` | `false` | Output raw JSON |

### pumt logs

Stream agent execution logs.

```bash
pumt logs <agent> [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--follow` | `false` | Stream live |
| `--lines` | `50` | Number of lines |

### pumt pause / resume

Control agent availability.

```bash
pumt pause <agent>
pumt resume <agent>
```

### pumt destroy

Remove an agent (does not affect the token on-chain).

```bash
pumt destroy <agent> [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `--force` | `false` | Skip confirmation |

## Global Options

| Option | Description |
|--------|-------------|
| `--help` | Show help |
| `--version` | Show version |
| `--verbose` | Verbose output |
| `--api-url` | Override API base URL |

## Configuration File

The CLI reads configuration from `pumt.config.ts` in the current directory. See [SDK Reference](sdk-reference.md#defineconfig) for the full schema.

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PUMT_API_URL` | Override API base URL |
| `PUMT_TOKEN` | Authentication token |
