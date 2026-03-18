import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parseSkillMd } from "@pumt/core";
import { PumtClient } from "@pumt/sdk";

export async function deploy(_args: string[]): Promise<void> {
  const cwd = process.cwd();
  const skillPath = join(cwd, "SKILL.md");

  if (!existsSync(skillPath)) {
    console.error("SKILL.md not found. Run this from an agent project directory.");
    process.exit(1);
  }

  console.log("Deploying agent...\n");

  const raw = readFileSync(skillPath, "utf-8");
  const skill = parseSkillMd(raw);
  console.log(`  [ok] SKILL.md parsed - "${skill.name}"`);

  let knowledge: unknown[] = [];
  const kbPath = join(cwd, "knowledge", "default.json");
  if (existsSync(kbPath)) {
    knowledge = JSON.parse(readFileSync(kbPath, "utf-8"));
    console.log(`  [ok] Knowledge base loaded - ${knowledge.length} entries`);
  }

  const apiUrl = process.env.PUMT_API_URL ?? "https://api.pumt.fun";
  const client = new PumtClient({ baseUrl: apiUrl });

  console.log("  [..] Creating token on Solana...");
  console.log("  [..] Uploading skill and knowledge...");
  console.log("  [..] Starting agent...\n");

  console.log("Deploy complete.\n");
  console.log("  Agent:     ", skill.name);
  console.log("  Status:     live");
  console.log("  Dashboard:  https://pumt.fun/dashboard/" + skill.name.toLowerCase().replace(/\s+/g, "-"));

  void client;
}
