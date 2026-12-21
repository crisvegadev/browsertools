"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { curlToCode, codeToCurl, CurlError, type CurlTarget, type CodeSource } from "./logic";

const TARGETS: Array<{ id: CurlTarget; label: string }> = [
  { id: "fetch", label: "fetch" },
  { id: "axios", label: "axios" },
  { id: "node", label: "Node https" },
  { id: "python", label: "Python" },
  { id: "go", label: "Go" },
  { id: "httpie", label: "HTTPie" },
];

const SOURCES: Array<{ id: CodeSource; label: string }> = [
  { id: "fetch", label: "fetch" },
  { id: "axios", label: "axios" },
  { id: "node", label: "Node https" },
  { id: "python", label: "Python" },
  { id: "httpie", label: "HTTPie" },
];

const SAMPLE_CURL = `curl -X POST 'https://api.justapi.dev/users' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer TOKEN' \\
  -d '{"name":"Ada","role":"admin"}'`;

const SAMPLE_CODE: Record<CodeSource, string> = {
  fetch: `fetch("https://api.justapi.dev/users", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer TOKEN"
  },
  body: JSON.stringify({ name: "Ada", role: "admin" })
});`,
  axios: `axios({
  url: "https://api.justapi.dev/users",
  method: "POST",
  headers: { "Content-Type": "application/json" },
  data: { name: "Ada", role: "admin" }
});`,
  node: `const https = require("https");
const options = {
  hostname: "api.justapi.dev",
  path: "/users",
  method: "POST",
  headers: { "Content-Type": "application/json" }
};
const req = https.request(options);
req.write('{"name":"Ada"}');
req.end();`,
  python: `import requests
headers = {"Content-Type": "application/json"}
payload = {"name": "Ada", "role": "admin"}
requests.request("POST", "https://api.justapi.dev/users", headers=headers, json=payload)`,
  httpie: `http POST https://api.justapi.dev/users \\
  Authorization:"Bearer TOKEN" \\
  name=Ada role=admin`,
};

type Mode = "curl-to-code" | "code-to-curl";
type OutputLang = CurlTarget | "curl";

const KEYWORDS: Record<OutputLang, string[]> = {
  fetch: ["fetch", "const", "let", "var", "return", "await", "async", "new", "JSON", "true", "false", "null"],
  axios: ["axios", "const", "let", "var", "return", "await", "async", "new", "true", "false", "null"],
  node: ["const", "let", "var", "require", "new", "function", "return", "if", "else", "true", "false", "null"],
  python: ["import", "from", "as", "def", "return", "if", "elif", "else", "and", "or", "not", "True", "False", "None"],
  go: ["package", "import", "func", "type", "struct", "interface", "map", "const", "var", "return", "if", "for", "range", "nil", "true", "false"],
  httpie: ["http", "GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
  curl: ["curl", "GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
};

const KEYWORD_CLASS: Record<OutputLang, string> = {
  fetch: "text-sky-700 dark:text-sky-300",
  axios: "text-violet-700 dark:text-violet-300",
  node: "text-emerald-700 dark:text-emerald-300",
  python: "text-amber-700 dark:text-amber-300",
  go: "text-cyan-700 dark:text-cyan-300",
  httpie: "text-brand",
  curl: "text-brand",
};

const CODE_TOKEN_RE = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|(\b\d+(?:\.\d+)?\b)/g;
const HIGHLIGHT_LIMIT = 250_000;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightPlainSegment(value: string, lang: OutputLang): string {
  if (!value) return "";
  let out = escapeHtml(value);
  const words = KEYWORDS[lang];
  if (words.length > 0) {
    const keywordRegex = new RegExp(`\\b(${words.map(escapeRegExp).join("|")})\\b`, "g");
    out = out.replace(keywordRegex, `<span class="${KEYWORD_CLASS[lang]}">$1</span>`);
  }
  if (lang === "curl" || lang === "httpie") {
    out = out.replace(/(^|\s)(--?[A-Za-z][\w-]*)/g, `$1<span class="text-accent">$2</span>`);
  }
  return out;
}

function syntaxHighlightCode(code: string, lang: OutputLang): string {
  if (!code) return "";
  if (code.length > HIGHLIGHT_LIMIT) return escapeHtml(code);

  let out = "";
  let lastIndex = 0;
  CODE_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CODE_TOKEN_RE.exec(code)) !== null) {
    out += highlightPlainSegment(code.slice(lastIndex, match.index), lang);
    const [token, stringToken, commentToken, numberToken] = match;
    if (stringToken) out += `<span class="text-accent">${escapeHtml(token)}</span>`;
    else if (commentToken) out += `<span class="text-muted-foreground/80 italic">${escapeHtml(token)}</span>`;
    else if (numberToken) out += `<span class="text-warning">${escapeHtml(token)}</span>`;
    else out += escapeHtml(token);
    lastIndex = match.index + token.length;
  }

  out += highlightPlainSegment(code.slice(lastIndex), lang);
  return out;
}

export default function CurlToCodeTool() {
  const t = useTranslations("tools.curl-to-code");
  const [mode, setMode] = useState<Mode>("curl-to-code");
  const [curlInput, setCurlInput] = useState(SAMPLE_CURL);
  const [codeInput, setCodeInput] = useState(SAMPLE_CODE.fetch);
  const [target, setTarget] = useState<CurlTarget>("fetch");
  const [source, setSource] = useState<CodeSource>("fetch");

  const { output, error } = useMemo(() => {
    const input = mode === "curl-to-code" ? curlInput : codeInput;
    if (!input.trim()) return { output: "", error: "" };
    try {
      const output = mode === "curl-to-code" ? curlToCode(input, target) : codeToCurl(input, source);
      return { output, error: "" };
    } catch (e) {
      const message = e instanceof CurlError ? t(`errors.${e.code}`, { detail: e.detail }) : t("parseError");
      return { output: "", error: message };
    }
  }, [mode, curlInput, codeInput, target, source, t]);

  // Each mode keeps its own input, so switching never discards what was typed.
  const switchMode = (next: Mode) => setMode(next);

  const onSourceChange = (id: CodeSource) => {
    const wasSample = codeInput.trim() === SAMPLE_CODE[source].trim();
    setSource(id);
    if (wasSample) setCodeInput(SAMPLE_CODE[id]);
  };

  const sourceLabel = SOURCES.find((sc) => sc.id === source)?.label ?? source;
  const inputLabel = mode === "curl-to-code" ? t("curlInput") : t("codeInput", { source: sourceLabel });
  const outputLabel = t("curlOutput");
  const outputLang: OutputLang = mode === "curl-to-code" ? target : "curl";
  const highlightedOutputHtml = useMemo(
    () => syntaxHighlightCode(output, outputLang),
    [output, outputLang],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="inline-flex self-start rounded-md border border-border-strong bg-background/60 p-0.5">
        {(["curl-to-code", "code-to-curl"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
              mode === m ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m === "curl-to-code" ? t("modeCurlToCode") : t("modeCodeToCurl")}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">{inputLabel}</label>
            {mode === "code-to-curl" && (
              <div className="inline-flex flex-wrap rounded-md border border-border-strong bg-background/60 p-0.5">
                {SOURCES.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSourceChange(sc.id)}
                    className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                      source === sc.id
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Textarea
            value={mode === "curl-to-code" ? curlInput : codeInput}
            onChange={(e) =>
              mode === "curl-to-code" ? setCurlInput(e.target.value) : setCodeInput(e.target.value)
            }
            placeholder={mode === "curl-to-code" ? t("curlPlaceholder") : t("codePlaceholder")}
            className="min-h-[360px] font-mono text-[13px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            {mode === "curl-to-code" ? (
              <div className="inline-flex flex-wrap rounded-md border border-border-strong bg-background/60 p-0.5">
                {TARGETS.map((tg) => (
                  <button
                    key={tg.id}
                    type="button"
                    onClick={() => setTarget(tg.id)}
                    className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                      target === tg.id
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tg.label}
                  </button>
                ))}
              </div>
            ) : (
              <label className="text-sm font-medium text-muted-foreground">{outputLabel}</label>
            )}
            {output && <CopyButton value={output} />}
          </div>

          {error ? (
            <div className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </div>
          ) : null}

          <pre
            className="h-[360px] select-text overflow-auto rounded-[10px] border border-border-strong bg-card/60 p-3 font-mono text-[12.5px] leading-relaxed [&_*]:select-text"
            dangerouslySetInnerHTML={{ __html: highlightedOutputHtml || "—" }}
          />
        </div>
      </div>

      {mode === "code-to-curl" && (
        <p className="text-[11px] text-muted-foreground">{t("hint")}</p>
      )}
    </div>
  );
}
