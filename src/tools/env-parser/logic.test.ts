import test from "node:test";
import assert from "node:assert/strict";
import { detectType, envToJSON, parseEnv } from "./logic.ts";

const values = (text: string) =>
  Object.fromEntries(parseEnv(text).entries.map((e) => [e.key, e.value]));

test("parses plain KEY=value lines and keeps '=' inside values", () => {
  assert.deepEqual(values("A=1\nB=x=y"), { A: "1", B: "x=y" });
});

test("strips double and single quotes", () => {
  assert.deepEqual(values(`A="hello world"\nB='single quoted'`), {
    A: "hello world",
    B: "single quoted",
  });
});

test("expands escapes only inside double quotes", () => {
  assert.deepEqual(values(`A="a\\nb \\"q\\""\nB='a\\nb'`), { A: 'a\nb "q"', B: "a\\nb" });
});

test("drops the export prefix", () => {
  assert.deepEqual(values("export FOO=bar"), { FOO: "bar" });
});

test("handles CRLF line endings", () => {
  const { entries } = parseEnv("DEBUG=true\r\nPORT=80\r\n");
  assert.deepEqual(entries, [
    { key: "DEBUG", value: "true", type: "boolean" },
    { key: "PORT", value: "80", type: "number" },
  ]);
});

test("removes inline comments from unquoted values but not from quoted ones", () => {
  assert.deepEqual(values(`PORT=3000 # web port\nA="x # y" # note\nURL=http://h/#frag`), {
    PORT: "3000",
    A: "x # y",
    URL: "http://h/#frag",
  });
});

test("ignores indented comments, blank lines and non-assignments", () => {
  assert.deepEqual(values("  # note\n\n   \nnot an assignment\nA=1"), { A: "1" });
});

test("trims whitespace around '='", () => {
  assert.deepEqual(values("KEY = value  "), { KEY: "value" });
});

test("supports multiline double-quoted values", () => {
  assert.deepEqual(values(`K="line1\nline2"\nNEXT=1`), { K: "line1\nline2", NEXT: "1" });
});

test("keeps an unterminated quote literal without swallowing following lines", () => {
  assert.deepEqual(values(`A="open\nB=2`), { A: '"open', B: "2" });
});

test("duplicate keys: last value wins, single entry, reported", () => {
  const result = parseEnv("A=1\nB=2\nA=3");
  assert.deepEqual(result.entries.map((e) => [e.key, e.value]), [
    ["A", "3"],
    ["B", "2"],
  ]);
  assert.deepEqual(result.duplicates, ["A"]);
  assert.equal(envToJSON(result.entries), JSON.stringify({ A: "3", B: "2" }, null, 2));
});

test("detectType", () => {
  assert.equal(detectType("false"), "boolean");
  assert.equal(detectType("-3.5"), "number");
  assert.equal(detectType(""), "string");
  assert.equal(detectType(" "), "string");
  assert.equal(detectType("0x1f"), "string");
  assert.equal(detectType("postgres://user:pass@localhost:5432/db"), "url");
  assert.equal(detectType("httpfoo"), "string");
  assert.equal(detectType("dev@example.com"), "email");
  assert.equal(detectType("a@b"), "string");
});

test("empty value is a string", () => {
  assert.deepEqual(parseEnv("X= ").entries, [{ key: "X", value: "", type: "string" }]);
});
