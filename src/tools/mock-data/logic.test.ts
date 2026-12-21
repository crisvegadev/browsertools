import test from "node:test";
import assert from "node:assert/strict";
import { generateRows, rowsToCsv, rowsToSqlInsert } from "./logic.ts";

test("deterministic output for same seed", () => {
  const a = generateRows({
    count: 5,
    seed: "x",
    fields: [{ name: "id", type: "uuid" }, { name: "name", type: "fullName" }],
  });
  const b = generateRows({
    count: 5,
    seed: "x",
    fields: [{ name: "id", type: "uuid" }, { name: "name", type: "fullName" }],
  });
  assert.deepEqual(a, b);
});

test("different seeds produce different output", () => {
  const a = generateRows({ count: 3, seed: "a", fields: [{ name: "n", type: "integer", min: 0, max: 1_000_000 }] });
  const b = generateRows({ count: 3, seed: "b", fields: [{ name: "n", type: "integer", min: 0, max: 1_000_000 }] });
  assert.notDeepEqual(a, b);
});

test("count is clamped", () => {
  assert.equal(generateRows({ count: -5, seed: "s", fields: [{ name: "n", type: "integer" }] }).length, 0);
  assert.equal(generateRows({ count: 99_999, seed: "s", fields: [{ name: "n", type: "integer" }] }).length, 10_000);
});

test("rowsToCsv escapes quotes and commas", () => {
  const csv = rowsToCsv([{ a: 'he "said", "hi"', b: 1 }]);
  assert.ok(csv.includes('"he ""said"", ""hi"""'));
});

test("rowsToSqlInsert quotes properly", () => {
  const sql = rowsToSqlInsert("users", [{ id: 1, name: "it's me" }]);
  assert.ok(sql.includes("INSERT INTO \"users\""));
  assert.ok(sql.includes("'it''s me'"));
});

test("rowIndex is 1-based and monotonic", () => {
  const rows = generateRows({ count: 3, seed: "s", fields: [{ name: "i", type: "rowIndex" }] });
  assert.deepEqual(rows.map((r) => r.i), [1, 2, 3]);
});

test("oneOf picks only from choices", () => {
  const rows = generateRows({
    count: 20,
    seed: "s",
    fields: [{ name: "c", type: "oneOf", choices: ["a", "b"] }],
  });
  for (const r of rows) assert.ok(r.c === "a" || r.c === "b");
});
