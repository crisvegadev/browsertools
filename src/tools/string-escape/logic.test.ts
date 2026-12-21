import test from "node:test";
import assert from "node:assert/strict";
import {
  escape,
  unescape,
  escapeHtml,
  unescapeHtml,
  escapeShellSingle,
  unescapeShell,
  escapeSql,
  unescapeSql,
  escapeRegex,
  escapeCsv,
  unescapeCsv,
} from "./logic.ts";

test("HTML escape/unescape round-trip", () => {
  const s = `<a href="x">&'</a>`;
  assert.equal(unescapeHtml(escapeHtml(s)), s);
});

test("HTML numeric entities decode", () => {
  assert.equal(unescapeHtml("&#65;&#x41;"), "AA");
});

test("JSON escape preserves via JSON.parse", () => {
  const raw = `line1\nline2\t"quoted"`;
  const escaped = escape(raw, "json");
  assert.equal(unescape(escaped, "json"), raw);
});

test("Shell single-quote escaping is POSIX-safe", () => {
  const s = `it's "quoted"`;
  const e = escapeShellSingle(s);
  assert.equal(unescapeShell(e), s);
});

test("SQL escape doubles single quotes", () => {
  assert.equal(escapeSql("it's"), "it''s");
  assert.equal(unescapeSql("it''s"), "it's");
});

test("CSV field gets quoted when needed", () => {
  assert.equal(escapeCsv(`a,b`), `"a,b"`);
  assert.equal(escapeCsv(`he said "hi"`), `"he said ""hi"""`);
  assert.equal(unescapeCsv(`"he said ""hi"""`), `he said "hi"`);
  assert.equal(escapeCsv("plain"), "plain");
});

test("Regex escape protects metachars", () => {
  assert.equal(escapeRegex("a.b*c"), "a\\.b\\*c");
});

test("URL component encodes spaces", () => {
  assert.equal(escape("a b/c", "url-component"), "a%20b%2Fc");
  assert.equal(unescape("a%20b%2Fc", "url-component"), "a b/c");
});

test("JS escape handles control chars", () => {
  assert.equal(escape("\x01", "js"), "\\u0001");
});

test("JS unescape decodes each escape once, left to right", () => {
  assert.equal(unescape("C:\\\\notes\\'s", "js"), "C:\\notes's");
  assert.equal(unescape('say \\"hi\\"\\x41\\u{1F600}', "js"), 'say "hi"A\u{1F600}');
  assert.equal(unescape("a\\qb", "js"), "aqb");
});

test("Python unescape keeps unknown escapes and decodes octal/\\U", () => {
  assert.equal(unescape("C:\\\\new\\q\\101\\U0001F600", "python"), "C:\\new\\qA\u{1F600}");
});

test("HTML numeric entities out of range do not throw", () => {
  assert.equal(unescapeHtml("&#x110000;&#0;&#xD800;"), "\uFFFD\uFFFD\uFFFD");
  assert.equal(unescapeHtml("&#12ab;"), "&#12ab;");
});

test("JSON unescape accepts a quoted literal and raw newlines", () => {
  assert.equal(unescape('"a\\tb"', "json"), "a\tb");
  assert.equal(unescape("line1\nline2\\n", "json"), "line1\nline2\n");
});
