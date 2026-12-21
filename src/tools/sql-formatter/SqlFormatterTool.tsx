"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { formatSql } from "./logic";

export default function SqlFormatterTool() {
  const t = useTranslations("tools.sql-formatter");
  const [input, setInput] = useState(
    "SELECT u.id, u.name, count(o.id) AS orders FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.active = true AND u.created_at > '2024-01-01' GROUP BY u.id, u.name ORDER BY orders DESC LIMIT 10"
  );
  const [indentSize, setIndentSize] = useState(2);

  const output = useMemo(() => {
    try {
      return formatSql(input, " ".repeat(indentSize));
    } catch {
      return input;
    }
  }, [input, indentSize]);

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
          {t("indent")} ({indentSize})
        </label>
        <input
          type="range"
          min={2}
          max={8}
          step={2}
          value={indentSize}
          onChange={(e) => setIndentSize(Number(e.target.value))}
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
