import { stat, readFile } from "node:fs/promises";
import { parseFrontmatter } from "@earendil-works/pi-coding-agent";
import { isAlwaysOnFrontmatter } from "../apps/always-skills.ts";

/** Upper bound on SKILL.md bytes read for frontmatter detection. */
const MAX_SKILL_FILE_BYTES = 1024 * 1024;

/** Reads only SKILL.md frontmatter; results are cached per path until its mtime or size changes. */
export function createAlwaysSkillDetector() {
  const cache = new Map<string, { mtimeMs: number; size: number; always: boolean }>();
  async function isAlwaysOn(filePath: string): Promise<boolean> {
    try {
      const info = await stat(filePath);
      const hit = cache.get(filePath);
      if (hit && hit.mtimeMs === info.mtimeMs && hit.size === info.size) return hit.always;
      let always = false;
      if (info.isFile() && info.size <= MAX_SKILL_FILE_BYTES) {
        try { always = isAlwaysOnFrontmatter(parseFrontmatter(await readFile(filePath, "utf8")).frontmatter); }
        catch { always = false; }
      }
      cache.set(filePath, { mtimeMs: info.mtimeMs, size: info.size, always });
      return always;
    } catch { return false; }
  }
  return {
    /** Names of model-invocable skills marked always-on. Unreadable files are treated as not always-on. */
    async names(skills: readonly { name: string; filePath?: string; disableModelInvocation?: boolean }[]): Promise<string[]> {
      const flags = await Promise.all(skills.map((skill) =>
        !skill.disableModelInvocation && typeof skill.filePath === "string" && skill.filePath ? isAlwaysOn(skill.filePath) : false));
      return skills.filter((_, index) => flags[index]).map((skill) => skill.name);
    },
    clear(): void { cache.clear(); },
  };
}
