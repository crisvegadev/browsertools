"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

const VOID_TAGS = new Set([
  "area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr",
]);
const INLINE_TAGS = new Set([
  "a","abbr","b","cite","code","em","i","kbd","mark","s","small","span","strong","sub","sup","time","u",
]);

function formatHtml(src: string, indentSize: number): string {
  const indent = " ".repeat(indentSize);
  const cleaned = src.replace(/>\s+</g, "><").trim();
  const tokens = cleaned.split(/(<[^>]+>)/).filter(Boolean);

  let depth = 0;
  const lines: string[] = [];

  for (const tok of tokens) {
    if (!tok) continue;
    if (tok.startsWith("<!--")) {
      lines.push(indent.repeat(depth) + tok);
      continue;
    }
    if (tok.startsWith("<!") || tok.startsWith("<?")) {
      lines.push(indent.repeat(depth) + tok);
      continue;
    }
    if (tok.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      lines.push(indent.repeat(depth) + tok);
      continue;
    }
    if (tok.startsWith("<")) {
      const tagMatch = tok.match(/^<\s*([a-zA-Z0-9-]+)/);
      const tagName = tagMatch?.[1].toLowerCase() ?? "";
      const selfClosing = tok.endsWith("/>") || VOID_TAGS.has(tagName);
      lines.push(indent.repeat(depth) + tok);
      if (!selfClosing && !INLINE_TAGS.has(tagName)) depth++;
      else if (!selfClosing && INLINE_TAGS.has(tagName)) depth++;
      continue;
    }
    const text = tok.trim();
    if (text) lines.push(indent.repeat(depth) + text);
  }
  return lines.join("\n");
}

export default function HtmlFormatterTool() {
  const t = useTranslations("tools.html-formatter");
  const [input, setInput] = useState(
    '<!DOCTYPE html><html lang="en"><head><title>Demo</title></head><body><main><h1>Hello</h1><p>World <strong>!</strong></p><ul><li>one</li><li>two</li></ul></main></body></html>'
  );
  const [indent, setIndent] = useState(2);

  const output = useMemo(() => {
    try {
      return formatHtml(input, indent);
    } catch {
      return input;
    }
  }, [input, indent]);

  const copy = () => safeCopyToClipboard(output);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("input")}</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-40 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm focus-ring"
        />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium">
          {t("indent")} ({indent})
        </label>
        <input
          type="range"
          min={2}
          max={8}
          step={2}
          value={indent}
          onChange={(e) => setIndent(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium">{t("output")}</label>
          <button
            type="button"
            onClick={copy}
            className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 transition-colors"
          >
            {t("copy")}
          </button>
        </div>
        <pre className="h-60 w-full overflow-auto rounded-md border border-border bg-background px-3 py-2 font-mono text-sm whitespace-pre">
          {output}
        </pre>
      </div>
    </div>
  );
}
