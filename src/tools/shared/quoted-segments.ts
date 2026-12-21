/**
 * Quote-aware segmentation shared by whole-input text transforms
 * (sql-formatter, css-minifier).
 *
 * Contract (`openspec/changes/fix-parser-correctness/specs/quoted-segments`):
 * the result is non-empty, ordered and lossless — concatenating `text` in order
 * reproduces the input byte-for-byte — and no two adjacent segments share a
 * `type`. Callers may rewrite `code` segments and must pass `string` segments
 * through untouched, so a stray quote can only ever *reduce* transformation,
 * never corrupt data: ambiguous states resolve toward the larger string.
 *
 * Pure module: single left-to-right pass, no regex over the whole input, no
 * imports, no module-level mutable state.
 */

export type SegmentType = "code" | "string";

export interface Segment {
  type: SegmentType;
  text: string;
}

export interface SegmentOptions {
  /**
   * `sql` enables SQL quote doubling (`''` inside a single-quoted literal is one
   * escaped quote). The default is neutral so CSS never inherits the rule —
   * in CSS `content: ''` followed by another `''` is legal code.
   */
  dialect?: "sql";
}

const SINGLE_QUOTE = "'";
const DOUBLE_QUOTE = '"';
const BACKSLASH = "\\";

function isQuote(char: string): boolean {
  return char === SINGLE_QUOTE || char === DOUBLE_QUOTE;
}

/** Scan one literal starting at its opening quote; returns the end offset (exclusive). */
function scanString(input: string, openIndex: number, sqlDialect: boolean): number {
  const quote = input[openIndex];
  let index = openIndex + 1;

  for (;;) {
    if (index >= input.length) return input.length; // unterminated: string runs to EOF
    const char = input[index];

    if (char === BACKSLASH) {
      // Inside a literal an escape consumes the next character, so `\'` never closes.
      index += 2;
      continue;
    }

    if (char === quote) {
      if (sqlDialect && quote === SINGLE_QUOTE && input[index + 1] === SINGLE_QUOTE) {
        index += 2; // doubled quote belongs to this same literal
        continue;
      }
      return index + 1; // closing quote is part of the segment
    }

    index += 1;
  }
}

/**
 * Split `input` into ordered `code` / `string` segments.
 * Always returns at least one segment; `""` yields a single empty code segment.
 */
export function segment(input: string, options?: SegmentOptions): Segment[] {
  const sqlDialect = options?.dialect === "sql";
  const segments: Segment[] = [];

  const push = (type: SegmentType, text: string): void => {
    if (text.length === 0) return;
    const previous = segments[segments.length - 1];
    if (previous !== undefined && previous.type === type) {
      // Adjacency invariant: same-type neighbours merge, never repeat.
      previous.text += text;
      return;
    }
    segments.push({ type, text });
  };

  let index = 0;
  let codeStart = 0;

  while (index < input.length) {
    const char = input[index];
    if (!isQuote(char)) {
      index += 1;
      continue;
    }

    push("code", input.slice(codeStart, index));
    const end = scanString(input, index, sqlDialect);
    push("string", input.slice(index, end));
    index = end;
    codeStart = end;
  }

  push("code", input.slice(codeStart));
  if (segments.length === 0) segments.push({ type: "code", text: "" });
  return segments;
}
