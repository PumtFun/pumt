#!/usr/bin/env node

import { parseArgs } from "node:util";
import { init } from "./commands/init.js";
import { deploy } from "./commands/deploy.js";
import { validate } from "./commands/validate.js";
import { dev } from "./commands/dev.js";

const { positionals } = parseArgs({
  allowPositionals: true,
  strict: false,
});

const command = positionals[0];

const commands: Record<string, (args: string[]) => Promise<void>> = {
  init,
  deploy,
  validate,
  dev,
};

async function main() {
  if (!command || command === "--help") {
    console.log(`
pumt - The open protocol for tokenized AI agents

Usage:
  pumt <command> [options]

Commands:
  init <name>       Scaffold a new agent project
  dev               Start local development server
  validate          Validate SKILL.md and config
  deploy            Deploy agent to pumt platform
  run <agent>       Execute an agent
  status [agent]    Show agent status
  config <action>   View or modify configuration
  kb <action>       Manage knowledge base
  metrics <agent>   Show agent metrics
  logs <agent>      Stream agent logs

Options:
  --help            Show this help message
  --version         Show version
  --verbose         Verbose output

Documentation: https://github.com/PumtFun/pumt
    `.trim());
    process.exit(0);
  }

  if (command === "--version") {
    console.log("0.3.0");
    process.exit(0);
  }

  const handler = commands[command];
  if (!handler) {
    console.error(`Unknown command: ${command}`);
    console.error('Run "pumt --help" for usage information.');
    process.exit(1);
  }

  await handler(positionals.slice(1));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
