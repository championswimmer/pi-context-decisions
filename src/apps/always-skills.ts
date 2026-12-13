/**
 * Frontmatter conventions that other harnesses use to mean "always include this skill".
 * The Agent Skills spec defines none; these are the ones in real use:
 * - OpenClaw: `metadata.openclaw.always: true` (metadata may also be a single-line JSON string).
 * - Cursor: `alwaysApply: true`, from `.cursor/rules` files, sometimes carried over into SKILL.md.
 * Only a literal boolean `true` counts.
 */
export function isAlwaysOnFrontmatter(frontmatter: unknown): boolean {
  if (!isRecord(frontmatter)) return false;
  if (frontmatter.alwaysApply === true) return true;
  let metadata = frontmatter.metadata;
  if (typeof metadata === "string") {
    try { metadata = JSON.parse(metadata); } catch { return false; }
  }
  return isRecord(metadata) && isRecord(metadata.openclaw) && metadata.openclaw.always === true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
