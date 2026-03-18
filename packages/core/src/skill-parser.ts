import type { SkillDefinition } from "./types.js";

/**
 * Parses a SKILL.md file into a structured SkillDefinition.
 *
 * Expected format:
 *   # Agent Name
 *   ## Description
 *   ...
 *   ## Instructions
 *   ...
 *   ## Category
 *   ...
 *   ## Tags
 *   ...
 */
export function parseSkillMd(raw: string): SkillDefinition {
  const lines = raw.split("\n");
  let name = "";
  let currentSection = "";
  const sections: Record<string, string[]> = {};

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)/);
    if (h1 && !name) {
      name = h1[1].trim();
      continue;
    }

    const h2 = line.match(/^##\s+(.+)/);
    if (h2) {
      currentSection = h2[1].trim().toLowerCase();
      sections[currentSection] = [];
      continue;
    }

    if (currentSection && sections[currentSection]) {
      sections[currentSection].push(line);
    }
  }

  const description = (sections["description"] ?? []).join("\n").trim();
  const instructions = (sections["instructions"] ?? []).join("\n").trim();
  const category = (sections["category"] ?? []).join("\n").trim() || "Other";

  const tagsRaw = (sections["tags"] ?? []).join("\n").trim();
  const tags = tagsRaw
    ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  if (!name) {
    throw new Error("SKILL.md must start with a level-1 heading (# Agent Name)");
  }

  if (!instructions) {
    throw new Error("SKILL.md must contain a ## Instructions section");
  }

  return { name, description, instructions, category, tags };
}

/**
 * Validates a parsed skill and returns any issues found.
 */
export function validateSkill(skill: SkillDefinition): string[] {
  const issues: string[] = [];

  if (!skill.name || skill.name.length < 2) {
    issues.push("Skill name must be at least 2 characters");
  }

  if (!skill.description || skill.description.length < 8) {
    issues.push("Skill description must be at least 8 characters");
  }

  if (!skill.instructions || skill.instructions.length < 10) {
    issues.push("Skill instructions must be at least 10 characters");
  }

  if (!skill.category) {
    issues.push("Skill must have a category");
  }

  const validCategories = ["research", "content", "trading", "utility", "analysis", "other"];
  if (!validCategories.includes(skill.category.toLowerCase())) {
    issues.push(`Unknown category "${skill.category}". Valid: ${validCategories.join(", ")}`);
  }

  if (skill.tags.length > 10) {
    issues.push("Maximum 10 tags allowed");
  }

  return issues;
}
