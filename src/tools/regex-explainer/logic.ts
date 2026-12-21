export interface RegexToken {
  raw: string;
  start: number;
  end: number;
  explanation: string;
}

const CHAR_CLASS_NAMES: Record<string, string> = {
  "\\d": "any digit (0-9)",
  "\\D": "any non-digit",
  "\\w": "any word char (letters, digits, underscore)",
  "\\W": "any non-word char",
  "\\s": "any whitespace",
  "\\S": "any non-whitespace",
  "\\b": "word boundary",
  "\\B": "non-word boundary",
  "\\n": "line feed",
  "\\r": "carriage return",
  "\\t": "tab",
  "\\v": "vertical tab",
  "\\f": "form feed",
  "\\0": "null char",
};

const ANCHORS: Record<string, string> = {
  "^": "start of string (or line in m-flag)",
  $: "end of string (or line in m-flag)",
};

function describeQuantifier(q: string): string {
  const lazy = q.endsWith("?") && q.length > 1;
  const core = lazy ? q.slice(0, -1) : q;
  const suffix = lazy ? " (lazy)" : "";
  if (core === "*") return `zero or more${suffix}`;
  if (core === "+") return `one or more${suffix}`;
  if (core === "?") return `optional${suffix}`;
  const m = core.match(/^\{(\d+)(,(\d*))?\}$/);
  if (m) {
    const n = m[1];
    if (m[2] === undefined) return `exactly ${n} times${suffix}`;
    if (m[3] === "") return `at least ${n} times${suffix}`;
    return `between ${n} and ${m[3]} times${suffix}`;
  }
  return `repetition ${core}${suffix}`;
}

function readCharClass(src: string, i: number): { raw: string; end: number } {
  // assumes src[i] === '['
  let j = i + 1;
  if (src[j] === "^") j++;
  if (src[j] === "]") j++; // literal ]
  while (j < src.length && src[j] !== "]") {
    if (src[j] === "\\" && j + 1 < src.length) j += 2;
    else j++;
  }
  return { raw: src.slice(i, j + 1), end: j + 1 };
}

function readGroup(src: string, i: number): { raw: string; end: number } {
  let depth = 1;
  let j = i + 1;
  while (j < src.length && depth > 0) {
    const c = src[j];
    if (c === "\\" && j + 1 < src.length) {
      j += 2;
      continue;
    }
    if (c === "[") {
      const cc = readCharClass(src, j);
      j = cc.end;
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")") depth--;
    j++;
  }
  return { raw: src.slice(i, j), end: j };
}

function describeGroup(raw: string): string {
  const inner = raw.slice(1, -1);
  if (inner.startsWith("?:")) return "non-capturing group";
  if (inner.startsWith("?=")) return "positive lookahead";
  if (inner.startsWith("?!")) return "negative lookahead";
  if (inner.startsWith("?<=")) return "positive lookbehind";
  if (inner.startsWith("?<!")) return "negative lookbehind";
  const named = inner.match(/^\?<([^>]+)>/);
  if (named) return `named capturing group "${named[1]}"`;
  return "capturing group";
}

function describeCharClass(raw: string): string {
  const body = raw.slice(1, -1);
  const negated = body.startsWith("^");
  const inner = negated ? body.slice(1) : body;
  const parts: string[] = [];
  let k = 0;
  while (k < inner.length) {
    if (inner[k] === "\\" && k + 1 < inner.length) {
      parts.push(CHAR_CLASS_NAMES[`\\${inner[k + 1]}`] ?? `escaped '${inner[k + 1]}'`);
      k += 2;
    } else if (k + 2 < inner.length && inner[k + 1] === "-") {
      parts.push(`'${inner[k]}'-'${inner[k + 2]}'`);
      k += 3;
    } else {
      parts.push(`'${inner[k]}'`);
      k++;
    }
  }
  const joined = parts.join(", ");
  return negated ? `any char except ${joined}` : `any of ${joined}`;
}

export function parsePattern(pattern: string): RegexToken[] {
  const tokens: RegexToken[] = [];
  let i = 0;
  while (i < pattern.length) {
    const start = i;
    const c = pattern[i];

    if (c === "\\" && i + 1 < pattern.length) {
      const pair = pattern.slice(i, i + 2);
      tokens.push({
        raw: pair,
        start,
        end: i + 2,
        explanation: CHAR_CLASS_NAMES[pair] ?? `escaped literal '${pattern[i + 1]}'`,
      });
      i += 2;
    } else if (c === "[") {
      const cc = readCharClass(pattern, i);
      tokens.push({ raw: cc.raw, start, end: cc.end, explanation: describeCharClass(cc.raw) });
      i = cc.end;
    } else if (c === "(") {
      const g = readGroup(pattern, i);
      tokens.push({ raw: g.raw, start, end: g.end, explanation: describeGroup(g.raw) });
      i = g.end;
    } else if (c === "|") {
      tokens.push({ raw: "|", start, end: i + 1, explanation: "alternation (OR)" });
      i++;
    } else if (c === "." ) {
      tokens.push({ raw: ".", start, end: i + 1, explanation: "any char except newline" });
      i++;
    } else if (c in ANCHORS) {
      tokens.push({ raw: c, start, end: i + 1, explanation: ANCHORS[c] });
      i++;
    } else if (c === "*" || c === "+" || c === "?") {
      const lazy = pattern[i + 1] === "?";
      const raw = lazy ? pattern.slice(i, i + 2) : c;
      tokens.push({
        raw,
        start,
        end: i + raw.length,
        explanation: describeQuantifier(raw),
      });
      i += raw.length;
    } else if (c === "{") {
      const close = pattern.indexOf("}", i);
      if (close > 0) {
        const raw = pattern.slice(i, close + 1);
        const lazy = pattern[close + 1] === "?";
        const full = lazy ? raw + "?" : raw;
        tokens.push({
          raw: full,
          start,
          end: i + full.length,
          explanation: describeQuantifier(full),
        });
        i += full.length;
      } else {
        tokens.push({ raw: c, start, end: i + 1, explanation: "literal '{'" });
        i++;
      }
    } else {
      tokens.push({ raw: c, start, end: i + 1, explanation: `literal '${c}'` });
      i++;
    }
  }
  return tokens;
}

export interface RegexSummary {
  valid: boolean;
  error?: string;
  flags: { flag: string; explanation: string }[];
  tokens: RegexToken[];
  matches?: string[];
}

const FLAG_DESCRIPTIONS: Record<string, string> = {
  g: "global — find all matches",
  i: "case-insensitive",
  m: "multiline — ^/$ match line breaks",
  s: "dotall — . matches newlines",
  u: "unicode",
  y: "sticky — match at lastIndex",
  d: "hasIndices — return match indices",
};

export function analyze(pattern: string, flags: string, testString?: string): RegexSummary {
  const tokens = parsePattern(pattern);
  const flagList = flags
    .split("")
    .filter((f, idx, arr) => arr.indexOf(f) === idx)
    .map((f) => ({ flag: f, explanation: FLAG_DESCRIPTIONS[f] ?? "unknown flag" }));
  try {
    const re = new RegExp(pattern, flags);
    let matches: string[] | undefined;
    if (testString !== undefined && testString !== "") {
      if (flags.includes("g")) {
        matches = Array.from(testString.matchAll(re), (m) => m[0]);
      } else {
        const m = testString.match(re);
        matches = m ? [m[0]] : [];
      }
    }
    return { valid: true, flags: flagList, tokens, matches };
  } catch (e) {
    return {
      valid: false,
      error: e instanceof Error ? e.message : "Invalid regex",
      flags: flagList,
      tokens,
    };
  }
}
