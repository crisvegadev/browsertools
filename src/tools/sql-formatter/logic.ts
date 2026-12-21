/**
 * SQL formatting logic, extracted verbatim from `SqlFormatterTool.tsx`
 * (lines 7-91) so the benign-corpus goldens in `logic.test.ts` describe the
 * pre-change formatter exactly. The keyword tables and the line-assembly
 * state machine are unchanged; the corruption fix is that normalization,
 * keyword splitting and comma line-breaking now run on code segments only
 * (see `../shared/quoted-segments.ts`), and the whole-output comma replace that
 * rewrote every `"comma + whitespace"` run is gone.
 */
import { segment } from "../shared/quoted-segments.ts";

const KEYWORDS = [
  "SELECT","FROM","WHERE","INSERT INTO","VALUES","UPDATE","SET","DELETE FROM",
  "INNER JOIN","LEFT JOIN","RIGHT JOIN","FULL JOIN","OUTER JOIN","JOIN",
  "ON","AND","OR","GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET",
  "UNION ALL","UNION","CREATE TABLE","ALTER TABLE","DROP TABLE","TRUNCATE",
  "WITH","AS","CASE","WHEN","THEN","ELSE","END","IN","NOT IN","IS NULL",
  "IS NOT NULL","LIKE","BETWEEN","DISTINCT","RETURNING",
];

const NEWLINE_BEFORE = new Set([
  "FROM","WHERE","INNER JOIN","LEFT JOIN","RIGHT JOIN","FULL JOIN",
  "OUTER JOIN","JOIN","GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET",
  "UNION ALL","UNION","RETURNING","VALUES","SET","ON",
]);

const INDENT_AFTER = new Set(["SELECT","VALUES","SET"]);

const KEYWORDS_SORTED = [...KEYWORDS].sort((a, b) => b.length - a.length);
const KEYWORDS_UPPER = new Set(KEYWORDS.map((k) => k.toUpperCase()));
const NORMALIZE_REGEXES: Array<[RegExp, string]> = KEYWORDS_SORTED.map((kw) => [
  new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi"),
  kw,
]);
const SPLIT_RE = new RegExp(`(${KEYWORDS_SORTED.join("|")})`, "g");

/**
 * A formatting token. `isLiteral` parts carry quoted data and are never
 * keyword-normalized, split, or comma-broken; `isKeyword` parts came from
 * `SPLIT_RE` over a code segment; `isComma` parts are code-segment commas, which
 * is what drives the line break (there is no whole-output comma replace).
 */
interface Part {
  text: string;
  isKeyword: boolean;
  isComma: boolean;
  isLiteral: boolean;
  /** True when the source had no whitespace between this part and the previous one. */
  glueLeft: boolean;
}

function normalizeKeywords(text: string): string {
  let out = text;
  for (const [re, kw] of NORMALIZE_REGEXES) {
    out = out.replace(re, kw);
  }
  return out;
}

/**
 * Split input into ordered code/string segments, then build the token stream:
 * keyword normalization, keyword splitting and comma splitting all run on code
 * segments only, so the bytes inside a literal are never seen as syntax.
 */
function collectParts(raw: string): Part[] {
  const parts: Part[] = [];
  let glueNext = false;

  const emit = (text: string, kind: "keyword" | "comma" | "code" | "literal") => {
    parts.push({
      text,
      isKeyword: kind === "keyword",
      isComma: kind === "comma",
      isLiteral: kind === "literal",
      glueLeft: parts.length > 0 && glueNext,
    });
    glueNext = false;
  };

  const pushChunk = (chunk: string) => {
    const pieces = chunk.split(",");
    for (let i = 0; i < pieces.length; i++) {
      // Leading whitespace is noise (the assembler re-adds single spaces);
      // trailing whitespace is kept so `b ,c` still renders as `b ,`.
      const piece = pieces[i].replace(/^\s+/, "");
      if (piece.length > 0) emit(piece, "code");
      if (i < pieces.length - 1) emit(",", "comma");
    }
  };

  for (const seg of segment(raw, { dialect: "sql" })) {
    if (seg.type === "string") {
      emit(seg.text, "literal");
      continue;
    }

    const code = normalizeKeywords(seg.text.replace(/\s+/g, " "));
    if (!code.trim()) {
      glueNext = false;
      continue;
    }
    // A code run that starts against a literal (`... count('a'` then `)`) glues.
    glueNext = parts[parts.length - 1]?.isLiteral === true && !/^\s/.test(code);

    let lastIdx = 0;
    for (const m of code.matchAll(SPLIT_RE)) {
      const idx = m.index!;
      if (idx > lastIdx) pushChunk(code.slice(lastIdx, idx));
      emit(m[0], "keyword");
      lastIdx = idx + m[0].length;
    }
    if (lastIdx < code.length) pushChunk(code.slice(lastIdx));

    // The following literal glues when this run ended without whitespace.
    glueNext = !/\s$/.test(code);
  }

  return parts;
}

export function formatSql(raw: string, indent: string): string {
  const parts = collectParts(raw);
  if (!parts.length) return "";

  const lines: string[] = [];
  let current = "";
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.isComma) {
      current += ",";
      lines.push(current);
      current = indent;
      continue;
    }
    const isKw = !p.isLiteral && KEYWORDS_UPPER.has(p.text.toUpperCase());
    if (isKw && NEWLINE_BEFORE.has(p.text)) {
      if (current.trim()) lines.push(current.trimEnd());
      current = p.text;
    } else if (isKw && INDENT_AFTER.has(p.text)) {
      if (current.trim()) lines.push(current.trimEnd());
      current = p.text;
    } else if (isKw && (p.text === "AND" || p.text === "OR")) {
      if (current.trim()) lines.push(current.trimEnd());
      current = indent + p.text + " ";
    } else {
      if (p.glueLeft && current && !current.endsWith(" ")) {
        current += p.text;
      } else {
        current += (current && !current.endsWith(" ") ? " " : "") + p.text;
      }
    }
  }
  if (current.trim()) lines.push(current.trimEnd());

  return lines
    .map((l) => {
      const tokens = l.trimStart().split(/\s+/);
      const first = tokens[0]?.toUpperCase();
      if (first && INDENT_AFTER.has(first)) {
        return first + "\n" + indent + l.slice(first.length).trim();
      }
      return l;
    })
    .join("\n");
}
