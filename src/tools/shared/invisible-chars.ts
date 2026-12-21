/**
 * Invisible Unicode whitespace characters that are valid inside JSON *string
 * values but cause `JSON.parse` to reject when they appear in the structural
 * whitespace (between tokens). Replacing them with a regular space restores
 * parseability without changing string semantics.
 *
 * Zero-width space and BOM are also removed (outside strings) because they
 * serve no purpose in JSON and are common copy-artifacts.
 */
/**
 * Zero-width / control characters: removed entirely (they carry no meaning in
 * JSON and are copy artifacts).
 */
const REMOVE_CHARS = new Set(["\u200B", "\u200C", "\u200D", "\uFEFF"]);

/**
 * Unicode space variants: replaced with a regular space (U+0020).
 */
const SPACE_CHARS = new Set(["\u00A0", "\u2011", "\u202F", "\u205F", "\u3000"]);

/**
 * Replace invisible Unicode whitespace characters that appear *outside*
 * JSON string literals with a normal space (U+0020). Characters inside
 * string values are preserved so string semantics never change.
 *
 * Returns the cleaned text plus a count of how many characters were changed.
 */
export function sanitizeInvisibleWhitespace(input: string): {
  cleaned: string;
  changed: number;
} {
  let cleaned = "";
  let changed = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (escaped) {
      cleaned += ch;
      escaped = false;
      continue;
    }

    if (ch === "\\") {
      cleaned += ch;
      escaped = true;
      continue;
    }

    if (ch === '"') {
      cleaned += ch;
      inString = !inString;
      continue;
    }

    if (inString) {
      // Keep characters inside string values as-is — they may be meaningful.
      cleaned += ch;
      continue;
    }

    // Outside strings: strip or normalize invisible whitespace.
    if (REMOVE_CHARS.has(ch)) {
      changed++;
      continue; // drop
    }
    if (SPACE_CHARS.has(ch)) {
      cleaned += " ";
      changed++;
    } else {
      cleaned += ch;
    }
  }

  return { cleaned, changed };
}

/**
 * Find positions of invisible characters outside strings for reporting.
 */
export function findInvisibleChars(input: string): {
  char: string;
  name: string;
  line: number;
  column: number;
}[] {
  const names = new Map<string, string>([
    ["\u00A0", "Non-breaking space (U+00A0)"],
    ["\u2011", "Non-breaking hyphen (U+2011)"],
    ["\u200B", "Zero-width space (U+200B)"],
    ["\u200C", "Zero-width non-joiner (U+200C)"],
    ["\u200D", "Zero-width joiner (U+200D)"],
    ["\uFEFF", "BOM / Byte order mark (U+FEFF)"],
    ["\u202F", "Narrow no-break space (U+202F)"],
    ["\u205F", "Medium mathematical space (U+205F)"],
    ["\u3000", "Ideographic space (U+3000)"],
  ]);

  const results: { char: string; name: string; line: number; column: number }[] = [];
  let inString = false;
  let escaped = false;
  let line = 1;
  let column = 1;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (escaped) {
      escaped = false;
      column++;
      continue;
    }

    if (ch === "\\") {
      escaped = true;
      column++;
      continue;
    }

    if (ch === '"') {
      inString = !inString;
      column++;
      continue;
    }

    if (inString) {
      column++;
      continue;
    }

    if (ch === "\n") {
      line++;
      column = 1;
      continue;
    }

    if (names.has(ch)) {
      results.push({ char: ch, name: names.get(ch)!, line, column });
    }
    column++;
  }

  return results;
}