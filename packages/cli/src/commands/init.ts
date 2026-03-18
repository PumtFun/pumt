import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SKILL_TEMPLATE = `# My Agent

## Description
Describe what your agent does in 1-2 sentences.

## Instructions
1. Accept input from the user
2. Process the request using your knowledge base
3. Generate a structured response
4. Return the result in the specified output format

## Output Format
Describe the expected output structure here.

## Category
Utility

## Tags
general
`;

const CONFIG_TEMPLATE = `import { defineConfig } from "@pumt/sdk";

export default defineConfig({
  identity: {
    name: "My Agent",
    description: "A brief description of what this agent does",
  },
  token: {
    name: "MyToken",
    symbol: "MYT",
    description: "Utility token for My Agent",
  },
  skill: {
    name: "My Skill",
    category: "Utility",
    tags: ["general"],
  },
  payment: {
    currency: "USDC",
    pricePerRun: 0.50,
    buybackPercent: 50,
    environment: "devnet",
  },
});
`;

const KB_TEMPLATE = `[
  {
    "id": "example",
    "title": "Example Knowledge Entry",
    "content": "Replace this with actual knowledge your agent should reference.",
    "type": "text"
  }
]
`;

const ENV_TEMPLATE = `# pumt agent environment variables
PAYMENT_MODE=mock
LLM_API_KEY=sk-...
`;

export async function init(args: string[]): Promise<void> {
  const name = args[0];
  if (!name) {
    console.error("Usage: pumt init <name>");
    process.exit(1);
  }

  const dir = join(process.cwd(), name);

  console.log(`Creating agent project: ${name}`);

  mkdirSync(dir, { recursive: true });
  mkdirSync(join(dir, "knowledge"), { recursive: true });

  writeFileSync(join(dir, "SKILL.md"), SKILL_TEMPLATE);
  writeFileSync(join(dir, "pumt.config.ts"), CONFIG_TEMPLATE);
  writeFileSync(join(dir, "knowledge", "default.json"), KB_TEMPLATE);
  writeFileSync(join(dir, ".env.example"), ENV_TEMPLATE);

  console.log(`
Agent project created at ./${name}

  ${name}/
  ├── SKILL.md              Agent instructions
  ├── pumt.config.ts        Configuration
  ├── knowledge/
  │   └── default.json      Knowledge base
  └── .env.example          Environment variables

Next steps:
  cd ${name}
  pumt dev            Start local development
  pumt deploy         Deploy to pumt platform
  `.trim());
}
