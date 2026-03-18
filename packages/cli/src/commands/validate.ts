import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parseSkillMd, validateSkill } from "@pumt/core";

export async function validate(_args: string[]): Promise<void> {
  const cwd = process.cwd();
  const skillPath = join(cwd, "SKILL.md");
  const configPath = join(cwd, "pumt.config.ts");

  console.log("Validating agent project...\n");

  let hasErrors = false;

  if (!existsSync(skillPath)) {
    console.error("  [x] SKILL.md not found");
    hasErrors = true;
  } else {
    try {
      const raw = readFileSync(skillPath, "utf-8");
      const skill = parseSkillMd(raw);
      const issues = validateSkill(skill);

      if (issues.length > 0) {
        for (const issue of issues) {
          console.error(`  [x] ${issue}`);
        }
        hasErrors = true;
      } else {
        console.log(`  [ok] SKILL.md - "${skill.name}" (${skill.category})`);
      }
    } catch (err) {
      console.error(`  [x] SKILL.md parse error: ${(err as Error).message}`);
      hasErrors = true;
    }
  }

  if (!existsSync(configPath)) {
    console.error("  [x] pumt.config.ts not found");
    hasErrors = true;
  } else {
    console.log("  [ok] pumt.config.ts found");
  }

  const kbPath = join(cwd, "knowledge", "default.json");
  if (existsSync(kbPath)) {
    try {
      const raw = readFileSync(kbPath, "utf-8");
      const entries = JSON.parse(raw);
      console.log(`  [ok] Knowledge base - ${entries.length} entries`);
    } catch {
      console.error("  [x] Knowledge base - invalid JSON");
      hasErrors = true;
    }
  } else {
    console.log("  [--] No knowledge base found (optional)");
  }

  console.log();

  if (hasErrors) {
    console.error("Validation failed. Fix the issues above and try again.");
    process.exit(1);
  }

  console.log("All checks passed.");
}
