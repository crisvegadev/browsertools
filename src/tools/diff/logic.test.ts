import test from "node:test";
import assert from "node:assert/strict";
import { lineDiff, toSideBySideRows, type DiffRow } from "./logic.ts";
import { DIFF_LINE_CAP, countDiffLines, exceedsDiffLineCap } from "./logic.ts";

function rebuildFromDiff(rows: ReturnType<typeof lineDiff>) {
  const left = rows
    .filter((r) => r.op !== "add")
    .map((r) => r.a ?? "")
    .join("\n");
  const right = rows
    .filter((r) => r.op !== "del")
    .map((r) => r.b ?? "")
    .join("\n");
  return { left, right };
}

test("lineDiff reconstructs both inputs exactly", () => {
  const a = "alpha\nbeta\ngamma\ndelta";
  const b = "alpha\nBETA\ngamma\ndelta\nomega";
  const rows = lineDiff(a, b);
  const rebuilt = rebuildFromDiff(rows);

  assert.equal(rebuilt.left, a);
  assert.equal(rebuilt.right, b);
});

test("lineDiff handles repeated lines deterministically", () => {
  const a = "a\na\na\nb\na";
  const b = "a\na\nb\na\na";
  const rows = lineDiff(a, b);
  const rebuilt = rebuildFromDiff(rows);

  assert.equal(rebuilt.left, a);
  assert.equal(rebuilt.right, b);
});

test("toSideBySideRows pairs replace blocks as changes", () => {
  const rows = lineDiff("line 1\nline 2\nline 3", "line 1\nLINE 2\nline 3");
  const side = toSideBySideRows(rows);
  const changed = side.find((r) => r.kind === "change");

  assert.ok(changed);
  assert.equal(changed?.left?.text, "line 2");
  assert.equal(changed?.right?.text, "LINE 2");
});

test("lineDiff supports empty input", () => {
  const rows = lineDiff("", "new line");
  assert.equal(rows.length, 2);
  assert.equal(rows[0].op, "del");
  assert.equal(rows[1].op, "add");
});

// ---------------------------------------------------------------------------
// Ordering regression corpus — fix-diff-trailing-order-and-md-xss (BUG-1).
// lineDiff must emit prefix, middle and trailing-common rows in strict
// document order, with la/lb strictly increasing per side.
// The four tests above keep their original assertion bodies untouched.
// ---------------------------------------------------------------------------

function assertLineNumbersStrictlyIncrease(rows: DiffRow[]): void {
  let prevLa = 0;
  let prevLb = 0;
  for (const row of rows) {
    if (row.la !== undefined) {
      assert.ok(row.la > prevLa, `la decreased at ${row.la} (rows: ${JSON.stringify(rows)})`);
    }
    if (row.lb !== undefined) {
      assert.ok(row.lb > prevLb, `lb decreased at ${row.lb} (rows: ${JSON.stringify(rows)})`);
    }
    prevLa = row.la ?? prevLa;
    prevLb = row.lb ?? prevLb;
  }
}

function runDiff(aText: string, bText: string): DiffRow[] {
  const rows = lineDiff(aText, bText);
  assertLineNumbersStrictlyIncrease(rows);
  return rows;
}

const DIFF_CORPUS: ReadonlyArray<{ name: string; a: string; b: string }> = [
  { name: "reconstruction", a: "alpha\nbeta\ngamma\ndelta", b: "alpha\nBETA\ngamma\ndelta\nomega" },
  { name: "repeated lines", a: "a\na\na\nb\na", b: "a\na\nb\na\na" },
  { name: "middle-only change", a: "line 1\nline 2\nline 3", b: "line 1\nLINE 2\nline 3" },
  { name: "empty input", a: "", b: "new line" },
  { name: "identical texts", a: "a\nb\nc", b: "a\nb\nc" },
  { name: "two-line suffix", a: "h\nb\nc", b: "g\nb\nc" },
  { name: "three-line suffix", a: "m\nx\ny\nz", b: "n\nx\ny\nz" },
  { name: "three segments", a: "p\nh\nb\nc", b: "p\ng\nb\nc" },
  { name: "one-line suffix", a: "h\nb", b: "g\nb" },
  { name: "no shared suffix", a: "h\nb", b: "g\nc" },
];

test("corpus: la and lb increase strictly for every diff fixture", () => {
  assert.ok(DIFF_CORPUS.length >= 8, "corpus must cover every documented segment case");
  for (const fixture of DIFF_CORPUS) {
    const rows = lineDiff(fixture.a, fixture.b);
    assert.ok(rows.length > 0, `${fixture.name} produced no rows`);
    assertLineNumbersStrictlyIncrease(rows);
  }
});

test("corpus: ordered rows still reconstruct both sides for every fixture", () => {
  for (const fixture of DIFF_CORPUS) {
    const rebuilt = rebuildFromDiff(lineDiff(fixture.a, fixture.b));
    assert.equal(rebuilt.left, fixture.a, `${fixture.name} a-side reconstruction`);
    assert.equal(rebuilt.right, fixture.b, `${fixture.name} b-side reconstruction`);
  }
});

test("BUG-1 red: diverging middle emits the shared two-line suffix oldest-first", () => {
  const rows = runDiff("h\nb\nc", "g\nb\nc");

  assert.deepEqual(rows, [
    { op: "del", a: "h", la: 1 },
    { op: "add", b: "g", lb: 1 },
    { op: "eq", a: "b", b: "b", la: 2, lb: 2 },
    { op: "eq", a: "c", b: "c", la: 3, lb: 3 },
  ]);
});

test("BUG-1 red: shared three-line trailing suffix keeps x, y, z order", () => {
  const rows = runDiff("m\nx\ny\nz", "n\nx\ny\nz");

  assert.deepEqual(rows, [
    { op: "del", a: "m", la: 1 },
    { op: "add", b: "n", lb: 1 },
    { op: "eq", a: "x", b: "x", la: 2, lb: 2 },
    { op: "eq", a: "y", b: "y", la: 3, lb: 3 },
    { op: "eq", a: "z", b: "z", la: 4, lb: 4 },
  ]);
});

test("order pin: identical texts emit eq rows in document order", () => {
  const rows = runDiff("a\nb\nc", "a\nb\nc");

  assert.deepEqual(rows, [
    { op: "eq", a: "a", b: "a", la: 1, lb: 1 },
    { op: "eq", a: "b", b: "b", la: 2, lb: 2 },
    { op: "eq", a: "c", b: "c", la: 3, lb: 3 },
  ]);
});

test("one-line shared suffix and no shared suffix stay in document order", () => {
  assert.deepEqual(runDiff("h\nb", "g\nb"), [
    { op: "del", a: "h", la: 1 },
    { op: "add", b: "g", lb: 1 },
    { op: "eq", a: "b", b: "b", la: 2, lb: 2 },
  ]);

  assert.deepEqual(runDiff("h\nb", "g\nc"), [
    { op: "del", a: "h", la: 1 },
    { op: "del", a: "b", la: 2 },
    { op: "add", b: "g", lb: 1 },
    { op: "add", b: "c", lb: 2 },
  ]);
});

test("TRIANGULATE: prefix, middle and trailing segments use one ordering each", () => {
  const rows = runDiff("p\nh\nb\nc", "p\ng\nb\nc");

  assert.deepEqual(rows, [
    { op: "eq", a: "p", b: "p", la: 1, lb: 1 },
    { op: "del", a: "h", la: 2 },
    { op: "add", b: "g", lb: 2 },
    { op: "eq", a: "b", b: "b", la: 3, lb: 3 },
    { op: "eq", a: "c", b: "c", la: 4, lb: 4 },
  ]);
});

test("TRIANGULATE: middle-only change keeps its pre-fix row order", () => {
  const rows = runDiff("line 1\nline 2\nline 3", "line 1\nLINE 2\nline 3");

  assert.deepEqual(rows, [
    { op: "eq", a: "line 1", b: "line 1", la: 1, lb: 1 },
    { op: "del", a: "line 2", la: 2 },
    { op: "add", b: "LINE 2", lb: 2 },
    { op: "eq", a: "line 3", b: "line 3", la: 3, lb: 3 },
  ]);
});

test("TRIANGULATE: reconstruction equality and repeat-run determinism pins", () => {
  const a = "alpha\nbeta\ngamma\ndelta";
  const b = "alpha\nBETA\ngamma\ndelta\nomega";
  const rows = runDiff(a, b);

  assert.deepEqual(rows, [
    { op: "eq", a: "alpha", b: "alpha", la: 1, lb: 1 },
    { op: "del", a: "beta", la: 2 },
    { op: "add", b: "BETA", lb: 2 },
    { op: "eq", a: "gamma", b: "gamma", la: 3, lb: 3 },
    { op: "eq", a: "delta", b: "delta", la: 4, lb: 4 },
    { op: "add", b: "omega", lb: 5 },
  ]);

  const rebuilt = rebuildFromDiff(rows);
  assert.equal(rebuilt.left, a);
  assert.equal(rebuilt.right, b);
  assert.deepEqual(lineDiff(a, b), rows);

  const repeated = runDiff("a\na\na\nb\na", "a\na\nb\na\na");
  assert.deepEqual(lineDiff("a\na\na\nb\na", "a\na\nb\na\na"), repeated);
});

test("BUG-1 red: toSideBySideRows mirrors the corrected trailing suffix order", () => {
  const side = toSideBySideRows(runDiff("h\nb\nc", "g\nb\nc"));

  assert.deepEqual(side, [
    { kind: "change", left: { line: 1, text: "h" }, right: { line: 1, text: "g" } },
    { kind: "eq", left: { line: 2, text: "b" }, right: { line: 2, text: "b" } },
    { kind: "eq", left: { line: 3, text: "c" }, right: { line: 3, text: "c" } },
  ]);
});

test("side-by-side keeps three-segment order and single change pairing", () => {
  assert.deepEqual(toSideBySideRows(runDiff("p\nh\nb\nc", "p\ng\nb\nc")), [
    { kind: "eq", left: { line: 1, text: "p" }, right: { line: 1, text: "p" } },
    { kind: "change", left: { line: 2, text: "h" }, right: { line: 2, text: "g" } },
    { kind: "eq", left: { line: 3, text: "b" }, right: { line: 3, text: "b" } },
    { kind: "eq", left: { line: 4, text: "c" }, right: { line: 4, text: "c" } },
  ]);

  const replaceOnly = toSideBySideRows(runDiff("line 1\nline 2\nline 3", "line 1\nLINE 2\nline 3"));
  assert.equal(replaceOnly.filter((row) => row.kind === "change").length, 1);
});

test("empty input keeps its del-then-add shape", () => {
  const rows = runDiff("", "new line");

  assert.deepEqual(rows, [
    { op: "del", a: "", la: 1 },
    { op: "add", b: "new line", lb: 1 },
  ]);
});

// --- perf-input-hot-paths F3: the pure cap decision. Additive only; every assertion above
// is byte-identical to the pre-change suite (the canary that under-cap diff output is stable).

test("countDiffLines: pinned newline rule — a trailing newline terminates, it is not a separator", () => {
  const cases: [string, number][] = [
    ["", 0],
    ["\n", 0],
    ["a\n", 1],
    ["a\nb", 2],
    ["a\nb\n", 2],
    ["a\nb\n\n", 3],
  ];
  for (const [text, lines] of cases) {
    assert.equal(countDiffLines(text), lines, JSON.stringify(text));
  }
  assert.equal(countDiffLines("line\n".repeat(5_000)), 5_000);
  assert.equal(countDiffLines("no trailing\nnewline here"), 2);
});

test("exceedsDiffLineCap: line counts in, run/skip out, inclusive at the cap", () => {
  assert.equal(DIFF_LINE_CAP, 2_000);
  assert.equal(exceedsDiffLineCap(DIFF_LINE_CAP, DIFF_LINE_CAP), false, "2 000/2 000 diffs");
  assert.equal(exceedsDiffLineCap(DIFF_LINE_CAP + 1, 5), true, "one line over on A skips");
  assert.equal(exceedsDiffLineCap(5, DIFF_LINE_CAP + 1), true, "one line over on B skips");
  assert.equal(exceedsDiffLineCap(0, 0), false, "empty sides are never over cap");
  assert.equal(exceedsDiffLineCap(5, 5, 5), false, "custom cap is inclusive too");
  assert.equal(exceedsDiffLineCap(6, 5, 5), true, "custom cap exceeded");
});

test("canary: an under-cap pair is still within cap and diffs exactly as before", () => {
  const a = "alpha\nbeta\ngamma";
  const b = "alpha\nBETA\ngamma";
  assert.equal(exceedsDiffLineCap(countDiffLines(a), countDiffLines(b)), false);
  assert.deepEqual(runDiff(a, b), [
    { op: "eq", a: "alpha", b: "alpha", la: 1, lb: 1 },
    { op: "del", a: "beta", la: 2 },
    { op: "add", b: "BETA", lb: 2 },
    { op: "eq", a: "gamma", b: "gamma", la: 3, lb: 3 },
  ]);
});
