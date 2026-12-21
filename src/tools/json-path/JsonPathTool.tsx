"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";

function tokenize(path: string): Array<string | number | "*"> {
  const tokens: Array<string | number | "*"> = [];
  let p = path.trim();
  if (p.startsWith("$")) p = p.slice(1);
  p = p.replace(/^\./, "");
  let i = 0;
  while (i < p.length) {
    const ch = p[i];
    if (ch === ".") {
      i++;
      continue;
    }
    if (ch === "[") {
      const end = p.indexOf("]", i);
      if (end === -1) throw new Error("Unclosed [");
      const inside = p.slice(i + 1, end).trim();
      if (inside === "*") tokens.push("*");
      else if (/^-?\d+$/.test(inside)) tokens.push(Number(inside));
      else if (/^(['"]).*\1$/.test(inside)) tokens.push(inside.slice(1, -1));
      else throw new Error(`Invalid selector: ${inside}`);
      i = end + 1;
      continue;
    }
    let j = i;
    while (j < p.length && p[j] !== "." && p[j] !== "[") j++;
    const key = p.slice(i, j);
    if (key === "*") tokens.push("*");
    else if (key) tokens.push(key);
    i = j;
  }
  return tokens;
}

function evalPath(data: unknown, path: string): unknown[] {
  const tokens = tokenize(path);
  let current: unknown[] = [data];
  for (const tok of tokens) {
    const next: unknown[] = [];
    for (const node of current) {
      if (node == null) continue;
      if (tok === "*") {
        if (Array.isArray(node)) next.push(...node);
        else if (typeof node === "object") next.push(...Object.values(node as object));
      } else if (typeof tok === "number") {
        if (Array.isArray(node)) {
          const idx = tok < 0 ? node.length + tok : tok;
          if (idx >= 0 && idx < node.length) next.push(node[idx]);
        }
      } else {
        if (typeof node === "object" && tok in (node as object)) {
          next.push((node as Record<string, unknown>)[tok]);
        }
      }
    }
    current = next;
  }
  return current;
}

const EXAMPLE = {
  store: {
    book: [
      { title: "The Hobbit", author: "Tolkien", price: 12.99 },
      { title: "Clean Code", author: "Martin", price: 29.99 },
      { title: "Dune", author: "Herbert", price: 15.5 },
    ],
    bicycle: { color: "red", price: 199 },
  },
};

export default function JsonPathTool() {
  const t = useTranslations("tools.json-path");
  const [json, setJson] = useState(JSON.stringify(EXAMPLE, null, 2));
  const [path, setPath] = useState("$.store.book[*].title");

  const { result, error } = useMemo(() => {
    try {
      const data = JSON.parse(json);
      const r = evalPath(data, path);
      return { result: JSON.stringify(r, null, 2), error: "" };
    } catch (e) {
      return { result: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [json, path]);

  const copy = () => safeCopyToClipboard(result);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("json")}</label>
        <JsonCodeInput
          value={json}
          onChange={setJson}
          className="h-48"
        />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("path")}</label>
        <input
          type="text"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          placeholder="$.a.b[0].c"
          className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm focus-ring"
        />
        <p className="text-xs text-muted-foreground">{t("hint")}</p>
      </div>
      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {error}
        </div>
      )}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium">{t("result")}</label>
          <button
            type="button"
            onClick={copy}
            disabled={!result}
            className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 disabled:opacity-40 transition-colors"
          >
            {t("copy")}
          </button>
        </div>
        <pre className="h-48 w-full overflow-auto rounded-md border border-border bg-background px-3 py-2 font-mono text-sm whitespace-pre">
          {result}
        </pre>
      </div>
    </div>
  );
}
