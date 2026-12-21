import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { formatSql } from "./logic.ts";

const INDENT = "  "; // SqlFormatterTool's default indentSize is 2.

/**
 * GOLDENS — captured with `node -e` from the VERBATIM extraction of
 * SqlFormatterTool.tsx lines 7-91 (pre-fix, corruption bugs intact) over
 * quoted-string-free statements, at the default indent. Formatting of benign
 * SQL must not drift; only literal corruption is being fixed.
 */
const GOLDEN_STATEMENTS: Array<{ name: string; input: string; golden: string }> = [
  {
    name: "single SELECT",
    input: "SELECT id FROM users",
    golden: "SELECT\n  id\nFROM users",
  },
  {
    name: "multi-column SELECT with comma list",
    input: "SELECT id, name, email FROM users",
    golden: "SELECT\n  id,\n  name,\n  email\nFROM users",
  },
  {
    name: "INSERT ... VALUES",
    input: "INSERT INTO users (id, name, score) VALUES (1, 2, 3)",
    golden: "INSERT INTO users (id,\n  name,\n  score)\nVALUES\n  (1,\n  2,\n  3)",
  },
  {
    name: "UPDATE ... SET ... WHERE",
    input: "UPDATE users SET active = 1, score = 2 WHERE id = 5",
    golden: "UPDATE users\nSET\n  active = 1,\n  score = 2\nWHERE id = 5",
  },
  {
    name: "DELETE FROM",
    input: "DELETE FROM sessions WHERE expired = 1",
    golden: "DELETE FROM sessions\nWHERE expired = 1",
  },
  {
    name: "JOIN with ON",
    input: "SELECT u.id, o.total FROM users u INNER JOIN orders o ON o.user_id = u.id",
    golden:
      "SELECT\n  u.id,\n  o.total\nFROM users u\nINNER JOIN orders o\nON o.user_id = u.id",
  },
  {
    name: "subquery",
    input: "SELECT id FROM users WHERE id IN (SELECT user_id FROM orders WHERE total > 10)",
    golden:
      "SELECT\n  id\nFROM users\nWHERE id IN (\nSELECT\n  user_id\nFROM orders\nWHERE total > 10)",
  },
  {
    name: "CASE / WHEN",
    input: "SELECT CASE WHEN a = 1 THEN b ELSE c END AS flag FROM t",
    golden: "SELECT\n  CASE WHEN a = 1 THEN b ELSE c END AS flag\nFROM t",
  },
  {
    name: "GROUP BY / HAVING / ORDER BY / LIMIT",
    input:
      "SELECT dept, COUNT(id) AS n FROM staff GROUP BY dept HAVING COUNT(id) > 2 ORDER BY dept DESC LIMIT 10",
    golden:
      "SELECT\n  dept,\n  COUNT(id) AS n\nFROM staff\nGROUP BY dept\nHAVING COUNT(id) > 2\nORDER BY dept DESC\nLIMIT 10",
  },
  {
    name: "WITH CTE + UNION ALL",
    input:
      "WITH recent AS (SELECT id FROM logs WHERE ok = 1) SELECT id FROM recent UNION ALL SELECT id FROM archive",
    golden:
      "WITH recent AS (\nSELECT\n  id\nFROM logs\nWHERE ok = 1)\nSELECT\n  id\nFROM recent\nUNION ALL\nSELECT\n  id\nFROM archive",
  },
  {
    name: "chained AND",
    input: "SELECT id FROM users WHERE active = 1 AND created = 2 AND owner = 3",
    golden:
      "SELECT\n  id\nFROM users\nWHERE active = 1\n  AND created = 2\n  AND owner = 3",
  },
  {
    name: "ORDER BY comma list after AND",
    input: "SELECT a, b FROM t WHERE x = 1 AND y = 2 ORDER BY a, b",
    golden: "SELECT\n  a,\n  b\nFROM t\nWHERE x = 1\n  AND y = 2\nORDER BY a,\n  b",
  },
  {
    name: "IS NOT NULL / BETWEEN",
    input: "SELECT name FROM users WHERE email IS NOT NULL AND age BETWEEN 1 AND 99",
    golden:
      "SELECT\n  name\nFROM users\nWHERE email IS NOT NULL\n  AND age BETWEEN 1\n  AND 99",
  },
  {
    name: "function calls with comma args",
    input: "SELECT count(o.id), max(o.total) FROM orders o",
    golden: "SELECT\n  count(o.id),\n  max(o.total)\nFROM orders o",
  },
  {
    name: "ragged comma spacing",
    input: "SELECT a,b ,c FROM t",
    golden: "SELECT\n  a,\n  b ,\n  c\nFROM t",
  },
];

test("benign goldens match the pre-fix verbatim extraction byte-for-byte", () => {
  assert.ok(GOLDEN_STATEMENTS.length >= 8, "benign corpus must cover >= 8 statements");
  for (const { name, input, golden } of GOLDEN_STATEMENTS) {
    assert.equal(formatSql(input, INDENT), golden, `golden drift for ${name}`);
  }
});

test("indent setting only changes continuation indentation", () => {
  for (const { name, input } of GOLDEN_STATEMENTS) {
    const two = formatSql(input, "  ").split("\n");
    const four = formatSql(input, "    ").split("\n");
    assert.equal(two.length, four.length, `line count changed for ${name}`);
    for (let i = 0; i < two.length; i += 1) {
      assert.equal(two[i].trim(), four[i].trim(), `content changed for ${name} line ${i}`);
      const lead = (line: string) => line.length - line.trimStart().length;
      if (lead(two[i]) > 0) {
        assert.equal(lead(four[i]), lead(two[i]) + 2, `indent scaling broke for ${name} line ${i}`);
      }
    }
  }
});

// --- F1 corruption corpus (red-first against the verbatim extraction) ---------

test("F1: keyword inside a literal is never upper-cased or torn across lines", () => {
  const input = "SELECT 'from here' FROM t";
  const output = formatSql(input, INDENT);
  assert.ok(
    output.includes("'from here'"),
    `literal must stay byte-exact inside one token, got ${JSON.stringify(output)}`,
  );
  assert.ok(output.includes("FROM t"), `real keyword must normalize, got ${JSON.stringify(output)}`);
});

test("F1: a keyword fragment inside a literal creates no line break", () => {
  const input = "SELECT 'FAST' AS x FROM t";
  const output = formatSql(input, INDENT);
  assert.ok(
    output.includes("'FAST'"),
    `'FAST' must stay one unbroken token, got ${JSON.stringify(output)}`,
  );
  assert.ok(
    output.split("\n").some((line) => line.includes("'FAST'")),
    `literal must sit whole on one line, got ${JSON.stringify(output)}`,
  );
  assert.ok(
    !output.includes("'F AS T'"),
    `the AS keyword fragment inside FAST must not be split out, got ${JSON.stringify(output)}`,
  );
});

test("F1: a comma inside a literal is data and never breaks the line", () => {
  const input = "SELECT 'a,b' FROM t";
  const output = formatSql(input, INDENT);
  assert.ok(
    output.includes("'a,b'"),
    `literal must keep its comma byte-exact, got ${JSON.stringify(output)}`,
  );
  assert.ok(
    !output.split("\n").some((line) => line.trim() === "b'"),
    `no line may consist of only b', got ${JSON.stringify(output)}`,
  );
});

test("F1: SQL quote doubling stays one literal, byte-exact", () => {
  const input = "SELECT 'it''s from here' AS x FROM t";
  const output = formatSql(input, INDENT);
  assert.ok(
    output.includes("'it''s from here'"),
    `doubled literal must stay intact on one line, got ${JSON.stringify(output)}`,
  );
  assert.equal(
    output.split("it''s").length - 1,
    1,
    `it''s must appear exactly once, got ${JSON.stringify(output)}`,
  );
  assert.ok(!output.includes("it's"), `doubling must never collapse to it's, got ${JSON.stringify(output)}`);
});

test("F1: quoted identifier keeps its authored case", () => {
  const input = 'SELECT "MyCol" FROM t';
  const output = formatSql(input, INDENT);
  assert.ok(output.includes('"MyCol"'), `got ${JSON.stringify(output)}`);
  assert.ok(!output.includes('"MYCOL"'), `got ${JSON.stringify(output)}`);
  assert.ok(!output.includes('"mycol"'), `got ${JSON.stringify(output)}`);
});

// --- reassembly / triangulation ----------------------------------------------

test("comma lists outside literals still break per line, in order", () => {
  const input = "SELECT a, b, 'c,d', e FROM t";
  const output = formatSql(input, INDENT);
  const lines = output.split("\n");
  assert.ok(output.includes("'c,d'"), `got ${JSON.stringify(output)}`);
  const indexOf = (needle: string) => lines.findIndex((l) => l.includes(needle));
  const positions = ["a,", "b,", "'c,d',", "e"].map(indexOf);
  assert.ok(
    positions.every((p) => p >= 0),
    `every column must appear on its own line, got ${JSON.stringify(output)}`,
  );
  assert.deepEqual(
    positions,
    [...positions].sort((x, y) => x - y),
    `source order must be preserved, got ${JSON.stringify(output)}`,
  );
});

test("literals glued to code keep their adjacency", () => {
  const input = "SELECT count('a'), f(1,2) FROM t WHERE x = 'y'";
  const output = formatSql(input, INDENT);
  assert.ok(output.includes("count('a')"), `got ${JSON.stringify(output)}`);
  assert.ok(output.includes("x = 'y'"), `got ${JSON.stringify(output)}`);
  assert.ok(output.includes("'y'"), `got ${JSON.stringify(output)}`);
});

test("three interleaved literals appear once each, in source order", () => {
  const input = "SELECT 'one', a, 'two' FROM t WHERE b = 'three'";
  const output = formatSql(input, INDENT);
  for (const literal of ["'one'", "'two'", "'three'"]) {
    assert.equal(
      output.split(literal).length - 1,
      1,
      `${literal} must appear exactly once, got ${JSON.stringify(output)}`,
    );
  }
  const firsts = ["'one'", "'two'", "'three'"].map((l) => output.indexOf(l));
  assert.deepEqual(firsts, [...firsts].sort((a, b) => a - b), `order broken: ${output}`);
});

test("whitespace runs inside a literal survive byte-exact", () => {
  const input = "SELECT 'line1  line2\n  tab\tend' FROM t";
  const output = formatSql(input, INDENT);
  assert.ok(
    output.includes("'line1  line2\n  tab\tend'"),
    `literal whitespace must survive, got ${JSON.stringify(output)}`,
  );
});

test("unterminated literal degrades safely and never throws", () => {
  const output = formatSql("SELECT 'abc", INDENT);
  assert.ok(output.includes("'abc"), `got ${JSON.stringify(output)}`);
  assert.equal(formatSql("SELECT * FROM t WHERE x = 'abc", INDENT).includes("'abc"), true);
});

test("empty and whitespace-only input return empty output without throwing", () => {
  assert.equal(formatSql("", INDENT), "");
  assert.equal(formatSql("   \n\t ", INDENT), "");
});

test("the tool's default sample formats with its literal preserved", () => {
  const input =
    "SELECT u.id, u.name, count(o.id) AS orders FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.active = true AND u.created_at > '2024-01-01' GROUP BY u.id, u.name ORDER BY orders DESC LIMIT 10";
  const output = formatSql(input, INDENT);
  assert.ok(output.includes("'2024-01-01'"), `got ${JSON.stringify(output)}`);
  assert.ok(output.includes("LEFT JOIN orders o"), `got ${JSON.stringify(output)}`);
  assert.ok(output.includes("SELECT\n  u.id,\n  u.name,"), `got ${JSON.stringify(output)}`);
});

test("logic.ts stays pure: only quoted-segments and builtins", () => {
  const source = readFileSync(fileURLToPath(new URL("./logic.ts", import.meta.url)), "utf8");
  const specifiers = [...source.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(
    specifiers.filter((s) => !s.startsWith("../shared/quoted-segments")),
    [],
    `unexpected imports in sql-formatter logic.ts: ${JSON.stringify(specifiers)}`,
  );
  for (const forbidden of ["react", "next-intl", "next/", "useTranslations", "document", "window"]) {
    assert.ok(!source.includes(forbidden), `logic.ts must not reference ${forbidden}`);
  }
});
