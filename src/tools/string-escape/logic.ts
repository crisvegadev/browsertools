export type EscapeFormat =
  | "json"
  | "html"
  | "xml"
  | "url"
  | "url-component"
  | "sql"
  | "js"
  | "python"
  | "csv"
  | "shell-single"
  | "shell-double"
  | "regex";

/* ---------------- escape ---------------- */

export function escapeJson(s: string): string {
  return JSON.stringify(s).slice(1, -1);
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => HTML_ESCAPE_MAP[c]);
}

const XML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export function escapeXml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => XML_ESCAPE_MAP[c]);
}

export function escapeUrl(s: string): string {
  return encodeURI(s);
}

export function escapeUrlComponent(s: string): string {
  return encodeURIComponent(s);
}

export function escapeSql(s: string): string {
  // Portable: double single quotes. Does not handle backslash modes (MySQL ANSI off).
  return s.replace(/'/g, "''");
}

export function escapeJs(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    const c = s[i];
    if (c === "\\") out += "\\\\";
    else if (c === '"') out += '\\"';
    else if (c === "\n") out += "\\n";
    else if (c === "\r") out += "\\r";
    else if (c === "\t") out += "\\t";
    else if (c === "\b") out += "\\b";
    else if (c === "\f") out += "\\f";
    else if (code < 0x20 || code === 0x7f) {
      out += "\\u" + code.toString(16).padStart(4, "0");
    } else {
      out += c;
    }
  }
  return out;
}

export function escapePython(s: string): string {
  // Same visible escapes as JS for common control chars; Python accepts these in "..." and '...'.
  return escapeJs(s);
}

export function escapeCsv(s: string): string {
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function escapeShellSingle(s: string): string {
  // POSIX-safe single-quote escaping: close, escaped quote, reopen.
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

export function escapeShellDouble(s: string): string {
  return `"${s.replace(/([\\"`$])/g, "\\$1")}"`;
}

const REGEX_META = /[\\^$.*+?()[\]{}|/]/g;

export function escapeRegex(s: string): string {
  return s.replace(REGEX_META, "\\$&");
}

/* ---------------- unescape ---------------- */

export function unescapeJson(s: string): string {
  const t = s.trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) {
    try {
      return JSON.parse(t) as string;
    } catch {
      // Not a complete literal: treat the quotes as content below.
    }
  }
  // Raw control chars (pasted multi-line text) are invalid inside a JSON string.
  const body = s.replace(/[\u0000-\u001f]/g, (c) => escapeJson(c));
  return JSON.parse(`"${body}"`) as string;
}

const HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
};

function fromEntityCodePoint(n: number): string {
  // HTML maps NUL, surrogates and out-of-range values to U+FFFD.
  if (n === 0 || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return "\ufffd";
  return String.fromCodePoint(n);
}

export function unescapeHtml(s: string): string {
  return s.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]*);/g, (full, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      return fromEntityCodePoint(parseInt(body.slice(2), 16));
    }
    if (body.startsWith("#")) {
      return fromEntityCodePoint(parseInt(body.slice(1), 10));
    }
    return HTML_ENTITIES[body] ?? full;
  });
}

export function unescapeUrl(s: string): string {
  return decodeURI(s);
}

export function unescapeUrlComponent(s: string): string {
  return decodeURIComponent(s);
}

export function unescapeSql(s: string): string {
  return s.replace(/''/g, "'");
}

const JS_SIMPLE_ESCAPES: Record<string, string> = {
  n: "\n",
  r: "\r",
  t: "\t",
  b: "\b",
  f: "\f",
  v: "\v",
  "0": "\0",
};

const LINE_BREAKS = new Set(["\n", "\r", "\r\n", "\u2028", "\u2029"]);

function codePointOr(hex: string, full: string): string {
  const n = parseInt(hex, 16);
  return n <= 0x10ffff ? String.fromCodePoint(n) : full;
}

// Single pass, so an escaped backslash is never re-read as the start of another escape.
export function unescapeJs(s: string): string {
  return s.replace(
    /\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\r\n|[\s\S])/g,
    (full, e: string) => {
      if (e.startsWith("u{")) return codePointOr(e.slice(2, -1), full);
      if (e.length === 5 && e[0] === "u") return String.fromCharCode(parseInt(e.slice(1), 16));
      if (e.length === 3 && e[0] === "x") return String.fromCharCode(parseInt(e.slice(1), 16));
      if (LINE_BREAKS.has(e)) return "";
      // Unknown escapes (\q, \', \", \\) yield the character itself.
      return JS_SIMPLE_ESCAPES[e] ?? e;
    },
  );
}

const PY_SIMPLE_ESCAPES: Record<string, string> = {
  n: "\n",
  r: "\r",
  t: "\t",
  b: "\b",
  f: "\f",
  v: "\v",
  a: "\x07",
  "\\": "\\",
  "'": "'",
  '"': '"',
};

// Python keeps the backslash of unknown escapes and leaves \N{name} untouched.
export function unescapePython(s: string): string {
  return s.replace(
    /\\(U[0-9a-fA-F]{8}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[0-7]{1,3}|\r\n|[\s\S])/g,
    (full, e: string) => {
      if (/^[Uux][0-9a-fA-F]+$/.test(e) && e.length > 1) return codePointOr(e.slice(1), full);
      if (/^[0-7]+$/.test(e)) return String.fromCharCode(parseInt(e, 8));
      if (LINE_BREAKS.has(e)) return "";
      return PY_SIMPLE_ESCAPES[e] ?? full;
    },
  );
}

export function unescapeCsv(s: string): string {
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/""/g, '"');
  }
  return s;
}

export function unescapeShell(s: string): string {
  const t = s.trim();
  if (t.length >= 2 && t.startsWith("'") && t.endsWith("'")) {
    return t.slice(1, -1).replace(/'\\''/g, "'");
  }
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) {
    return t.slice(1, -1).replace(/\\([\\"`$])/g, "$1");
  }
  return s;
}

export function unescapeRegex(s: string): string {
  return s.replace(/\\(.)/g, "$1");
}

/* ---------------- unified ---------------- */

export function escape(s: string, format: EscapeFormat): string {
  switch (format) {
    case "json":          return escapeJson(s);
    case "html":          return escapeHtml(s);
    case "xml":           return escapeXml(s);
    case "url":           return escapeUrl(s);
    case "url-component": return escapeUrlComponent(s);
    case "sql":           return escapeSql(s);
    case "js":            return escapeJs(s);
    case "python":        return escapePython(s);
    case "csv":           return escapeCsv(s);
    case "shell-single":  return escapeShellSingle(s);
    case "shell-double":  return escapeShellDouble(s);
    case "regex":         return escapeRegex(s);
  }
}

export function unescape(s: string, format: EscapeFormat): string {
  switch (format) {
    case "json":          return unescapeJson(s);
    case "html":          return unescapeHtml(s);
    case "xml":           return unescapeHtml(s);
    case "url":           return unescapeUrl(s);
    case "url-component": return unescapeUrlComponent(s);
    case "sql":           return unescapeSql(s);
    case "js":            return unescapeJs(s);
    case "python":        return unescapePython(s);
    case "csv":           return unescapeCsv(s);
    case "shell-single":  return unescapeShell(s);
    case "shell-double":  return unescapeShell(s);
    case "regex":         return unescapeRegex(s);
  }
}

export const FORMATS: EscapeFormat[] = [
  "json",
  "html",
  "xml",
  "url",
  "url-component",
  "sql",
  "js",
  "python",
  "csv",
  "shell-single",
  "shell-double",
  "regex",
];
