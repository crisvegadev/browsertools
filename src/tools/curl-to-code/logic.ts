export type CurlTarget = "fetch" | "axios" | "python" | "go" | "httpie" | "node";

export type CurlErrorCode =
  | "empty"
  | "missingUrl"
  | "invalidUrl"
  | "invalidMethod"
  | "notFound"
  | "unbalanced"
  | "unknownSource";

/** Parse failure with a stable code the UI maps to a localized message. */
export class CurlError extends Error {
  readonly code: CurlErrorCode;
  readonly detail: string;

  constructor(code: CurlErrorCode, detail = "") {
    super(detail ? `${code}: ${detail}` : code);
    this.name = "CurlError";
    this.code = code;
    this.detail = detail;
  }
}

/**
 * One multipart field. `text` is a literal value, `file` uploads the file at
 * `value`, and `textFile` sends the contents of the file at `value` as text
 * (curl `-F name=<path`).
 */
export interface FormField {
  name: string;
  value: string;
  kind: "text" | "file" | "textFile";
  filename?: string;
  contentType?: string;
}

export interface ParsedCurl {
  url: string;
  method: string;
  headers: Array<[string, string]>;
  body: string | null;
  form: FormField[] | null;
  /** `-T path`: the request body is the file at this path. */
  uploadFile: string | null;
  basicAuth: { user: string; pass: string } | null;
  insecure: boolean;
  /** Things the generated code cannot reproduce; emitted as NOTE comments. */
  warnings: string[];
}

/* ---------------- shell tokenizer ---------------- */

const ANSI_C_SIMPLE: Record<string, string> = {
  a: "\x07", b: "\b", e: "\x1b", E: "\x1b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v",
  "\\": "\\", "'": "'", '"': '"', "?": "?",
};

/** Decodes a bash `$'...'` string starting after the opening quote. */
function readAnsiC(s: string, start: number): [string, number] {
  let out = "";
  let i = start;
  while (i < s.length && s[i] !== "'") {
    if (s[i] !== "\\" || i + 1 >= s.length) {
      out += s[i++];
      continue;
    }
    const e = s[i + 1];
    if (e in ANSI_C_SIMPLE) {
      out += ANSI_C_SIMPLE[e];
      i += 2;
      continue;
    }
    const numeric =
      e === "x" ? /^[0-9a-fA-F]{1,2}/ :
      e === "u" ? /^[0-9a-fA-F]{1,4}/ :
      e === "U" ? /^[0-9a-fA-F]{1,8}/ :
      null;
    if (numeric) {
      const digits = s.slice(i + 2).match(numeric)?.[0] ?? "";
      const code = parseInt(digits, 16);
      if (digits && code <= 0x10ffff) {
        out += String.fromCodePoint(code);
      } else {
        // Out-of-range or empty escapes are kept as written instead of throwing.
        out += `\\${e}${digits}`;
      }
      i += 2 + digits.length;
      continue;
    }
    if (/[0-7]/.test(e)) {
      const digits = s.slice(i + 1).match(/^[0-7]{1,3}/)![0];
      out += String.fromCharCode(parseInt(digits, 8) & 0xff);
      i += 1 + digits.length;
      continue;
    }
    if (e === "c" && i + 2 < s.length) {
      out += String.fromCharCode(s.charCodeAt(i + 2) & 0x1f);
      i += 3;
      continue;
    }
    out += `\\${e}`;
    i += 2;
  }
  return [out, i + 1];
}

/** Splits a POSIX shell command line into words, applying shell quoting rules. */
export function tokenize(input: string): string[] {
  const s = input;
  const tokens: string[] = [];
  let cur = "";
  let started = false;
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "\\") {
      const next = s[i + 1];
      if (next === undefined) {
        cur += c;
        i++;
      } else if (next === "\n") {
        i += 2;
        continue;
      } else if (next === "\r" && s[i + 2] === "\n") {
        i += 3;
        continue;
      } else {
        cur += next;
        i += 2;
      }
      started = true;
      continue;
    }
    if (c === "'") {
      const end = s.indexOf("'", i + 1);
      const stop = end < 0 ? s.length : end;
      cur += s.slice(i + 1, stop);
      started = true;
      i = stop + 1;
      continue;
    }
    if (c === "$" && s[i + 1] === "'") {
      const [text, next] = readAnsiC(s, i + 2);
      cur += text;
      started = true;
      i = next;
      continue;
    }
    if (c === '"') {
      i++;
      while (i < s.length && s[i] !== '"') {
        if (s[i] === "\\" && i + 1 < s.length) {
          const next = s[i + 1];
          if (next === "\n") {
            i += 2;
            continue;
          }
          // Inside double quotes a backslash only escapes these characters.
          if ('"\\$`'.includes(next)) {
            cur += next;
            i += 2;
            continue;
          }
        }
        cur += s[i++];
      }
      started = true;
      i++;
      continue;
    }
    if (/\s/.test(c)) {
      if (started) {
        tokens.push(cur);
        cur = "";
        started = false;
      }
      i++;
      continue;
    }
    cur += c;
    started = true;
    i++;
  }
  if (started) tokens.push(cur);
  return tokens;
}

/* ---------------- cURL parser ---------------- */

// Short options that take a value, mapped to the long option they alias.
// Options whose value does not affect the request map to "".
const SHORT_VALUE: Record<string, string> = {
  H: "header", X: "request", d: "data", u: "user", A: "user-agent", e: "referer",
  b: "cookie", F: "form", T: "upload-file",
  o: "", D: "", c: "", m: "", w: "", r: "range", E: "cert", K: "config", U: "proxy-user",
  C: "continue-at", x: "proxy", z: "time-cond", Q: "quote",
  y: "", Y: "", t: "", P: "",
};

const SHORT_BOOL: Record<string, string> = { k: "insecure", I: "head", G: "get", L: "location" };

const LONG_VALUE = new Set([
  "header", "request", "data", "data-ascii", "data-raw", "data-binary", "data-urlencode",
  "json", "user", "user-agent", "referer", "cookie", "url", "form", "form-string",
  "upload-file", "oauth2-bearer",
  // Value is consumed but does not change the generated request.
  "output", "dump-header", "cookie-jar", "max-time", "connect-timeout", "retry",
  "retry-delay", "retry-max-time", "proxy", "proxy-user", "cacert", "capath", "cert",
  "cert-type", "key", "key-type", "pass", "write-out", "resolve", "connect-to",
  "interface", "limit-rate", "range", "config", "max-redirs", "max-filesize", "ciphers",
  "socks5", "socks5-hostname", "keepalive-time", "expect100-timeout", "trace",
  "trace-ascii", "stderr", "local-port", "dns-servers", "unix-socket",
  "abstract-unix-socket", "aws-sigv4", "request-target", "time-cond", "continue-at",
  "quote", "output-dir", "mail-from", "mail-rcpt", "noproxy", "preproxy", "variable",
  "proto", "proto-redir", "tls-max", "hostpubmd5", "pinnedpubkey", "service-name",
]);

/** Options consumed above whose loss changes the request; surfaced as NOTE comments. */
const UNSUPPORTED_REQUEST = new Set([
  "proxy", "proxy-user", "noproxy", "preproxy", "socks5", "socks5-hostname", "socks4", "socks4a",
  "cacert", "capath", "cert", "cert-type", "key", "key-type", "pass", "pinnedpubkey",
  "tls-max", "ciphers", "aws-sigv4",
  "resolve", "connect-to", "interface", "unix-socket", "abstract-unix-socket", "dns-servers",
  "request-target", "max-redirs", "range", "time-cond", "continue-at", "quote", "config",
  "location", "compressed", "http1.1", "http2", "http2-prior-knowledge", "http0.9",
]);

const CONTENT_TYPE = "Content-Type";

const findHeader = (headers: Array<[string, string]>, name: string) =>
  headers.find(([k]) => k.toLowerCase() === name.toLowerCase());

// RFC 9110 token: anything else would be injected raw into generated code.
const METHOD_RE = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;

/** curl's URL encoding: everything except unreserved characters is escaped.
 *  Lone surrogates cannot be percent-encoded; they are sent unencoded instead
 *  of throwing a URIError. */
function curlEscape(s: string): string {
  try {
    return encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  } catch {
    return s;
  }
}

const basename = (path: string) => path.split(/[\\/]/).pop() || path;

/** Parses the value of `-F name=value[;type=..][;filename=..]`. */
function parseFormValue(name: string, raw: string): FormField {
  let value = raw;
  let params = "";
  if (raw.startsWith('"')) {
    // A quoted value may contain `;`; `\"` and `\\` are its only escapes.
    let i = 1;
    value = "";
    while (i < raw.length && raw[i] !== '"') {
      if (raw[i] === "\\" && i + 1 < raw.length) i++;
      value += raw[i++];
    }
    params = raw.slice(i + 1);
  } else {
    const m = raw.match(/;\s*(?:type|filename|headers|encoder)=/);
    if (m && m.index !== undefined) {
      value = raw.slice(0, m.index);
      params = raw.slice(m.index);
    }
  }
  const field: FormField = { name, value, kind: "text" };
  // curl strips a quoted filename after the `@`/`<` marker (the quotes belong
  // to the file part, not the whole value), so `-F 'f=@"my file.png"'` opens
  // `my file.png`.
  const unquote = (s: string) =>
    s.length >= 2 && s.startsWith('"') && s.endsWith('"')
      ? s.slice(1, -1).replace(/\\(.)/g, "$1")
      : s;
  if (value.startsWith("@")) {
    field.kind = "file";
    field.value = unquote(value.slice(1));
  } else if (value.startsWith("<")) {
    field.kind = "textFile";
    field.value = unquote(value.slice(1));
  }
  for (const m of params.matchAll(/;\s*(type|filename)=("(?:[^"\\]|\\.)*"|[^;]*)/g)) {
    const v = m[2].startsWith('"') ? m[2].slice(1, -1).replace(/\\(.)/g, "$1") : m[2].trim();
    if (m[1] === "type") field.contentType = v;
    else field.filename = v;
  }
  return field;
}

export function parseCurl(input: string): ParsedCurl {
  if (!input.trim()) throw new CurlError("empty");
  const tokens = tokenize(input.trim());
  if (tokens.length === 0) throw new CurlError("empty");
  let i = tokens[0] === "curl" ? 1 : 0;

  const positional: string[] = [];
  let urlFlag = "";
  let method = "";
  let head = false;
  let get = false;
  let json = false;
  const headers: Array<[string, string]> = [];
  const dataParts: Array<{ text: string; sep: string }> = [];
  const form: FormField[] = [];
  let uploadFile: string | null = null;
  let basicAuth: ParsedCurl["basicAuth"] = null;
  let insecure = false;
  const warnings: string[] = [];

  const fileNote = (flag: string, path: string) =>
    warnings.push(`curl ${flag} reads ${JSON.stringify(path)} from disk; this code sends the literal text instead.`);

  const apply = (name: string, value: string) => {
    switch (name) {
      case "header": {
        if (value.startsWith("@")) {
          fileNote("-H @file", value.slice(1));
          break;
        }
        const semi = value.match(/^([^:;]+);$/);
        if (semi) {
          headers.push([semi[1].trim(), ""]);
          break;
        }
        const idx = value.indexOf(":");
        // `Name:` with no value removes a header curl would add; nothing to emit.
        if (idx > 0 && value.slice(idx + 1).trim()) {
          headers.push([value.slice(0, idx).trim(), value.slice(idx + 1).trim()]);
        }
        break;
      }
      case "request":
        if (!METHOD_RE.test(value)) throw new CurlError("invalidMethod", value);
        method = value.toUpperCase();
        break;
      case "data":
      case "data-ascii":
      case "data-binary":
        if (value.startsWith("@")) fileNote(`--${name} @file`, value.slice(1));
        dataParts.push({ text: value, sep: "&" });
        break;
      case "data-raw":
        dataParts.push({ text: value, sep: "&" });
        break;
      case "data-urlencode": {
        const eq = value.indexOf("=");
        const at = value.indexOf("@");
        let text: string;
        if (at >= 0 && (eq < 0 || at < eq)) {
          fileNote("--data-urlencode name@file", value.slice(at + 1));
          text = value;
        } else if (eq >= 0) {
          // curl expects the name part to be encoded already.
          text = `${value.slice(0, eq)}${eq > 0 ? "=" : ""}${curlEscape(value.slice(eq + 1))}`;
        } else {
          text = curlEscape(value);
        }
        dataParts.push({ text, sep: "&" });
        break;
      }
      case "json":
        if (value.startsWith("@")) fileNote("--json @file", value.slice(1));
        // Repeated --json values are concatenated as-is.
        dataParts.push({ text: value, sep: "" });
        json = true;
        break;
      case "user": {
        const c = value.indexOf(":");
        basicAuth = c >= 0 ? { user: value.slice(0, c), pass: value.slice(c + 1) } : { user: value, pass: "" };
        break;
      }
      case "user-agent":
        headers.push(["User-Agent", value]);
        break;
      case "referer":
        headers.push(["Referer", value]);
        break;
      case "cookie":
        if (value.includes("=")) headers.push(["Cookie", value]);
        else fileNote("-b cookie-file", value);
        break;
      case "oauth2-bearer":
        headers.push(["Authorization", `Bearer ${value}`]);
        break;
      case "url":
        urlFlag ||= value;
        break;
      case "form": {
        const eq = value.indexOf("=");
        if (eq > 0) form.push(parseFormValue(value.slice(0, eq), value.slice(eq + 1)));
        break;
      }
      case "form-string": {
        const eq = value.indexOf("=");
        if (eq > 0) form.push({ name: value.slice(0, eq), value: value.slice(eq + 1), kind: "text" });
        break;
      }
      case "upload-file":
        uploadFile = value;
        break;
      case "insecure":
        insecure = true;
        break;
      case "head":
        head = true;
        break;
      case "get":
        get = true;
        break;
      default:
        if (UNSUPPORTED_REQUEST.has(name)) {
          warnings.push(
            `curl --${name}${value ? ` ${JSON.stringify(value)}` : ""} is not supported by this converter and was ignored.`,
          );
        }
        break;
    }
  };

  while (i < tokens.length) {
    const t = tokens[i++];
    if (t.startsWith("--") && t.length > 2) {
      const eq = t.indexOf("=");
      const name = eq > 0 ? t.slice(2, eq) : t.slice(2);
      if (LONG_VALUE.has(name)) {
        apply(name, eq > 0 ? t.slice(eq + 1) : (tokens[i++] ?? ""));
      } else {
        // Unknown long options are treated as booleans so they never consume
        // the URL; known value options are listed in LONG_VALUE.
        apply(name, "");
      }
      continue;
    }
    if (t.startsWith("-") && t.length > 1) {
      // A cluster such as -sSL, or a short option with an attached value (-XPOST).
      for (let j = 1; j < t.length; j++) {
        const ch = t[j];
        if (ch in SHORT_VALUE) {
          const value = j + 1 < t.length ? t.slice(j + 1) : (tokens[i++] ?? "");
          if (SHORT_VALUE[ch]) apply(SHORT_VALUE[ch], value);
          break;
        }
        if (ch in SHORT_BOOL) apply(SHORT_BOOL[ch], "");
      }
      continue;
    }
    positional.push(t);
  }

  let url = urlFlag || positional.find((p) => p.includes("://")) || positional[0] || "";
  if (!url) throw new CurlError("missingUrl");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = `http://${url}`;

  let body: string | null = dataParts.length
    ? dataParts.map((p, idx) => (idx === 0 ? p.text : p.sep + p.text)).join("")
    : null;

  if (get && body !== null) {
    // curl/libcurl sends parameters before the fragment, never after it.
    const i = url.indexOf("#");
    const head = i < 0 ? url : url.slice(0, i);
    const tail = i < 0 ? "" : url.slice(i);
    url = `${head}${head.includes("?") ? "&" : "?"}${body}${tail}`;
    body = null;
  }
  if (form.length > 0) body = null;

  if (body !== null) {
    if (json) {
      if (!findHeader(headers, CONTENT_TYPE)) headers.push([CONTENT_TYPE, "application/json"]);
      if (!findHeader(headers, "Accept")) headers.push(["Accept", "application/json"]);
    } else if (!findHeader(headers, CONTENT_TYPE)) {
      headers.push([CONTENT_TYPE, "application/x-www-form-urlencoded"]);
    }
  }

  if (!method) {
    if (head) method = "HEAD";
    else if (get) method = "GET";
    else if (uploadFile !== null) method = "PUT";
    else if (body !== null || form.length > 0) method = "POST";
    else method = "GET";
  }

  return {
    url,
    method,
    headers,
    body,
    form: form.length > 0 ? form : null,
    uploadFile,
    basicAuth,
    insecure,
    warnings,
  };
}

/* ---------------- emitters ---------------- */

const jsStr = (s: string) => JSON.stringify(s);

/** Request headers to emit; a boundary-less multipart Content-Type is left to the client. */
function emittedHeaders(p: ParsedCurl): Array<[string, string]> {
  if (!p.form) return p.headers;
  return p.headers.filter(
    ([k, v]) => !(k.toLowerCase() === "content-type" && /^multipart\//i.test(v) && !/boundary=/i.test(v)),
  );
}

/** The parsed JSON body, when the request declares JSON and the body parses. */
function jsonBody(p: ParsedCurl): { value: unknown } | null {
  if (p.body === null) return null;
  const ct = findHeader(p.headers, CONTENT_TYPE)?.[1] ?? "";
  if (!ct.toLowerCase().includes("json")) return null;
  try {
    return { value: JSON.parse(p.body) };
  } catch {
    return null;
  }
}

/** A comment line that user-controlled text cannot terminate. */
function note(prefix: string, text: string): string {
  return `${prefix} NOTE: ${text.replace(/[\r\n\u2028\u2029]+/g, " ").replace(/\*\//g, "* /")}`;
}

const formFilename = (f: FormField) => f.filename ?? basename(f.value);

/** `const form = new FormData(); ...` lines shared by the JavaScript targets. */
function jsFormLines(form: FormField[]): string[] {
  const lines = [`const form = new FormData();`];
  for (const f of form) {
    if (f.kind === "file") {
      const type = f.contentType ? `, { type: ${jsStr(f.contentType)} }` : "";
      lines.push(
        `form.append(${jsStr(f.name)}, new Blob([await readFile(${jsStr(f.value)})]${type}), ${jsStr(formFilename(f))});`,
      );
    } else if (f.kind === "textFile") {
      lines.push(`form.append(${jsStr(f.name)}, await readFile(${jsStr(f.value)}, "utf8"));`);
    } else {
      lines.push(`form.append(${jsStr(f.name)}, ${jsStr(f.value)});`);
    }
  }
  return lines;
}

const needsReadFile = (p: ParsedCurl) => Boolean(p.form?.some((f) => f.kind !== "text"));

const indentJson = (value: unknown, pad: string) => JSON.stringify(value, null, 2).replace(/\n/g, `\n${pad}`);

function emitFetch(p: ParsedCurl): string {
  const lines: string[] = [];
  if (needsReadFile(p) || p.uploadFile !== null) lines.push(`import { readFile } from "node:fs/promises";`);
  if (p.insecure) lines.push(`// requires: npm i undici`, `import { Agent } from "undici";`);
  if (lines.length > 0) lines.push(``);
  for (const w of p.warnings) lines.push(note("//", w));
  if (p.form) lines.push(...jsFormLines(p.form), ``);
  lines.push(`const res = await fetch(${jsStr(p.url)}, {`);
  lines.push(`  method: ${jsStr(p.method)},`);
  const headerLines = emittedHeaders(p).map(([k, v]) => `    ${jsStr(k)}: ${jsStr(v)},`);
  if (p.basicAuth) {
    const token = `${p.basicAuth.user}:${p.basicAuth.pass}`;
    // `btoa` is Latin-1 only; Buffer matches curl's UTF-8 credentials.
    headerLines.push(`    "Authorization": \`Basic \${Buffer.from(${jsStr(token)}, "utf8").toString("base64")}\`,`);
  }
  if (headerLines.length > 0) lines.push(`  headers: {`, ...headerLines, `  },`);
  const json = jsonBody(p);
  if (p.form) lines.push(`  body: form,`);
  else if (p.uploadFile !== null) lines.push(`  body: await readFile(${jsStr(p.uploadFile)}),`);
  else if (json) lines.push(`  body: JSON.stringify(${indentJson(json.value, "  ")}),`);
  else if (p.body !== null) lines.push(`  body: ${jsStr(p.body)},`);
  // Node's fetch is undici: a custom dispatcher is how -k is expressed.
  if (p.insecure) lines.push(`  dispatcher: new Agent({ connect: { rejectUnauthorized: false } }),`);
  lines.push(`});`);
  lines.push(`const data = await res.json();`);
  lines.push(`console.log(data);`);
  return lines.join("\n") + "\n";
}

function emitAxios(p: ParsedCurl): string {
  const lines: string[] = [`import axios from "axios";`];
  if (p.insecure) lines.push(`import https from "node:https";`);
  if (needsReadFile(p) || p.uploadFile !== null) lines.push(`import { readFile } from "node:fs/promises";`);
  lines.push(``);
  for (const w of p.warnings) lines.push(note("//", w));
  if (p.form) lines.push(...jsFormLines(p.form), ``);
  lines.push(`const res = await axios({`);
  lines.push(`  method: ${jsStr(p.method.toLowerCase())},`);
  lines.push(`  url: ${jsStr(p.url)},`);
  const headers = emittedHeaders(p);
  if (headers.length > 0) {
    lines.push(`  headers: {`, ...headers.map(([k, v]) => `    ${jsStr(k)}: ${jsStr(v)},`), `  },`);
  }
  if (p.basicAuth) {
    lines.push(`  auth: { username: ${jsStr(p.basicAuth.user)}, password: ${jsStr(p.basicAuth.pass)} },`);
  }
  const json = jsonBody(p);
  if (p.form) lines.push(`  data: form,`);
  else if (p.uploadFile !== null) lines.push(`  data: await readFile(${jsStr(p.uploadFile)}),`);
  // axios drops a `null` body, so a JSON null is sent as its text.
  else if (json && json.value !== null) lines.push(`  data: ${indentJson(json.value, "  ")},`);
  else if (p.body !== null) lines.push(`  data: ${jsStr(p.body)},`);
  if (p.insecure) lines.push(`  httpsAgent: new https.Agent({ rejectUnauthorized: false }),`);
  lines.push(`});`);
  lines.push(`console.log(res.data);`);
  return lines.join("\n") + "\n";
}

const pyStr = (s: string) => JSON.stringify(s);

/** A JSON value as a Python literal (True/False/None, 4-space indent). */
function pyLiteral(value: unknown, depth = 0): string {
  if (value === null) return "None";
  if (value === true) return "True";
  if (value === false) return "False";
  if (typeof value === "string") return pyStr(value);
  if (typeof value === "number") return JSON.stringify(value);
  const pad = "    ".repeat(depth + 1);
  const end = "    ".repeat(depth);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return `[\n${value.map((v) => `${pad}${pyLiteral(v, depth + 1)},`).join("\n")}\n${end}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return "{}";
  return `{\n${entries.map(([k, v]) => `${pad}${pyStr(k)}: ${pyLiteral(v, depth + 1)},`).join("\n")}\n${end}}`;
}

function emitPython(p: ParsedCurl): string {
  const lines: string[] = [`import requests`, ``, `url = ${pyStr(p.url)}`];
  const headers = emittedHeaders(p);
  lines.push(
    headers.length
      ? `headers = {\n${headers.map(([k, v]) => `    ${pyStr(k)}: ${pyStr(v)},`).join("\n")}\n}`
      : `headers = {}`,
  );
  const kwargs = [`headers=headers`];
  if (p.basicAuth) {
    lines.push(`auth = (${pyStr(p.basicAuth.user)}, ${pyStr(p.basicAuth.pass)})`);
    kwargs.push(`auth=auth`);
  }

  // Files are opened in a `with` block so the handles are closed.
  const handles: string[] = [];
  const open = (path: string, mode: string) => {
    handles.push(`open(${pyStr(path)}, ${pyStr(mode)}) as f${handles.length + 1}`);
    return `f${handles.length}`;
  };
  const inner: string[] = [];
  const json = jsonBody(p);
  if (p.form) {
    const entries = p.form.map((f) => {
      if (f.kind === "file") {
        const type = f.contentType ? `, ${pyStr(f.contentType)}` : "";
        return `    (${pyStr(f.name)}, (${pyStr(formFilename(f))}, ${open(f.value, "rb")}${type})),`;
      }
      if (f.kind === "textFile") return `    (${pyStr(f.name)}, (None, ${open(f.value, "r")}.read())),`;
      return `    (${pyStr(f.name)}, (None, ${pyStr(f.value)})),`;
    });
    // A list (not a dict) keeps repeated field names.
    inner.push(`files = [\n${entries.join("\n")}\n]`);
    kwargs.push(`files=files`);
  } else if (p.uploadFile !== null) {
    kwargs.push(`data=${open(p.uploadFile, "rb")}`);
  } else if (json) {
    if (json.value === null) {
      // requests treats `json=None` as no body, so a JSON null is sent as its text.
      lines.push(`data = "null"`);
      kwargs.push(`data=data`);
    } else {
      lines.push(`payload = ${pyLiteral(json.value)}`);
      kwargs.push(`json=payload`);
    }
  } else if (p.body !== null) {
    lines.push(`data = ${pyStr(p.body)}`);
    kwargs.push(`data=data`);
  }
  if (p.insecure) kwargs.push(`verify=False`);
  for (const w of p.warnings) lines.push(note("#", w));
  inner.push(`response = requests.request(${pyStr(p.method)}, url, ${kwargs.join(", ")})`);
  if (handles.length > 0) {
    lines.push(`with ${handles.join(", ")}:`);
    for (const l of inner) lines.push(l.replace(/^/gm, "    "));
  } else {
    lines.push(...inner);
  }
  lines.push(`print(response.status_code)`);
  lines.push(`print(response.text)`);
  return lines.join("\n") + "\n";
}

const goStr = (s: string) => JSON.stringify(s);

const GO_PANIC = [`\tif err != nil {`, `\t\tpanic(err)`, `\t}`];

/** Go's multipart quoting for Content-Disposition parameters. */
const goQuote = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

function emitGo(p: ParsedCurl): string {
  const imports = new Set(["fmt", "io", "net/http"]);
  const body: string[] = [];
  let reader = "nil";
  const block = (lines: string[]) => lines.map((l) => `\t${l}`);
  if (p.form) {
    imports.add("bytes").add("mime/multipart");
    body.push(`\tvar body bytes.Buffer`, `\tmw := multipart.NewWriter(&body)`);
    for (const f of p.form) {
      if (f.kind === "text") {
        body.push(`\tif err := mw.WriteField(${goStr(f.name)}, ${goStr(f.value)}); err != nil {`, `\t\tpanic(err)`, `\t}`);
        continue;
      }
      imports.add("os");
      if (f.kind === "textFile") {
        body.push(
          `\t{`,
          ...block([`\tdata, err := os.ReadFile(${goStr(f.value)})`, ...GO_PANIC]),
          ...block([`\tif err := mw.WriteField(${goStr(f.name)}, string(data)); err != nil {`, `\t\tpanic(err)`, `\t}`]),
          `\t}`,
        );
        continue;
      }
      let create = `\tpart, err := mw.CreateFormFile(${goStr(f.name)}, ${goStr(formFilename(f))})`;
      const typed: string[] = [];
      if (f.contentType) {
        imports.add("net/textproto");
        const disposition = `form-data; name="${goQuote(f.name)}"; filename="${goQuote(formFilename(f))}"`;
        typed.push(
          `\th := make(textproto.MIMEHeader)`,
          `\th.Set("Content-Disposition", ${goStr(disposition)})`,
          `\th.Set("Content-Type", ${goStr(f.contentType)})`,
        );
        create = `\tpart, err := mw.CreatePart(h)`;
      }
      // Each file lives in its own block so `f`, `part` and `err` never clash.
      body.push(
        `\t{`,
        ...block([
          `\tf, err := os.Open(${goStr(f.value)})`,
          ...GO_PANIC,
          `\tdefer f.Close()`,
          ...typed,
          create,
          ...GO_PANIC,
          `\tif _, err := io.Copy(part, f); err != nil {`,
          `\t\tpanic(err)`,
          `\t}`,
        ]),
        `\t}`,
      );
    }
    body.push(`\tif err := mw.Close(); err != nil {`, `\t\tpanic(err)`, `\t}`);
    reader = "&body";
  } else if (p.uploadFile !== null) {
    imports.add("os");
    body.push(`\tf, err := os.Open(${goStr(p.uploadFile)})`, ...GO_PANIC, `\tdefer f.Close()`);
    reader = "f";
  } else if (p.body !== null) {
    imports.add("strings");
    body.push(`\tbody := strings.NewReader(${goStr(p.body)})`);
    reader = "body";
  }
  if (p.insecure) imports.add("crypto/tls");

  const lines: string[] = [`package main`, ``, `import (`];
  for (const imp of [...imports].sort()) lines.push(`\t${goStr(imp)}`);
  lines.push(`)`, ``, `func main() {`);
  for (const w of p.warnings) lines.push(note("\t//", w));
  lines.push(...body);
  lines.push(`\treq, err := http.NewRequest(${goStr(p.method)}, ${goStr(p.url)}, ${reader})`, ...GO_PANIC);
  // `Add` (not `Set`) keeps repeated request headers.
  for (const [k, v] of emittedHeaders(p)) lines.push(`\treq.Header.Add(${goStr(k)}, ${goStr(v)})`);
  if (p.form) lines.push(`\treq.Header.Set("Content-Type", mw.FormDataContentType())`);
  if (p.basicAuth) {
    lines.push(`\treq.SetBasicAuth(${goStr(p.basicAuth.user)}, ${goStr(p.basicAuth.pass)})`);
  }
  if (p.insecure) {
    lines.push(
      `\tclient := &http.Client{Transport: &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}}`,
    );
  } else {
    lines.push(`\tclient := http.DefaultClient`);
  }
  lines.push(`\tres, err := client.Do(req)`, ...GO_PANIC);
  lines.push(`\tdefer res.Body.Close()`);
  lines.push(`\tdata, _ := io.ReadAll(res.Body)`);
  lines.push(`\tfmt.Println(res.StatusCode)`);
  lines.push(`\tfmt.Println(string(data))`);
  lines.push(`}`);
  return lines.join("\n") + "\n";
}

function shQuote(v: string): string {
  if (v === "") return "''";
  if (/^[A-Za-z0-9_@%+=:,./-]+$/.test(v)) return v;
  return `'${v.replace(/'/g, `'\\''`)}'`;
}

/** Escapes HTTPie item separators inside a key or value. */
const httpieEscape = (s: string) => s.replace(/[\\:=@]/g, "\\$&");

function emitHttpie(p: ParsedCurl): string {
  const lines = p.warnings.map((w) => note("#", w));
  const parts = [`http`];
  if (p.insecure) parts.push(`--verify=no`);
  if (p.form) parts.push(`--multipart`);
  if (p.basicAuth) parts.push(`-a`, shQuote(`${p.basicAuth.user}:${p.basicAuth.pass}`));
  parts.push(shQuote(p.method), shQuote(p.url));
  for (const [k, v] of emittedHeaders(p))
    // The value's backslashes must survive splitHttpieItem's un-escaping on
    // the way back (e.g. `a\\:b` would otherwise read as `a:b`).
    parts.push(shQuote(`${httpieEscape(k)}:${v.replace(/\\/g, "\\\\")}`));
  const json = jsonBody(p);
  if (p.form) {
    for (const f of p.form) {
      const key = httpieEscape(f.name);
      if (f.kind === "file") {
        const filename = f.filename ? `;filename=${f.filename}` : "";
        parts.push(shQuote(`${key}@${f.value}${f.contentType ? `;type=${f.contentType}` : ""}${filename}`));
      }
      else if (f.kind === "textFile") parts.push(shQuote(`${key}=@${f.value}`));
      // `=@` would read a file and `==` makes a query item; an escaped leading
      // `@`/`=` stays literal.
      else parts.push(shQuote(`${key}=${f.value.replace(/^[@=]/, "\\$&")}`));
    }
  } else if (json && json.value !== null && typeof json.value === "object" && !Array.isArray(json.value)) {
    for (const [k, v] of Object.entries(json.value as Record<string, unknown>)) {
      if (typeof v === "string") parts.push(shQuote(`${httpieEscape(k)}=${v.replace(/^[@=]/, "\\$&")}`));
      else parts.push(shQuote(`${httpieEscape(k)}:=${JSON.stringify(v)}`));
    }
  } else if (p.uploadFile === null && p.body !== null) {
    parts.push(shQuote(`--raw=${p.body}`));
  }
  if (p.uploadFile !== null) parts.push(`<`, shQuote(p.uploadFile));
  lines.push(parts.join(" "));
  return lines.join("\n") + "\n";
}

function emitNode(p: ParsedCurl): string {
  const lines: string[] = [`import https from "node:https";`, `import http from "node:http";`];
  if (needsReadFile(p)) lines.push(`import { readFile } from "node:fs/promises";`);
  if (p.uploadFile !== null) lines.push(`import { createReadStream } from "node:fs";`);
  lines.push(``);
  for (const w of p.warnings) lines.push(note("//", w));
  if (p.form) {
    // Response serializes the FormData and picks the multipart boundary.
    lines.push(...jsFormLines(p.form));
    lines.push(`const payload = new Response(form);`);
    lines.push(`const body = Buffer.from(await payload.arrayBuffer());`, ``);
  }
  lines.push(`const url = new URL(${jsStr(p.url)});`);
  lines.push(`const lib = url.protocol === "https:" ? https : http;`);
  lines.push(`const req = lib.request(url, {`);
  lines.push(`  method: ${jsStr(p.method)},`);
  const headerLines = emittedHeaders(p).map(([k, v]) => `    ${jsStr(k)}: ${jsStr(v)},`);
  if (p.form) headerLines.push(`    "Content-Type": payload.headers.get("content-type"),`);
  if (headerLines.length > 0) lines.push(`  headers: {`, ...headerLines, `  },`);
  if (p.basicAuth) lines.push(`  auth: ${jsStr(`${p.basicAuth.user}:${p.basicAuth.pass}`)},`);
  if (p.insecure) lines.push(`  rejectUnauthorized: false,`);
  lines.push(`}, (res) => {`);
  lines.push(`  let data = "";`);
  lines.push(`  res.on("data", (c) => (data += c));`);
  lines.push(`  res.on("end", () => console.log(res.statusCode, data));`);
  lines.push(`});`);
  if (p.uploadFile !== null) {
    lines.push(`createReadStream(${jsStr(p.uploadFile)}).pipe(req);`);
  } else {
    if (p.form) lines.push(`req.write(body);`);
    else if (p.body !== null) lines.push(`req.write(${jsStr(p.body)});`);
    lines.push(`req.end();`);
  }
  return lines.join("\n") + "\n";
}

export function curlToCode(input: string, target: CurlTarget): string {
  const parsed = parseCurl(input);
  switch (target) {
    case "fetch":  return emitFetch(parsed);
    case "axios":  return emitAxios(parsed);
    case "python": return emitPython(parsed);
    case "go":     return emitGo(parsed);
    case "httpie": return emitHttpie(parsed);
    case "node":   return emitNode(parsed);
  }
}

/* ---------------- code -> curl (reverse) ---------------- */

export type CodeSource = "fetch" | "axios" | "python" | "httpie" | "node";

function formArg(f: FormField): string {
  if (f.kind === "text") {
    // --form-string keeps a leading @ or < and any ;type= text literal.
    const literal = /^[@<]/.test(f.value) || f.value.includes(";");
    return `${literal ? "--form-string" : "-F"} ${shQuote(`${f.name}=${f.value}`)}`;
  }
  let v = `${f.name}=${f.kind === "file" ? "@" : "<"}${f.value}`;
  if (f.contentType) v += `;type=${f.contentType}`;
  if (f.filename && f.filename !== basename(f.value)) v += `;filename=${f.filename}`;
  return `-F ${shQuote(v)}`;
}

export function emitCurl(p: ParsedCurl): string {
  // The method and URL end up on the command line, so they are validated at
  // this single choke point for every reverse source (fetch, axios, ...).
  if (!METHOD_RE.test(p.method)) throw new CurlError("invalidMethod", p.method);
  // Mirrors parseCurl: a scheme-less URL gets http:// so it can never be
  // mistaken for a curl option (`fetch("-o/tmp/x")` -> `http://-o/tmp/x`).
  const url = /^[a-z][a-z0-9+.-]*:\/\//i.test(p.url) ? p.url : `http://${p.url}`;
  const lines: string[] = [];
  const first = ["curl"];
  const hasBody = p.body !== null || p.form;
  // With a body curl infers POST, so an explicit `-X GET` must be kept.
  const implied = p.uploadFile !== null ? "PUT" : hasBody ? "" : "GET";
  // METHOD_RE accepts every HTTP token char, and some are shell syntax (` $ | & ' * #), so the method is quoted too.
  if (p.method && p.method !== implied) first.push("-X", shQuote(p.method));
  for (const [k, v] of p.headers) {
    // `-H 'Name;'` is curl's canonical empty value; parseCurl maps it back to ["Name", ""].
    lines.push(`  -H ${shQuote(v === "" ? `${k};` : `${k}: ${v}`)}`);
  }
  if (p.basicAuth) lines.push(`  -u ${shQuote(`${p.basicAuth.user}:${p.basicAuth.pass}`)}`);
  if (p.insecure) lines.push("  -k");
  if (p.form) {
    for (const f of p.form) lines.push(`  ${formArg(f)}`);
  } else if (p.uploadFile !== null) {
    lines.push(`  -T ${shQuote(p.uploadFile)}`);
  } else if (p.body !== null) {
    lines.push(`  --data-raw ${shQuote(p.body)}`);
  }
  // `--` guards the URL: everything after it is a URL, never an option.
  const parts = [first.join(" "), ...lines, `  -- ${shQuote(url)}`];
  const command = parts.length === 2 ? `${first.join(" ")} -- ${shQuote(url)}` : parts.join(" \\\n");
  if (p.warnings.length === 0) return command;
  return `${command}\n${p.warnings.map((w) => note("#", w)).join("\n")}`;
}

const JS_ESCAPES: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", 0: "\0" };

/** Reads a quoted JS/Python string literal at `start`; returns its value and end index. */
function readStringLiteral(src: string, start: number): [string, number] | null {
  const q = src[start];
  if (q !== '"' && q !== "'" && q !== "`") return null;
  let out = "";
  let i = start + 1;
  while (i < src.length && src[i] !== q) {
    if (src[i] === "\\" && i + 1 < src.length) {
      const e = src[i + 1];
      const hex = e === "x" ? src.slice(i + 2, i + 4) : e === "u" ? src.slice(i + 2, i + 6) : "";
      if (hex && /^[0-9a-fA-F]+$/.test(hex) && hex.length === (e === "x" ? 2 : 4)) {
        out += String.fromCharCode(parseInt(hex, 16));
        i += 2 + hex.length;
      } else {
        out += JS_ESCAPES[e] ?? e;
        i += 2;
      }
      continue;
    }
    out += src[i++];
  }
  return i < src.length ? [out, i + 1] : null;
}

/** The value of an expression that is exactly one string literal, else null. */
function stringValue(expr: string): string | null {
  const t = expr.trim();
  const r = readStringLiteral(t, 0);
  return r && r[1] === t.length ? r[0] : null;
}

type IdentResolver = (name: string, args: string | null) => unknown | undefined;

/**
 * Converts a JS or Python literal (objects, arrays, tuples, strings in any
 * quote style, comments, trailing commas, True/False/None) to a value.
 * String contents are never touched, so `"https://a"` keeps its `//`.
 * Returns undefined when the text is not a plain literal.
 */
function parseLiteral(src: string, resolve?: IdentResolver): { value: unknown } | undefined {
  let out = "";
  let i = 0;
  const closing = (c: string) => {
    out = out.replace(/,\s*$/, "");
    out += c;
  };
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "#") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    const str = readStringLiteral(src, i);
    if (str) {
      out += JSON.stringify(str[0]);
      i = str[1];
      continue;
    }
    if (c === "{" || c === "[" || c === ":" || c === ",") {
      out += c;
      i++;
      continue;
    }
    if (c === "}" || c === "]") {
      closing(c);
      i++;
      continue;
    }
    // Python tuples become arrays.
    if (c === "(") {
      out += "[";
      i++;
      continue;
    }
    if (c === ")") {
      closing("]");
      i++;
      continue;
    }
    const num = src.slice(i).match(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
    if (num) {
      out += num[0];
      i += num[0].length;
      continue;
    }
    const ident = src.slice(i).match(/^[A-Za-z_$][\w$.]*/);
    if (!ident) return undefined;
    const name = ident[0];
    i += name.length;
    const after = src.slice(i).match(/^\s*/)![0];
    if (src[i + after.length] === ":" && src[i + after.length + 1] !== "=") {
      out += JSON.stringify(name);
      continue;
    }
    if (name === "true" || name === "True") out += "true";
    else if (name === "false" || name === "False") out += "false";
    else if (name === "null" || name === "None" || name === "undefined") out += "null";
    else {
      let args: string | null = null;
      if (src[i + after.length] === "(") {
        const block = extractBalanced(src, i + after.length, "(", ")");
        if (!block) return undefined;
        args = block.slice(1, -1);
        i += after.length + block.length;
      }
      const v = resolve?.(name, args);
      if (v === undefined) return undefined;
      out += JSON.stringify(v);
    }
  }
  try {
    return { value: JSON.parse(out) };
  } catch {
    return undefined;
  }
}

function extractBalanced(src: string, openIdx: number, open: string, close: string): string | null {
  if (src[openIdx] !== open) return null;
  let depth = 0;
  let i = openIdx;
  while (i < src.length) {
    const c = src[i];
    const str = readStringLiteral(src, i);
    if (str) {
      i = str[1];
      continue;
    }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return src.slice(openIdx, i + 1);
    }
    i++;
  }
  return null;
}

/** Splits top-level comma-separated items, ignoring commas in strings and brackets. */
function splitTopLevel(src: string): string[] {
  const parts: string[] = [];
  let buf = "";
  let depth = 0;
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const str = readStringLiteral(src, i);
    if (str) {
      buf += src.slice(i, str[1]);
      i = str[1];
      continue;
    }
    if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (c === "," && depth === 0) {
      parts.push(buf);
      buf = "";
      i++;
      continue;
    }
    buf += c;
    i++;
  }
  if (buf.trim()) parts.push(buf);
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Top-level `key: expression` pairs of an object literal (including braces). */
function objectProps(obj: string): Map<string, string> {
  const props = new Map<string, string>();
  for (const part of splitTopLevel(obj.trim().slice(1, -1))) {
    const key = part.match(/^(?:(['"])((?:[^\\]|\\.)*?)\1|([A-Za-z_$][\w$]*))\s*:/);
    if (key) props.set(key[2] ?? key[3], part.slice(key[0].length).trim());
  }
  return props;
}

/** The argument list of the first call matching `re`, split into expressions. */
function callArgs(src: string, re: RegExp, what: string): { args: string[]; match: RegExpMatchArray } {
  const m = src.match(re);
  if (!m || m.index === undefined) throw new CurlError("notFound", what);
  const block = extractBalanced(src, m.index + m[0].length - 1, "(", ")");
  if (!block) throw new CurlError("unbalanced", what);
  return { args: splitTopLevel(block.slice(1, -1)), match: m };
}

const BASIC_BTOA =
  /^Basic \$\{(?:btoa\((['"`])(.*)\1\)|Buffer\.from\((['"`])(.*)\3, "utf8"\)\.toString\("base64"\))\}$/;

/** Headers from an object literal; values that are not string literals are skipped. */
function jsHeaders(expr: string | undefined, p: ParsedCurl): void {
  if (!expr || !expr.startsWith("{")) return;
  for (const [k, v] of objectProps(expr)) {
    const value = stringValue(v);
    if (value === null) continue;
    const basic = value.match(BASIC_BTOA);
    if (k.toLowerCase() === "authorization" && basic) {
      p.basicAuth = splitAuth(basic[2] ?? basic[4] ?? "");
      continue;
    }
    p.headers.push([k, value]);
  }
}

function splitAuth(v: string): { user: string; pass: string } {
  const c = v.indexOf(":");
  return c >= 0 ? { user: v.slice(0, c), pass: v.slice(c + 1) } : { user: v, pass: "" };
}

/** `form.append(...)` calls as multipart fields. */
function jsFormAppends(src: string): FormField[] {
  const fields: FormField[] = [];
  for (const m of src.matchAll(/\.append\s*\(/g)) {
    const block = extractBalanced(src, m.index! + m[0].length - 1, "(", ")");
    if (!block) continue;
    const [nameExpr, valueExpr, filenameExpr] = splitTopLevel(block.slice(1, -1));
    const name = nameExpr ? stringValue(nameExpr) : null;
    if (name === null || !valueExpr) continue;
    const text = stringValue(valueExpr);
    if (text !== null) {
      fields.push({ name, value: text, kind: "text" });
      continue;
    }
    const read = valueExpr.match(/readFile\s*\(\s*((['"`])(?:[^\\]|\\.)*?\2)\s*(,\s*['"]utf-?8['"]\s*)?\)/);
    if (!read) continue;
    const path = stringValue(read[1]) ?? "";
    const field: FormField = { name, value: path, kind: read[3] ? "textFile" : "file" };
    const type = valueExpr.match(/type\s*:\s*((['"`])(?:[^\\]|\\.)*?\2)/);
    if (type) field.contentType = stringValue(type[1]) ?? undefined;
    const filename = filenameExpr ? stringValue(filenameExpr) : null;
    if (filename !== null && filename !== basename(path)) field.filename = filename;
    fields.push(field);
  }
  return fields;
}

function emptyParsed(url = ""): ParsedCurl {
  return {
    url, method: "GET", headers: [], body: null, form: null, uploadFile: null,
    basicAuth: null, insecure: false, warnings: [],
  };
}

/** Applies a JS body expression (`JSON.stringify(..)`, string, form, readFile).
 *  Returns false when the expression could not be translated to anything. */
function jsBody(expr: string | undefined, src: string, p: ParsedCurl, jsonIsObject: boolean): boolean {
  if (!expr) return true;
  const stringify = expr.match(/^JSON\.stringify\s*\(/);
  if (stringify) {
    const block = extractBalanced(expr, stringify[0].length - 1, "(", ")");
    const lit = block ? parseLiteral(block.slice(1, -1)) : undefined;
    p.body = lit ? JSON.stringify(lit.value) : (block?.slice(1, -1).trim() ?? null);
    return true;
  }
  const text = stringValue(expr);
  if (text !== null) {
    p.body = text;
    return true;
  }
  const read = expr.match(/^await\s+readFile\s*\(\s*((['"`])(?:[^\\]|\\.)*?\2)\s*\)$/);
  if (read) {
    p.uploadFile = stringValue(read[1]);
    return true;
  }
  if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
    const fields = jsFormAppends(src);
    if (fields.length > 0) p.form = fields;
    return p.form !== null;
  }
  if (jsonIsObject && (expr.startsWith("{") || expr.startsWith("["))) {
    const lit = parseLiteral(expr);
    p.body = lit ? JSON.stringify(lit.value) : expr;
    return true;
  }
  return false;
}

function finishMethod(p: ParsedCurl, explicit: boolean): void {
  if (explicit) return;
  if (p.uploadFile !== null) p.method = "PUT";
  else if (p.body !== null || p.form) p.method = "POST";
}

const INSECURE_JS = /rejectUnauthorized\s*:\s*false/;

function parseFetchCode(src: string): ParsedCurl {
  const { args } = callArgs(src, /\bfetch\s*\(/, "fetch(...)");
  const url = args[0] ? stringValue(args[0]) : null;
  if (url === null) throw new CurlError("missingUrl");
  const p = emptyParsed(url);
  const opts = args[1]?.startsWith("{") ? objectProps(args[1]) : new Map<string, string>();
  const method = opts.get("method");
  if (method) p.method = (stringValue(method) ?? "GET").toUpperCase();
  jsHeaders(opts.get("headers"), p);
  if (!jsBody(opts.get("body"), src, p, false)) {
    p.warnings.push("the `body` expression could not be converted; the request body was dropped.");
  }
  p.insecure = INSECURE_JS.test(src);
  finishMethod(p, method !== undefined);
  return p;
}

function parseAxiosCode(src: string): ParsedCurl {
  const { args, match } = callArgs(
    src,
    /\baxios\s*(?:\.(request|get|post|put|patch|delete|head|options))?\s*\(/,
    "axios(...)",
  );
  const verb = match[1] && match[1] !== "request" ? match[1].toUpperCase() : null;
  let config = new Map<string, string>();
  let url: string | null = null;
  let data: string | undefined;
  if (args[0]?.startsWith("{")) {
    config = objectProps(args[0]);
    url = stringValue(config.get("url") ?? "");
    data = config.get("data");
  } else {
    url = args[0] ? stringValue(args[0]) : null;
    const hasData = verb !== null && !["GET", "DELETE", "HEAD", "OPTIONS"].includes(verb);
    if (hasData) data = args[1];
    const cfg = args[hasData ? 2 : 1];
    if (cfg?.startsWith("{")) config = objectProps(cfg);
  }
  if (url === null) throw new CurlError("missingUrl");
  const p = emptyParsed(url);
  const method = config.get("method");
  if (method) p.method = (stringValue(method) ?? "GET").toUpperCase();
  else if (verb) p.method = verb;
  jsHeaders(config.get("headers"), p);
  if (config.has("params")) {
    p.warnings.push("query parameters in `params` were not converted; add them to the URL.");
  }
  const auth = config.get("auth");
  if (auth?.startsWith("{")) {
    const a = objectProps(auth);
    p.basicAuth = { user: stringValue(a.get("username") ?? "") ?? "", pass: stringValue(a.get("password") ?? "") ?? "" };
  }
  if (!jsBody(data, src, p, true)) {
    p.warnings.push("the `data` expression could not be converted; the request body was dropped.");
  }
  p.insecure = INSECURE_JS.test(src);
  finishMethod(p, method !== undefined || verb !== null);
  return p;
}

function parseNodeCode(src: string): ParsedCurl {
  let url = "";
  const urlCtor = src.match(/new\s+URL\s*\(\s*((['"`])(?:[^\\]|\\.)*?\2)\s*\)/);
  if (urlCtor) url = stringValue(urlCtor[1]) ?? "";

  // Options are the object passed to .request(), or a named options object.
  let opts: Map<string, string> | null = null;
  const req = src.match(/\.request\s*\(/);
  if (req && req.index !== undefined) {
    const block = extractBalanced(src, req.index + req[0].length - 1, "(", ")");
    const obj = block ? splitTopLevel(block.slice(1, -1)).find((a) => a.startsWith("{")) : undefined;
    if (obj) opts = objectProps(obj);
  }
  if (!opts) {
    const named = src.match(/(?:const|let|var)\s+\w+\s*=\s*\{/);
    if (!named || named.index === undefined) throw new CurlError("notFound", "request options");
    const obj = extractBalanced(src, named.index + named[0].length - 1, "{", "}");
    if (!obj) throw new CurlError("unbalanced", "request options");
    opts = objectProps(obj);
  }
  if (!url) {
    const host = stringValue(opts.get("hostname") ?? opts.get("host") ?? "") ?? "";
    if (!host) throw new CurlError("missingUrl");
    const port = opts.get("port")?.match(/\d+/)?.[0];
    const path = stringValue(opts.get("path") ?? "") ?? "/";
    const https = /require\(['"](?:node:)?https['"]\)|from\s+['"](?:node:)?https['"]|https\.request/.test(src);
    url = `${https ? "https" : "http"}://${host}${port ? `:${port}` : ""}${path}`;
  }
  const p = emptyParsed(url);
  const method = opts.get("method");
  if (method) p.method = (stringValue(method) ?? "GET").toUpperCase();
  jsHeaders(opts.get("headers"), p);
  const auth = opts.get("auth");
  if (auth) {
    const a = stringValue(auth);
    if (a !== null) p.basicAuth = splitAuth(a);
  }
  p.insecure = opts.get("rejectUnauthorized") === "false";
  const stream = src.match(/createReadStream\s*\(\s*((['"`])(?:[^\\]|\\.)*?\2)\s*\)\s*\.pipe\s*\(/);
  const fields = jsFormAppends(src);
  if (stream) p.uploadFile = stringValue(stream[1]);
  else if (fields.length > 0) p.form = fields;
  else {
    // `req.write(...)` may be a string literal, JSON.stringify(...) or something
    // we cannot map; the last case becomes a NOTE instead of a silent loss.
    const write = src.match(/\.write\s*\(/);
    const block = write && write.index !== undefined
      ? extractBalanced(src, write.index + write[0].length - 1, "(", ")")
      : null;
    const arg = block ? block.slice(1, -1).trim() : "";
    if (arg) {
      if (!jsBody(arg, src, p, true)) {
        p.warnings.push(`req.write(${JSON.stringify(arg)}) could not be converted; the request body was dropped.`);
      }
    }
  }
  finishMethod(p, method !== undefined);
  return p;
}

const FILE_REF = "$file";

function parsePythonCode(src: string): ParsedCurl {
  // `with open("p", "rb") as f1` handles, by name.
  const handles = new Map<string, { path: string; text: boolean }>();
  for (const m of src.matchAll(/open\(\s*((['"])(?:[^\\]|\\.)*?\2)\s*(?:,\s*(['"])(\w+)\3\s*)?\)\s+as\s+(\w+)/g)) {
    handles.set(m[5], { path: stringValue(m[1]) ?? "", text: !(m[4] ?? "r").includes("b") });
  }
  const fileRef = (path: string, text: boolean) => ({ [FILE_REF]: path, text });
  const resolveIdent: IdentResolver = (name, args) => {
    if (args === null) {
      const h = handles.get(name);
      return h ? fileRef(h.path, h.text) : undefined;
    }
    if (name === "open") {
      const [pathExpr, modeExpr] = splitTopLevel(args);
      const path = pathExpr ? stringValue(pathExpr) : null;
      if (path === null) return undefined;
      return fileRef(path, !(modeExpr ? stringValue(modeExpr) ?? "r" : "r").includes("b"));
    }
    // `f1.read()` reads a text handle.
    const read = name.match(/^(\w+)\.read$/);
    if (read && handles.has(read[1])) return fileRef(handles.get(read[1])!.path, true);
    return undefined;
  };

  // Simple top-level assignments: name = literal.
  const vars = new Map<string, string>();
  for (const am of src.matchAll(/^[ \t]*([A-Za-z_]\w*)\s*=\s*/gm)) {
    const start = am.index! + am[0].length;
    const c = src[start];
    const close = c === "{" ? "}" : c === "[" ? "]" : c === "(" ? ")" : null;
    if (close) {
      const block = extractBalanced(src, start, c, close);
      if (block) vars.set(am[1], block);
    } else {
      const str = readStringLiteral(src, start);
      if (str) vars.set(am[1], src.slice(start, str[1]));
    }
  }
  const resolve = (expr: string) => vars.get(expr.trim()) ?? expr.trim();

  const { args, match } = callArgs(
    src,
    /requests\.(request|get|post|put|patch|delete|head|options)\s*\(/,
    "requests.*()",
  );
  const positional: string[] = [];
  const kwargs = new Map<string, string>();
  for (const a of args) {
    const kw = a.match(/^([A-Za-z_]\w*)\s*=(?!=)\s*([\s\S]*)$/);
    if (kw) kwargs.set(kw[1], kw[2].trim());
    else positional.push(a);
  }
  let method = match[1] === "request" ? (stringValue(positional.shift() ?? "") ?? "GET") : match[1];
  if (kwargs.has("method")) method = stringValue(kwargs.get("method")!) ?? method;
  const url = stringValue(resolve(kwargs.get("url") ?? positional[0] ?? ""));
  if (url === null) throw new CurlError("missingUrl");
  const p = emptyParsed(url);
  p.method = method.toUpperCase();

  const literal = (expr: string) => parseLiteral(resolve(expr), resolveIdent)?.value;
  const headers = kwargs.has("headers") ? literal(kwargs.get("headers")!) : undefined;
  if (headers && typeof headers === "object" && !Array.isArray(headers)) {
    for (const [k, v] of Object.entries(headers as Record<string, unknown>)) p.headers.push([k, v == null ? "" : String(v)]);
  }
  const auth = kwargs.has("auth") ? literal(kwargs.get("auth")!) : undefined;
  if (Array.isArray(auth) && auth.length === 2) p.basicAuth = { user: String(auth[0]), pass: String(auth[1]) };
  if (/^(False|0)$/.test(kwargs.get("verify") ?? "")) p.insecure = true;
  if (kwargs.has("params")) {
    p.warnings.push("query parameters in `params` were not converted; add them to the URL.");
  }

  const isFile = (v: unknown): v is { [FILE_REF]: string; text: boolean } =>
    typeof v === "object" && v !== null && FILE_REF in v;
  if (kwargs.has("files")) {
    const files = literal(kwargs.get("files")!);
    if (files === undefined) {
      p.warnings.push("the `files` expression could not be converted; the uploads were dropped.");
    }
    const entries: Array<[unknown, unknown]> = Array.isArray(files)
      ? files.filter(Array.isArray).map((e) => [e[0], e[1]] as [unknown, unknown])
      : files && typeof files === "object" ? Object.entries(files as Record<string, unknown>) : [];
    const fields: FormField[] = [];
    for (const [name, spec] of entries) {
      const tuple = Array.isArray(spec) ? spec : [null, spec];
      const [filename, value, type] = tuple;
      if (isFile(value)) {
        const field: FormField = { name: String(name), value: value[FILE_REF], kind: value.text && filename === null ? "textFile" : "file" };
        if (typeof type === "string") field.contentType = type;
        if (typeof filename === "string" && filename !== basename(value[FILE_REF])) field.filename = filename;
        fields.push(field);
      } else if (value != null) {
        fields.push({ name: String(name), value: String(value), kind: "text" });
      }
    }
    if (fields.length > 0) p.form = fields;
  } else if (kwargs.has("json")) {
    const json = parseLiteral(resolve(kwargs.get("json")!), resolveIdent);
    p.body = json ? JSON.stringify(json.value) : resolve(kwargs.get("json")!);
    if (!findHeader(p.headers, CONTENT_TYPE)) p.headers.push([CONTENT_TYPE, "application/json"]);
  } else if (kwargs.has("data")) {
    const value = literal(kwargs.get("data")!);
    if (value === undefined) {
      p.warnings.push("the `data` expression could not be converted; the request body was dropped.");
    } else if (isFile(value)) p.uploadFile = value[FILE_REF];
    else if (typeof value === "string") p.body = value;
    else if (value && typeof value === "object" && !Array.isArray(value)) {
      p.body = new URLSearchParams(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, String(v)])).toString();
    }
  }
  finishMethod(p, true);
  return p;
}

// HTTPie item separators; at one position the longest wins.
const HTTPIE_SEPARATORS = [":=@", "=@", ":=", "==", "=", "@", ":"];

/** Splits an HTTPie request item at its first unescaped separator. */
function splitHttpieItem(item: string): { key: string; sep: string; value: string } | null {
  let key = "";
  for (let i = 0; i < item.length; i++) {
    if (item[i] === "\\" && i + 1 < item.length) {
      key += item[++i];
      continue;
    }
    const sep = HTTPIE_SEPARATORS.find((s) => item.startsWith(s, i));
    if (sep) {
      const value = item.slice(i + sep.length).replace(/\\([\\:=@])/g, "$1");
      return { key, sep, value };
    }
    key += item[i];
  }
  return null;
}

const HTTPIE_VALUE_OPTIONS = new Set([
  "-a", "--auth", "-A", "--auth-type", "-o", "--output", "--session", "--session-read-only",
  "--raw", "--verify", "--cert", "--cert-key", "--proxy", "--timeout", "--max-redirects",
  "--pretty", "-s", "--style", "-p", "--print", "--format-options", "--boundary", "--default-scheme",
]);

function parseHttpieCode(src: string): ParsedCurl {
  const tokens = tokenize(src.trim().replace(/^\s*#.*$/gm, ""));
  const scheme = tokens[0] === "https" ? "https" : "http";
  if (tokens[0] === "http" || tokens[0] === "https") tokens.shift();
  const p = emptyParsed();
  let form = false;
  let multipart = false;
  let raw: string | null = null;
  const positional: string[] = [];
  const option = (name: string, value: string) => {
    if (name === "--verify" && /^(no|false)$/i.test(value)) p.insecure = true;
    else if (name === "-a" || name === "--auth") p.basicAuth = splitAuth(value);
    else if (name === "--raw") raw = value;
  };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "<" || (t.startsWith("<") && t.length > 1)) {
      p.uploadFile = t === "<" ? (tokens[++i] ?? "") : t.slice(1);
      continue;
    }
    // `=` (not `.*`) so a value containing newlines still matches.
    if (/^-[A-Za-z]$|^--[\w-]+(=|$)/.test(t)) {
      const eq = t.indexOf("=");
      const name = eq > 0 ? t.slice(0, eq) : t;
      if (name === "-f" || name === "--form") form = true;
      else if (name === "--multipart") multipart = true;
      else if (eq > 0) option(name, t.slice(eq + 1));
      else if (HTTPIE_VALUE_OPTIONS.has(name)) option(name, tokens[++i] ?? "");
      continue;
    }
    positional.push(t);
  }

  let explicitMethod = false;
  // A leading all-letters token is the method only when it is a known verb or
  // the next token looks like a host, so `http localhost q==1` keeps its URL.
  const HTTP_VERBS = new Set(["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS", "CONNECT", "TRACE"]);
  const looksLikeHost = (t: string) => /:\/\//.test(t) || t.includes(".") || t.startsWith(":") || t === "localhost";
  if (
    positional.length > 1 &&
    /^[A-Za-z]+$/.test(positional[0]) &&
    (HTTP_VERBS.has(positional[0].toUpperCase()) || looksLikeHost(positional[1]))
  ) {
    p.method = positional.shift()!.toUpperCase();
    explicitMethod = true;
  }
  let url = positional.shift() ?? "";
  if (!url) throw new CurlError("missingUrl");
  if (url.startsWith(":")) url = `localhost${url}`;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = `${scheme}://${url}`;

  const query: Array<[string, string]> = [];
  const fields: FormField[] = [];
  const json: Record<string, unknown> = Object.create(null);
  let hasJson = false;
  const rawJsonItems: string[] = [];
  for (const item of positional) {
    const it = splitHttpieItem(item);
    if (!it) continue;
    switch (it.sep) {
      case "==":
        query.push([it.key, it.value]);
        break;
      case ":":
        p.headers.push([it.key, it.value]);
        break;
      case "@": {
        const [path, ...params] = it.value.split(";");
        const field: FormField = { name: it.key, value: path, kind: "file" };
        const type = params.find((x) => x.startsWith("type="));
        if (type) field.contentType = type.slice(5);
        const fn = params.find((x) => x.startsWith("filename="));
        if (fn) {
          const name = fn.slice(9).trim();
          field.filename =
            name.length >= 2 && name.startsWith('"') && name.endsWith('"')
              ? name.slice(1, -1).replace(/\\(.)/g, "$1")
              : name;
        }
        fields.push(field);
        break;
      }
      case "=@":
        fields.push({ name: it.key, value: it.value, kind: "textFile" });
        break;
      case ":=": {
        const lit = parseLiteral(it.value);
        json[it.key] = lit ? lit.value : it.value;
        hasJson = true;
        rawJsonItems.push(it.key);
        break;
      }
      case "=":
        fields.push({ name: it.key, value: it.value, kind: "text" });
        json[it.key] = it.value;
        hasJson = true;
        break;
      default:
        p.warnings.push(`HTTPie item ${JSON.stringify(item)} reads a file and was skipped.`);
    }
  }
  if (query.length > 0) {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      throw new CurlError("invalidUrl", url);
    }
    for (const [k, v] of query) u.searchParams.append(k, v);
    url = u.href;
  }
  p.url = url;

  const hasFile = fields.some((f) => f.kind !== "text");
  if (raw !== null) {
    p.body = raw;
  } else if (multipart || hasFile) {
    // A file field always makes HTTPie send multipart/form-data, even next to
    // plain `=` items; those items are already in `fields` above.
    if (rawJsonItems.length > 0) {
      p.warnings.push(
        `HTTPie JSON item${rawJsonItems.length > 1 ? "s" : ""} ${rawJsonItems.map((k) => JSON.stringify(k)).join(", ")}` +
          " cannot be mixed with a file upload and was dropped.",
      );
    }
    if (fields.length > 0) p.form = fields;
  } else if (form) {
    if (fields.length > 0) {
      p.body = new URLSearchParams(fields.map((f) => [f.name, f.value])).toString();
      if (!findHeader(p.headers, CONTENT_TYPE)) p.headers.push([CONTENT_TYPE, "application/x-www-form-urlencoded"]);
    }
  } else if (hasJson) {
    p.body = JSON.stringify(json);
    if (!findHeader(p.headers, CONTENT_TYPE)) p.headers.push([CONTENT_TYPE, "application/json"]);
  }
  finishMethod(p, explicitMethod);
  return p;
}

export function codeToCurl(input: string, source: CodeSource): string {
  const text = input.trim();
  if (!text) throw new CurlError("empty");
  let parsed: ParsedCurl;
  switch (source) {
    case "fetch":  parsed = parseFetchCode(text); break;
    case "axios":  parsed = parseAxiosCode(text); break;
    case "python": parsed = parsePythonCode(text); break;
    case "httpie": parsed = parseHttpieCode(text); break;
    case "node":   parsed = parseNodeCode(text); break;
    default:       throw new CurlError("unknownSource", String(source));
  }
  return emitCurl(parsed);
}
