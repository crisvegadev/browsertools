import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, parsePattern } from "./logic.ts";

test("parses simple literals", () => {
  const t = parsePattern("abc");
  assert.equal(t.length, 3);
  assert.equal(t[0].explanation, "literal 'a'");
});

test("parses character classes and quantifiers", () => {
  const t = parsePattern("\\d+");
  assert.equal(t.length, 2);
  assert.match(t[0].explanation, /digit/);
  assert.match(t[1].explanation, /one or more/);
});

test("parses groups and alternation", () => {
  const t = parsePattern("(foo|bar)");
  assert.equal(t.length, 1);
  assert.match(t[0].explanation, /capturing group/);
});

test("named group", () => {
  const t = parsePattern("(?<year>\\d{4})");
  assert.match(t[0].explanation, /named capturing group "year"/);
});

test("bracket class range", () => {
  const t = parsePattern("[a-z0-9]");
  assert.match(t[0].explanation, /'a'-'z'/);
});

test("lazy quantifier", () => {
  const t = parsePattern(".*?");
  assert.match(t[1].explanation, /lazy/);
});

test("analyze with matches", () => {
  const r = analyze("\\d+", "g", "abc 123 def 45");
  assert.ok(r.valid);
  assert.deepEqual(r.matches, ["123", "45"]);
});

test("invalid regex reports error", () => {
  const r = analyze("(", "", "");
  assert.equal(r.valid, false);
  assert.ok(r.error);
});

test("flag descriptions", () => {
  const r = analyze("a", "gi", "");
  assert.equal(r.flags.length, 2);
});
