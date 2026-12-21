import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { segment, type Segment } from "./quoted-segments.ts";

/**
 * Contract under test (specs/quoted-segments/spec.md):
 *   segment(input, options?: { dialect?: "sql" }): Segment[]
 *   Segment = { type: "code" | "string"; text: string }
 */

function typesOf(segments: Segment[]): string[] {
  return segments.map((s) => s.type);
}

/** Every fixture must satisfy the total / ordered / lossless invariants. */
function assertInvariants(input: string, segments: Segment[], label: string) {
  assert.ok(segments.length > 0, `${label}: result must be non-empty`);
  for (const s of segments) {
    assert.ok(
      s.type === "code" || s.type === "string",
      `${label}: unexpected segment type ${JSON.stringify(s.type)}`,
    );
  }
  assert.equal(
    segments.map((s) => s.text).join(""),
    input,
    `${label}: concatenation must reproduce the input byte-for-byte`,
  );
  for (let i = 1; i < segments.length; i += 1) {
    assert.notEqual(
      segments[i - 1].type,
      segments[i].type,
      `${label}: adjacent segments ${i - 1}/${i} must not share a type`,
    );
  }
}

const ROUND_TRIP_FIXTURES: string[] = [
  "",
  "SELECT 1",
  "SELECT 'a' , x , \"b c\"",
  "''",
  '""',
  "'a'\"b\"",
  "a[x=''], b[x='y'] { color: red }",
  "SELECT 'it''s' FROM t",
  "'it\\'s here'",
  "'a\\\\' + \"tail\"",
  "SELECT * FROM t WHERE x = 'abc",
  "p { content: \"a  b\" }",
  "/* don't minify this */ a { color: red }",
  "@media (min-width: 600px) { .a::after { content: \"/* x */\" } }",
];

test("empty input returns exactly one empty code segment", () => {
  assert.deepEqual(segment(""), [{ type: "code", text: "" }]);
});

test("input with no quote characters is one code segment", () => {
  const input = "SELECT a, b FROM t WHERE x = 1 ORDER BY b";
  assert.deepEqual(segment(input), [{ type: "code", text: input }]);
});

test("mixed single and double quotes: code,string,code,string", () => {
  const input = `SELECT 'a' , x , "b c"`;
  const segments = segment(input);
  assert.deepEqual(typesOf(segments), ["code", "string", "code", "string"]);
  assert.deepEqual(
    segments.filter((s) => s.type === "string").map((s) => s.text),
    ["'a'", '"b c"'],
  );
  assertInvariants(input, segments, "mixed quotes");
});

test("empty literal is a string segment containing both quote bytes", () => {
  const input = "SELECT '' , x";
  const segments = segment(input);
  assert.deepEqual(segments, [
    { type: "code", text: "SELECT " },
    { type: "string", text: "''" },
    { type: "code", text: " , x" },
  ]);
});

test("adjacent literals never produce two adjacent string segments", () => {
  const input = `x = 'a'"b" , 'c'`;
  const segments = segment(input);
  assert.deepEqual(segments, [
    { type: "code", text: "x = " },
    { type: "string", text: `'a'"b"` },
    { type: "code", text: " , " },
    { type: "string", text: "'c'" },
  ]);
  assertInvariants(input, segments, "adjacent literals");
});

test("backslash-escaped quote does not close the string", () => {
  const input = "'it\\'s here'";
  assert.deepEqual(segment(input), [{ type: "string", text: "'it\\'s here'" }]);
  assertInvariants(input, segment(input), "escaped quote");
});

test("doubled backslash consumes itself so the next quote closes", () => {
  const input = `'a\\\\' + "tail"`;
  const segments = segment(input);
  assert.deepEqual(segments, [
    { type: "string", text: "'a\\\\'" },
    { type: "code", text: " + " },
    { type: "string", text: '"tail"' },
  ]);
  assertInvariants(input, segments, "escaped backslash boundary");
});

test("a backslash outside quotes is ordinary code text", () => {
  const input = "C:\\temp\\'a'";
  assert.deepEqual(segment(input), [
    { type: "code", text: "C:\\temp\\" },
    { type: "string", text: "'a'" },
  ]);
});

test("unterminated single quote is one trailing string segment to EOF", () => {
  const input = "SELECT * FROM t WHERE x = 'abc";
  const segments = segment(input);
  assert.deepEqual(segments, [
    { type: "code", text: "SELECT * FROM t WHERE x = " },
    { type: "string", text: "'abc" },
  ]);
  assertInvariants(input, segments, "unterminated single quote");
});

test("unterminated double quote is one trailing string segment to EOF", () => {
  const input = 'SELECT "abc';
  assert.deepEqual(segment(input), [
    { type: "code", text: "SELECT " },
    { type: "string", text: '"abc' },
  ]);
});

test("an unterminated quote never exposes following bytes as code", () => {
  const inputs = [
    "SELECT 'a FROM t WHERE b = 'c AND d = 'e",
    'a "b { color: red }',
    "tail after quote '",
    "p { content: \"oops }",
  ];
  for (const input of inputs) {
    const segments = segment(input);
    const last = segments[segments.length - 1];
    assert.equal(last.type, "string", `final segment must be string: ${input}`);
    assert.match(
      last.text,
      /^['"]/,
      `the trailing string must start at its opening quote: ${input}`,
    );
    for (const s of segments) {
      if (s.type === "code") {
        assert.ok(
          !/["']/.test(s.text),
          `a code segment may never hold quote bytes (they would be rewritten): ${JSON.stringify(s.text)}`,
        );
      }
    }
    assertInvariants(input, segments, `unterminated ${JSON.stringify(input)}`);
  }
});

test("dialect sql keeps a doubled quote inside one literal", () => {
  const input = "SELECT 'it''s' FROM t";
  const segments = segment(input, { dialect: "sql" });
  assert.deepEqual(segments, [
    { type: "code", text: "SELECT " },
    { type: "string", text: "'it''s'" },
    { type: "code", text: " FROM t" },
  ]);
  assertInvariants(input, segments, "sql doubling");
});

test("neutral dialect still round-trips a doubled quote", () => {
  const input = "SELECT 'it''s' FROM t";
  const segments = segment(input);
  assertInvariants(input, segments, "neutral doubling");
  assert.equal(
    segments.filter((s) => s.type === "string").map((s) => s.text).join(""),
    "'it''s'",
  );
});

test("sql doubling composes with the unterminated policy", () => {
  const input = "'it''s broken";
  assert.deepEqual(segment(input, { dialect: "sql" }), [
    { type: "string", text: "'it''s broken" },
  ]);
});

test("css must not inherit the sql flag: structural bytes stay code", () => {
  const input = "a[x=''], b[x='y'] { color: red }";
  const neutral = segment(input);
  assert.deepEqual(typesOf(neutral), ["code", "string", "code", "string", "code"]);
  assert.deepEqual(
    neutral.filter((s) => s.type === "code").map((s) => s.text),
    ["a[x=", "], b[x=", "] { color: red }"],
  );
  assertInvariants(input, neutral, "neutral css");

  // Empty adjacent literals are legal CSS code separators; a naive "'' is an
  // escape" rule applied to CSS would let a literal swallow live selectors.
  const cssQuotes = "p { content: '' } q::after { content: '' }";
  const parts = segment(cssQuotes);
  const codeText = parts.filter((s) => s.type === "code").map((s) => s.text).join("");
  assert.equal((codeText.match(/[{\}]/g) ?? []).length, 4, "every css brace must remain code");
  assert.equal((codeText.match(/p |q::after/g) ?? []).length, 2, "selectors must remain code");
  assertInvariants(cssQuotes, parts, "adjacent empty css literals");
});

test("the sql flag never moves bytes between the code and string partitions", () => {
  // Doubling is an internal-boundary policy: it must never turn data into code
  // (corruption) nor code into data (dead formatting). Probed over adversarial
  // quote/escape soup, not just curated fixtures.
  const alphabet = ["a", "b", " ", "'", "\\\\", "\\\\", "\\\\", "\\\\", "\\\\", "b", "'", "'", "'", "b"];
  const partition = (segments: Segment[]) =>
    JSON.stringify(["code", "string"].map((t) => segments.filter((s) => s.type === t).map((s) => s.text).join("")));
  let probe = 1;
  for (let length = 4; length <= 12; length += 1) {
    for (let round = 0; round < 400; round += 1) {
      let input = "";
      for (let i = 0; i < length; i += 1) {
        // xorshift-ish deterministic pick so failures are reproducible
        probe ^= (probe << 13); probe ^= (probe >>> 17); probe ^= (probe << 5);
        input += alphabet[Math.abs(probe) % alphabet.length];
      }
      assert.equal(
        partition(segment(input, { dialect: "sql" })),
        partition(segment(input)),
        `dialect flag changed the partition for ${JSON.stringify(input)}`,
      );
      assertInvariants(input, segment(input), `probe ${JSON.stringify(input)}`);
    }
  }
});

test("sql flag does not change double-quote handling", () => {
  const input = `SELECT "a" FROM "t" WHERE "b c" = 1`;
  assert.deepEqual(segment(input, { dialect: "sql" }), segment(input));
  assert.deepEqual(typesOf(segment(input)), [
    "code",
    "string",
    "code",
    "string",
    "code",
    "string",
    "code",
  ]);
  assertInvariants(input, segment(input, { dialect: "sql" }), "double quotes");
});

test("sql flag does not change quote-free input", () => {
  const input = "body { margin: 0; padding: 0 }";
  assert.deepEqual(segment(input, { dialect: "sql" }), [{ type: "code", text: input }]);
});

test("round-trip and adjacency invariants hold for every fixture, both dialects", () => {
  for (const input of ROUND_TRIP_FIXTURES) {
    assertInvariants(input, segment(input), `neutral ${JSON.stringify(input)}`);
    assertInvariants(input, segment(input, { dialect: "sql" }), `sql ${JSON.stringify(input)}`);
  }
});

test("segment() is deterministic for the same input and options", () => {
  const input = "SELECT 'a,b' , \"x\" FROM t WHERE c = 'd";
  assert.deepEqual(segment(input), segment(input));
  assert.deepEqual(segment(input, { dialect: "sql" }), segment(input, { dialect: "sql" }));
});

test("a 200 KB adversarial input segments in a single linear pass", () => {
  const chunk = "SELECT 'a\\'b''c' , \"d e\" FROM t /* not a comment */ WHERE x = 'y\n";
  const input = chunk.repeat(Math.ceil(220_000 / chunk.length));
  assert.ok(input.length >= 200_000, `fixture must be >= 200 KB, got ${input.length}`);
  const started = Date.now();
  const segments = segment(input, { dialect: "sql" });
  const elapsedMs = Date.now() - started;
  assertInvariants(input, segments, "200 KB adversarial");
  assert.ok(
    segments.some((s) => s.type === "string"),
    "adversarial fixture must actually open string segments",
  );
  // Linear pass: even a slow CI finishes this in well under a second.
  assert.ok(elapsedMs < 5_000, `segmentation took ${elapsedMs}ms — not linear`);
});

test("the module is pure: no imports and no DOM/React/Next references", () => {
  const source = readFileSync(fileURLToPath(new URL("./quoted-segments.ts", import.meta.url)), "utf8");
  assert.deepEqual(
    source.match(/^\s*import[\s\S]*?;$/gm) ?? [],
    [],
    "quoted-segments.ts must not import anything",
  );
  for (const forbidden of ["from \"react\"", "next-intl", "next/", "document", "window", "require("]) {
    assert.ok(!source.includes(forbidden), `quoted-segments.ts must not reference ${forbidden}`);
  }
  // Module-level mutable state would show up as a top-level `let`/`var`.
  assert.ok(!/^let\s|^var\s/m.test(source), "quoted-segments.ts must hold no module-level mutable state");
});
