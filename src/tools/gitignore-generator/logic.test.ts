import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGitignore, groupByCategory, TEMPLATES } from "./logic.ts";

test("templates have unique ids", () => {
  const ids = TEMPLATES.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("buildGitignore combines selected templates", () => {
  const out = buildGitignore(["node", "macos"]);
  assert.match(out, /Node\.js/);
  assert.match(out, /macOS/);
  assert.match(out, /node_modules/);
  assert.match(out, /\.DS_Store/);
});

test("buildGitignore empty returns empty string", () => {
  assert.equal(buildGitignore([]), "");
  assert.equal(buildGitignore(["unknown-id"]), "");
});

test("groupByCategory returns all templates", () => {
  const groups = groupByCategory();
  const total = Object.values(groups).reduce((n, arr) => n + arr.length, 0);
  assert.equal(total, TEMPLATES.length);
});
