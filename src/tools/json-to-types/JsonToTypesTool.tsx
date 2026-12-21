"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";
import { jsonToTypes, type Target } from "./logic";

const TARGETS: Array<{
  id: Target;
  label: string;
  activeClass: string;
  idleClass: string;
}> = [
  {
    id: "typescript",
    label: "TypeScript",
    activeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    idleClass: "text-sky-700/80 hover:bg-sky-500/10 hover:text-sky-700 dark:text-sky-300/80 dark:hover:text-sky-300",
  },
  {
    id: "zod",
    label: "Zod",
    activeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    idleClass:
      "text-violet-700/80 hover:bg-violet-500/10 hover:text-violet-700 dark:text-violet-300/80 dark:hover:text-violet-300",
  },
  {
    id: "go",
    label: "Go",
    activeClass: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    idleClass: "text-cyan-700/80 hover:bg-cyan-500/10 hover:text-cyan-700 dark:text-cyan-300/80 dark:hover:text-cyan-300",
  },
  {
    id: "rust",
    label: "Rust",
    activeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    idleClass:
      "text-amber-700/80 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-300/80 dark:hover:text-amber-300",
  },
];

const TARGET_KEYWORDS: Record<Target, string[]> = {
  typescript: [
    "export",
    "type",
    "interface",
    "extends",
    "readonly",
    "string",
    "number",
    "boolean",
    "unknown",
    "null",
  ],
  zod: [
    "import",
    "from",
    "export",
    "const",
    "type",
    "typeof",
    "z",
  ],
  go: [
    "type",
    "struct",
    "map",
    "string",
    "int64",
    "float64",
    "bool",
    "any",
  ],
  rust: [
    "use",
    "pub",
    "type",
    "struct",
    "derive",
    "Serialize",
    "Deserialize",
    "Option",
    "Vec",
    "String",
    "bool",
    "i64",
    "f64",
  ],
};

const TARGET_KEYWORD_CLASS: Record<Target, string> = {
  typescript: "text-sky-700 dark:text-sky-300",
  zod: "text-violet-700 dark:text-violet-300",
  go: "text-cyan-700 dark:text-cyan-300",
  rust: "text-amber-700 dark:text-amber-300",
};

const CODE_TOKEN_RE = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\b\d+(?:\.\d+)?\b)/g;
const HIGHLIGHT_LIMIT = 250_000;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function highlightPlainSegment(value: string, target: Target): string {
  if (!value) return "";
  const escaped = escapeHtml(value);
  const words = TARGET_KEYWORDS[target];
  if (words.length === 0) return escaped;
  const keywordRegex = new RegExp(`\\b(${words.join("|")})\\b`, "g");
  return escaped.replace(
    keywordRegex,
    `<span class="${TARGET_KEYWORD_CLASS[target]}">$1</span>`,
  );
}

function syntaxHighlightCode(code: string, target: Target): string {
  if (!code) return "";
  if (code.length > HIGHLIGHT_LIMIT) return escapeHtml(code);

  let out = "";
  let lastIndex = 0;
  CODE_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CODE_TOKEN_RE.exec(code)) !== null) {
    out += highlightPlainSegment(code.slice(lastIndex, match.index), target);
    const [token, stringToken, commentToken, numberToken] = match;
    if (stringToken) out += `<span class="text-accent">${escapeHtml(token)}</span>`;
    else if (commentToken) out += `<span class="text-muted-foreground/80 italic">${escapeHtml(token)}</span>`;
    else if (numberToken) out += `<span class="text-warning">${escapeHtml(token)}</span>`;
    else out += escapeHtml(token);
    lastIndex = match.index + token.length;
  }

  out += highlightPlainSegment(code.slice(lastIndex), target);
  return out;
}

const SAMPLE = JSON.stringify(
  {
    id: 42,
    userName: "alice",
    active: true,
    roles: ["admin", "editor"],
    profile: { age: 30, bio: null },
    posts: [
      { id: 1, title: "hello" },
      { id: 2, title: "world", pinned: true },
    ],
  },
  null,
  2,
);

export default function JsonToTypesTool() {
  const [input, setInput] = useState(SAMPLE);
  const [rootName, setRootName] = useState("Root");
  const [target, setTarget] = useState<Target>("typescript");

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      return { output: jsonToTypes(input, target, rootName || "Root"), error: "" };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [input, rootName, target]);

  const highlightedOutputHtml = useMemo(() => syntaxHighlightCode(output, target), [output, target]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">JSON input</label>
          <JsonCodeInput
            value={input}
            onChange={setInput}
            placeholder='{ "id": 1 }'
            className="h-[360px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-md border border-border-strong bg-background/60 p-0.5">
              {TARGETS.map((tg) => (
                <button
                  key={tg.id}
                  type="button"
                  onClick={() => setTarget(tg.id)}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    target === tg.id ? tg.activeClass : tg.idleClass
                  }`}
                >
                  {tg.label}
                </button>
              ))}
            </div>
            {output && <CopyButton value={output} />}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span className="text-brand">⟩</span>
            <span>root name</span>
            <Input
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="Root"
              className="h-7 max-w-[160px] font-mono text-[12px]"
            />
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
    </div>
  );
}
