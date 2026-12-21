import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeInvisibleWhitespace, findInvisibleChars } from "./invisible-chars.ts";

// Invisible Unicode whitespace in structural positions breaks JSON.parse and
// is a common copy-artifact from docs and browsers. The sanitizer must fix it
// outside strings and never touch characters inside string values.
test("sanitize leaves clean JSON untouched", () => {
  const clean = '{\n  "a": 1,\n  "b": [true, null]\n}';
  const result = sanitizeInvisibleWhitespace(clean);
  assert.equal(result.cleaned, clean);
  assert.equal(result.changed, 0);
});

test("sanitize replaces NBSP in structural whitespace", () => {
  const dirty = '{\u00A0\u00A0"a":\u00A01}';
  const result = sanitizeInvisibleWhitespace(dirty);
  assert.equal(result.cleaned, '{  "a": 1}');
  assert.equal(result.changed, 3);
  assert.doesNotThrow(() => JSON.parse(result.cleaned));
});

test("sanitize preserves NBSP inside string values", () => {
  const dirty = '{"text": "hola\u00A0mundo"}';
  const result = sanitizeInvisibleWhitespace(dirty);
  assert.equal(result.cleaned, dirty);
  assert.equal(result.changed, 0);
  assert.equal(JSON.parse(result.cleaned).text, "hola\u00A0mundo");
});

test("sanitize strips zero-width and BOM characters outside strings", () => {
  const dirty = '\uFEFF{\u200B"a": 1}\u200D';
  const result = sanitizeInvisibleWhitespace(dirty);
  assert.equal(result.cleaned, '{"a": 1}');
  assert.equal(result.changed, 3);
});

test("sanitize handles escaped quotes inside strings", () => {
  const dirty = '{"msg": "say \\"hi\\""}\u00A0';
  const result = sanitizeInvisibleWhitespace(dirty);
  assert.equal(result.cleaned, '{"msg": "say \\"hi\\""} ');
  assert.equal(result.changed, 1);
  assert.equal(JSON.parse(result.cleaned.trim()).msg, 'say "hi"');
});

test("sanitize handles narrow no-break and ideographic spaces", () => {
  const dirty = '{\u202F"a":\u30001}';
  const result = sanitizeInvisibleWhitespace(dirty);
  assert.equal(result.cleaned, '{ "a": 1}');
  assert.doesNotThrow(() => JSON.parse(result.cleaned));
});

test("findInvisibleChars reports line and column", () => {
  const dirty = '{\n\u00A0"a": 1}';
  const found = findInvisibleChars(dirty);
  assert.equal(found.length, 1);
  assert.equal(found[0].name, "Non-breaking space (U+00A0)");
  assert.equal(found[0].line, 2);
  assert.equal(found[0].column, 1);
});

test("findInvisibleChars ignores characters inside strings", () => {
  const dirty = '{"text": "\u00A0"}';
  assert.equal(findInvisibleChars(dirty).length, 0);
});
