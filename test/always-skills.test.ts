import assert from "node:assert/strict";
import { test } from "node:test";
import { isAlwaysOnFrontmatter } from "../src/apps/always-skills.ts";

test("recognizes OpenClaw and Cursor always-on frontmatter", () => {
  assert.equal(isAlwaysOnFrontmatter({ metadata: { openclaw: { always: true } } }), true);
  assert.equal(isAlwaysOnFrontmatter({ metadata: '{"openclaw":{"always":true}}' }), true);
  assert.equal(isAlwaysOnFrontmatter({ alwaysApply: true }), true);
});

test("ignores anything but a literal true in a known location", () => {
  for (const frontmatter of [undefined, null, [], {}, { alwaysApply: "true" }, { always: true }, { metadata: { always: true } },
    { metadata: { openclaw: { always: "true" } } }, { metadata: "{not json" }, { metadata: { openclaw: [true] } }]) {
    assert.equal(isAlwaysOnFrontmatter(frontmatter), false, JSON.stringify(frontmatter));
  }
});
