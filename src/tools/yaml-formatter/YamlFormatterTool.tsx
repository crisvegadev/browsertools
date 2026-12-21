"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import yaml from "js-yaml";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

export default function YamlFormatterTool() {
  const t = useTranslations("tools.yaml-formatter");
  const [input, setInput] = useState(
    "name: toolsweb\nversion: 1.0.0\nauthor:\n  name: crisvegadev\n  url: https://crisvega.dev\nfeatures:\n  - privacy\n  - offline\n  - open source"
  );
  const [indent, setIndent] = useState(2);
  const [sortKeys, setSortKeys] = useState(false);

  const { output, error } = useMemo(() => {
    try {
      const parsed = yaml.load(input);
      const out = yaml.dump(parsed, { indent, sortKeys, lineWidth: 120 });
      return { output: out, error: "" };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [input, indent, sortKeys]);

  const copy = () => safeCopyToClipboard(output);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("input")}</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-48 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm focus-ring"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">
            {t("indent")} ({indent})
          </label>
          <input
            type="range"
            min={2}
            max={8}
            step={1}
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <label className="flex items-center gap-2 text-sm pt-6">
          <input
            type="checkbox"
            checked={sortKeys}
            onChange={(e) => setSortKeys(e.target.checked)}
          />
          {t("sortKeys")}
        </label>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium">{t("output")}</label>
          <button
            type="button"
            onClick={copy}
            disabled={!output}
            className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 disabled:opacity-40 transition-colors"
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
