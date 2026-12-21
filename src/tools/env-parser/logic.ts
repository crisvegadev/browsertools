export type EnvValueType = "string" | "boolean" | "number" | "url" | "email";

export interface EnvEntry {
  key: string;
  value: string;
  type: EnvValueType;
}

export interface EnvParseResult {
  entries: EnvEntry[];
  /** Keys defined more than once; the last definition wins. */
  duplicates: string[];
}

const KEY_RE = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_.-]*)\s*=(.*)$/;
const NUMBER_RE = /^[-+]?(?:\d+\.?\d*|\.\d+)$/;
const URL_RE = /^[a-z][a-z0-9+.-]*:\/\/\S+$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DOUBLE_QUOTE_ESCAPES: Record<string, string> = {
  n: "\n",
  r: "\r",
  t: "\t",
  '"': '"',
  "\\": "\\",
};

export function detectType(value: string): EnvValueType {
  if (value === "true" || value === "false") return "boolean";
  if (NUMBER_RE.test(value)) return "number";
  if (URL_RE.test(value)) return "url";
  if (EMAIL_RE.test(value)) return "email";
  return "string";
}

/** Index of the closing quote in `text` starting at `from`, honoring backslash escapes for double quotes. */
function findClosingQuote(text: string, quote: string, from: number): number {
  for (let i = from; i < text.length; i++) {
    if (quote === '"' && text[i] === "\\") {
      i++;
      continue;
    }
    if (text[i] === quote) return i;
  }
  return -1;
}

function unescapeDoubleQuoted(raw: string): string {
  return raw.replace(/\\(.)/g, (match, ch: string) => DOUBLE_QUOTE_ESCAPES[ch] ?? match);
}

function stripInlineComment(raw: string): string {
  const hash = raw.search(/\s#/);
  return (hash === -1 ? raw : raw.slice(0, hash)).trim();
}

/**
 * Parses `.env` text following common dotenv conventions: `export` prefixes,
 * single/double quotes (double quotes support escapes and span lines),
 * inline `#` comments on unquoted values, and CRLF line endings.
 * Lines that are not `KEY=value` assignments are ignored.
 */
export function parseEnv(text: string): EnvParseResult {
  const lines = text.split(/\r\n|\r|\n/);
  const values = new Map<string, string>();
  const duplicates = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("#")) continue;

    const match = KEY_RE.exec(line);
    if (!match) continue;

    const key = match[1];
    const raw = match[2].trimStart();
    let value: string;

    const quote = raw[0];
    if (quote === '"' || quote === "'") {
      // Quoted values may continue on following lines until the closing quote.
      let body = raw.slice(1);
      let close = findClosingQuote(body, quote, 0);
      let j = i;
      while (close === -1 && j + 1 < lines.length) {
        j++;
        const searchFrom = body.length + 1;
        body += "\n" + lines[j];
        close = findClosingQuote(body, quote, searchFrom);
      }
      if (close === -1) {
        // Unterminated quote: keep the line literally instead of swallowing the file.
        value = stripInlineComment(raw);
      } else {
        const inner = body.slice(0, close);
        value = quote === '"' ? unescapeDoubleQuoted(inner) : inner;
        i = j;
      }
    } else {
      value = stripInlineComment(raw);
    }

    if (values.has(key)) duplicates.add(key);
    values.set(key, value);
  }

  const entries = [...values].map(([key, value]) => ({ key, value, type: detectType(value) }));
  return { entries, duplicates: [...duplicates] };
}

export function envToJSON(entries: EnvEntry[]): string {
  return JSON.stringify(Object.fromEntries(entries.map((e) => [e.key, e.value])), null, 2);
}
