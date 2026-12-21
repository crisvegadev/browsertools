const NAMED: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&nbsp;": "\u00a0",
  "&copy;": "©",
  "&reg;": "®",
  "&trade;": "™",
  "&hellip;": "…",
  "&mdash;": "—",
  "&ndash;": "–",
  "&lsquo;": "‘",
  "&rsquo;": "’",
  "&ldquo;": "“",
  "&rdquo;": "”",
};

export function encodeHtmlEntities(input: string, encodeAll = false): string {
  if (encodeAll) {
    let out = "";
    for (const ch of input) {
      const cp = ch.codePointAt(0)!;
      if (cp < 128 && !/[&<>"']/.test(ch)) {
        out += ch;
      } else if (ch === "&") out += "&amp;";
      else if (ch === "<") out += "&lt;";
      else if (ch === ">") out += "&gt;";
      else if (ch === '"') out += "&quot;";
      else if (ch === "'") out += "&#39;";
      else out += `&#${cp};`;
    }
    return out;
  }
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * One degradation policy for both numeric formats: a codepoint renders only if
 * it is an integer in `0 < cp <= 0x10FFFF` and is not a lone surrogate half
 * (String.fromCodePoint does NOT reject those, so they are excluded by name).
 */
const isValidCodePoint = (cp: number): boolean =>
  Number.isInteger(cp) && cp > 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff);

export function decodeHtmlEntities(input: string): string {
  try {
    return input
      .replace(/&#x([0-9a-fA-F]+);/g, (m, h: string) => {
        const cp = parseInt(h, 16);
        return isValidCodePoint(cp) ? String.fromCodePoint(cp) : m;
      })
      .replace(/&#(\d+);/g, (m, d: string) => {
        const cp = parseInt(d, 10);
        return isValidCodePoint(cp) ? String.fromCodePoint(cp) : m;
      })
      .replace(/&[a-zA-Z]+;/g, (m) => NAMED[m] ?? m);
  } catch {
    // Defense in depth: decoding must never throw for any string input.
    return input;
  }
}
