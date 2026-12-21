/**
 * CSS minification logic.
 *
 * Only code is minified. Quoted strings are found with `../shared/quoted-segments.ts`
 * (neutral dialect: CSS never doubles quotes) and copied byte for byte, so
 * `content: "a  b"`, `/* … *\/` sequences inside a literal, and quoted
 * `url("data:…")` payloads pass through untouched.
 *
 * Two passes:
 *   1. `stripComments` — comment markers win over quotes, so an unbalanced quote
 *      inside a comment cannot shield live code, and a closing marker inside a
 *      literal cannot close a comment that never existed.
 *   2. `tighten` — whitespace collapsing over the code, keeping the spaces whose
 *      removal would change the stylesheet (see its comment).
 *
 * Pure module: string in, string out; deterministic; no UI, DOM, or i18n imports.
 */
import { segment } from "../shared/quoted-segments.ts";

/** Strip `/* … *\/` regions that live in code; copy string segments untouched. */
function stripComments(css: string): string {
  const kept: string[] = [];
  // Working list of segments; a comment can swallow a whole literal and re-expose
  // the tail of that literal as live code, which is spliced back in for a re-read.
  const items = segment(css);
  let index = 0;
  let inComment = false;

  while (index < items.length) {
    const item = items[index];

    if (inComment) {
      const close = item.text.indexOf("*/");
      if (close === -1) {
        // This literal was comment text (an unbalanced quote opened it). Drop it.
        index += 1;
        continue;
      }
      inComment = false;
      items.splice(index, 1, ...segment(item.text.slice(close + 2)));
      continue;
    }

    if (item.type === "string") {
      kept.push(item.text);
      index += 1;
      continue;
    }

    const code = item.text;
    let cursor = 0;
    for (;;) {
      const open = code.indexOf("/*", cursor);
      if (open === -1) break;
      const close = code.indexOf("*/", open + 2);
      kept.push(code.slice(cursor, open));
      if (close === -1) {
        // Runs past this segment: it may close after a quote, or never (EOF).
        inComment = true;
        break;
      }
      cursor = close + 2;
    }
    if (!inComment) kept.push(code.slice(cursor));
    index += 1;
  }

  // Still open at EOF: the dangling comment consumed the rest of the input.
  return kept.join("");
}

/** Characters whose surrounding whitespace never matters, outside the exceptions below. */
const TIGHT = new Set(["{", "}", ":", ";", ",", ">", "+", "~"]);

/**
 * A space before ":" is significant when the colon starts a pseudo-class in a
 * selector: `.card :hover` (any hovered descendant) is not `.card:hover`. The
 * colon belongs to a selector when it is glued to a name and the statement
 * reaches "{" before ";" or "}". Declarations (`color : red;`) still tighten.
 */
function isSelectorColon(text: string, inString: Uint8Array, at: number): boolean {
  if (inString[at + 1] || !/[A-Za-z:-]/.test(text[at + 1] ?? "")) return false;
  for (let k = at + 1; k < text.length; k++) {
    if (inString[k]) continue;
    const c = text[k];
    if (c === "{") return true;
    if (c === ";" || c === "}") return false;
  }
  return false;
}

/**
 * Collapse every whitespace run in code to one space, then drop it when it
 * touches a structural character. Two spaces are kept because removing them
 * changes the stylesheet: around "+" inside parentheses (`calc(100% + 10px)`
 * is invalid without them) and before a selector pseudo-class. Newlines are
 * whitespace like any other, so `.a\n.b` stays a descendant selector.
 */
function tighten(text: string, inString: Uint8Array): string {
  let out = "";
  let lastFromString = false;
  let depth = 0;
  let i = 0;

  const tight = (c: string, at: number, fromString: boolean) =>
    !fromString && TIGHT.has(c) && !(c === "+" && depth > 0) && !(c === ":" && at >= 0 && isSelectorColon(text, inString, at));

  while (i < text.length) {
    const c = text[i];
    if (inString[i]) {
      out += c;
      lastFromString = true;
      i += 1;
      continue;
    }
    if (/\s/.test(c)) {
      let j = i;
      while (j < text.length && !inString[j] && /\s/.test(text[j])) j += 1;
      const atEdge = out.length === 0 || j === text.length;
      const prevTight = tight(out[out.length - 1], -1, lastFromString);
      const nextTight = j < text.length && tight(text[j], j, inString[j] === 1);
      if (!atEdge && !prevTight && !nextTight) {
        out += " ";
        lastFromString = false;
      }
      i = j;
      continue;
    }
    if (c === "(") depth += 1;
    else if (c === ")") depth = Math.max(0, depth - 1);
    out += c;
    lastFromString = false;
    i += 1;
  }
  return out;
}

export function minifyCss(css: string): string {
  const segments = segment(stripComments(css));
  const text = segments.map((seg) => seg.text).join("");
  const inString = new Uint8Array(text.length);
  let offset = 0;
  for (const seg of segments) {
    if (seg.type === "string") inString.fill(1, offset, offset + seg.text.length);
    offset += seg.text.length;
  }
  return tighten(text, inString);
}
