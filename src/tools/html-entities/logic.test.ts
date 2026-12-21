import test from "node:test";
import assert from "node:assert/strict";
import { decodeHtmlEntities, encodeHtmlEntities } from "./logic.ts";

// Frozen policy from specs/html-entities: 0 < cp <= 0x10FFFF and no lone
// surrogate. Re-expressed here so the suite pins the rule itself — including
// `cp > 0`, which is why `&#0;` must degrade instead of rendering NUL.
const isValidCodePoint = (cp: number): boolean =>
  Number.isInteger(cp) && cp > 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff);

/** A throw is captured as text so one table probe can report every bad row. */
function decodeCaptured(input: string): string {
  try {
    return decodeHtmlEntities(input);
  } catch (error) {
    return `THREW ${(error as Error).name}: ${(error as Error).message}`;
  }
}

test("out-of-range hex codepoint renders its own source text", () => {
  assert.equal(decodeHtmlEntities("&#x110000;"), "&#x110000;");
});
test("out-of-range decimal codepoint renders its own source text", () => {
  assert.equal(decodeHtmlEntities("&#1114112;"), "&#1114112;");
});
test("hex and decimal apply one consistent policy to the same value", () => {
  const rows = [
    { src: "&#x10FFFF;", cp: 0x10ffff }, { src: "&#1114111;", cp: 1114111 },
    { src: "&#x110000;", cp: 0x110000 }, { src: "&#1114112;", cp: 1114112 },
    { src: "&#xD800;", cp: 0xd800 }, { src: "&#55296;", cp: 55296 },
    { src: "&#0;", cp: 0 }, { src: "&#65;", cp: 65 },
  ];
  assert.deepEqual(
    rows.map((row) => decodeCaptured(row.src)),
    rows.map((row) => (isValidCodePoint(row.cp) ? String.fromCodePoint(row.cp) : row.src)),
  );
});
test("astral boundary decodes — the guard must not clip the valid range", () => {
  assert.equal(decodeHtmlEntities("&#x10FFFF;"), "\u{10FFFF}");
  assert.equal(decodeHtmlEntities("&#x10000;"), "\u{10000}");
  assert.equal(decodeHtmlEntities("&#65;"), "A");
});
test("surrogate-range entities degrade like out-of-range ones", () => {
  assert.equal(decodeHtmlEntities("&#xD800;"), "&#xD800;");
  assert.equal(decodeHtmlEntities("&#xDFFF;"), "&#xDFFF;");
});
test("malformed numeric entities each emit their own source text", () => {
  const malformed = ["&#;", "&#x;", "&#xZZ;", "&#-1;", "&#0;", "&#99999999999999999999;"];
  assert.deepEqual(malformed.map((src) => decodeCaptured(src)), malformed);
});
test("mixed valid and invalid input is fully preserved", () => {
  assert.equal(decodeHtmlEntities("A&#x110000;B&amp;C"), "A&#x110000;B&C");
});
test("named-entity behavior is unchanged", () => {
  assert.equal(decodeHtmlEntities("&amp;"), "&");
  assert.equal(decodeHtmlEntities("&hellip;"), "…");
  assert.equal(decodeHtmlEntities("&notanentity;"), "&notanentity;");
});
test("a lone surrogate character in plain text passes through untouched", () => {
  const lone = `x\uD800y`;
  assert.equal(decodeHtmlEntities(lone), lone);
});
test("round trip: decode(encode(x)) === x for benign input, both encode modes", () => {
  const corpus = [
    "", "plain text", `punctuation: !@#$%^&*()_+-={}[]|\\:;"',.<>?/`, `markup: <a href="x">&'</a>`,
    "ãéíñü — ¿Está bien?", "中文／日本語？", "𝄞 and 😀",
    "&#65; and &#x1F600; stay literal", "&amp; &hellip; &nbsp;",
  ];
  for (const entry of corpus) {
    assert.equal(decodeHtmlEntities(encodeHtmlEntities(entry)), entry, entry);
    assert.equal(decodeHtmlEntities(encodeHtmlEntities(entry, true)), entry, entry);
  }
});
test("hostile corpus never throws and never loses the input wholesale", () => {
  const hostile = [
    "", "&#x110000;&#x110000;", "&amp;#x110000;", "&#XD800;&#XD800;&#0;",
    "&#99999999999999999999;".repeat(3), "😀😀😀", "&#123", "&&&&;;&;", "&#x0000000000000041;Z",
  ];
  for (const entry of hostile) {
    const result = decodeCaptured(entry);
    assert.equal(result.startsWith("THREW"), false, entry);
    assert.equal(typeof result, "string", entry);
    if (entry.length > 0) assert.ok(result.length > 0, entry);
  }
});
