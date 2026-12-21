export type DiffOp = "eq" | "add" | "del";
export interface DiffRow { op: DiffOp; a?: string; b?: string; la?: number; lb?: number }
export type SideBySideKind = "eq" | "add" | "del" | "change";

export interface SideBySideRow {
  kind: SideBySideKind;
  left?: { line: number; text: string };
  right?: { line: number; text: string };
}

interface DiffAtom {
  op: DiffOp;
  ai?: number;
  bi?: number;
}

export function lineDiff(aText: string, bText: string): DiffRow[] {
  const a = aText.split("\n");
  const b = bText.split("\n");
  const rows: DiffRow[] = [];

  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) {
    rows.push({ op: "eq", a: a[start], b: b[start], la: start + 1, lb: start + 1 });
    start += 1;
  }

  let endA = a.length - 1;
  let endB = b.length - 1;
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA -= 1;
    endB -= 1;
  }

  const aMiddle = a.slice(start, endA + 1);
  const bMiddle = b.slice(start, endB + 1);
  const middle = myersDiff(aMiddle, bMiddle);

  for (const atom of middle) {
    if (atom.op === "eq" && atom.ai !== undefined && atom.bi !== undefined) {
      rows.push({
        op: "eq",
        a: aMiddle[atom.ai],
        b: bMiddle[atom.bi],
        la: start + atom.ai + 1,
        lb: start + atom.bi + 1,
      });
    } else if (atom.op === "del" && atom.ai !== undefined) {
      rows.push({
        op: "del",
        a: aMiddle[atom.ai],
        la: start + atom.ai + 1,
      });
    } else if (atom.op === "add" && atom.bi !== undefined) {
      rows.push({
        op: "add",
        b: bMiddle[atom.bi],
        lb: start + atom.bi + 1,
      });
    }
  }

  // Retained common suffix: a[endA + 1 .. a.length - 1] <-> b[endB + 1 .. b.length - 1].
  // Both suffixes are equal-length by construction of the endA/endB walk, so a
  // single forward pass emits them in document order (oldest line first).
  const suffixLength = a.length - 1 - endA;
  for (let t = 0; t < suffixLength; t += 1) {
    rows.push({
      op: "eq",
      a: a[endA + 1 + t],
      b: b[endB + 1 + t],
      la: endA + t + 2,
      lb: endB + t + 2,
    });
  }

  return rows;
}

function myersDiff(a: string[], b: string[]): DiffAtom[] {
  const n = a.length;
  const m = b.length;

  if (n === 0) return b.map((_, bi) => ({ op: "add", bi }));
  if (m === 0) return a.map((_, ai) => ({ op: "del", ai }));

  const max = n + m;
  const offset = max;
  const v = new Array(2 * max + 1).fill(0);
  const trace: number[][] = [];

  for (let d = 0; d <= max; d += 1) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      const idx = offset + k;
      let x: number;
      if (k === -d || (k !== d && v[idx - 1] < v[idx + 1])) {
        x = v[idx + 1];
      } else {
        x = v[idx - 1] + 1;
      }
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[idx] = x;

      if (x >= n && y >= m) {
        return backtrack(trace, a, b, d, offset);
      }
    }
  }

  return [];
}

function backtrack(
  trace: number[][],
  a: string[],
  b: string[],
  dMax: number,
  offset: number,
): DiffAtom[] {
  const script: DiffAtom[] = [];
  let x = a.length;
  let y = b.length;

  for (let d = dMax; d > 0; d -= 1) {
    const v = trace[d];
    const k = x - y;
    const idx = offset + k;

    const prevK =
      k === -d || (k !== d && v[idx - 1] < v[idx + 1]) ? k + 1 : k - 1;
    const prevX = v[offset + prevK];
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      x -= 1;
      y -= 1;
      script.push({ op: "eq", ai: x, bi: y });
    }

    if (x === prevX) {
      y -= 1;
      script.push({ op: "add", bi: y });
    } else {
      x -= 1;
      script.push({ op: "del", ai: x });
    }
  }

  while (x > 0 && y > 0) {
    x -= 1;
    y -= 1;
    script.push({ op: "eq", ai: x, bi: y });
  }
  while (x > 0) {
    x -= 1;
    script.push({ op: "del", ai: x });
  }
  while (y > 0) {
    y -= 1;
    script.push({ op: "add", bi: y });
  }

  return script.reverse();
}

export function toSideBySideRows(rows: DiffRow[]): SideBySideRow[] {
  const out: SideBySideRow[] = [];
  let i = 0;

  while (i < rows.length) {
    const row = rows[i];
    if (row.op === "eq") {
      if (row.a !== undefined && row.b !== undefined && row.la && row.lb) {
        out.push({
          kind: "eq",
          left: { line: row.la, text: row.a },
          right: { line: row.lb, text: row.b },
        });
      }
      i += 1;
      continue;
    }

    const dels: DiffRow[] = [];
    const adds: DiffRow[] = [];
    while (i < rows.length && rows[i].op !== "eq") {
      if (rows[i].op === "del") dels.push(rows[i]);
      else adds.push(rows[i]);
      i += 1;
    }

    const pairCount = Math.min(dels.length, adds.length);
    for (let p = 0; p < pairCount; p += 1) {
      const del = dels[p];
      const add = adds[p];
      if (del.a !== undefined && add.b !== undefined && del.la && add.lb) {
        out.push({
          kind: "change",
          left: { line: del.la, text: del.a },
          right: { line: add.lb, text: add.b },
        });
      }
    }

    for (let p = pairCount; p < dels.length; p += 1) {
      const del = dels[p];
      if (del.a !== undefined && del.la) {
        out.push({
          kind: "del",
          left: { line: del.la, text: del.a },
        });
      }
    }

    for (let p = pairCount; p < adds.length; p += 1) {
      const add = adds[p];
      if (add.b !== undefined && add.lb) {
        out.push({
          kind: "add",
          right: { line: add.lb, text: add.b },
        });
      }
    }
  }

  return out;
}

/* --------------------------------------------------------------------------------------------
 * Size bound for the diff tool (perf-input-hot-paths F3). Pure, additive and import-free, so
 * the cap decision is testable under `node --test` and costs one linear scan of each text.
 * The algorithm above is untouched by this section.
 * -------------------------------------------------------------------------------------------- */

/** Lines per side above which the diff is not computed at all. Shared by DiffTool + tests. */
export const DIFF_LINE_CAP = 2000;

/**
 * Lines in a text, with the pinned rule that a trailing newline terminates the last line
 * instead of separating another one: "" -> 0, "\n" -> 0, "a\n" -> 1, "a\nb" -> 2,
 * "a\nb\n" -> 2, "a\nb\n\n" -> 3. Single indexOf scan; no split, no intermediate array.
 */
export function countDiffLines(text: string): number {
  const end = text.endsWith("\n") ? text.length - 1 : text.length;
  if (end === 0) return 0;
  let lines = 1;
  for (let i = text.indexOf("\n"); i !== -1 && i < end; i = text.indexOf("\n", i + 1)) {
    lines += 1;
  }
  return lines;
}

/** Cap decision: line counts in, run/skip out. Over cap on EITHER side means skip. */
export function exceedsDiffLineCap(
  aLines: number,
  bLines: number,
  cap: number = DIFF_LINE_CAP,
): boolean {
  return aLines > cap || bLines > cap;
}
