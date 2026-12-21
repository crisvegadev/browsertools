"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { escape, FORMATS, unescape, type EscapeFormat } from "./logic";

type Mode = "escape" | "unescape";

export default function StringEscapeTool() {
  const t = useTranslations("tools.string-escape");
  const [input, setInput] = useState(`Hello, "world"\n<tag attr='v'>`);
  const [mode, setMode] = useState<Mode>("escape");

  const results = useMemo(() => {
    if (!input) return [] as Array<{ id: EscapeFormat; value: string; error?: string }>;
    return FORMATS.map((id) => {
      try {
        const value = mode === "escape" ? escape(input, id) : unescape(input, id);
        return { id, value };
      } catch (e) {
        return { id, value: "", error: e instanceof Error ? e.message : String(e) };
      }
    });
  }, [input, mode]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
          {(["escape", "unescape"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                mode === m
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t(m === "escape" ? "modeEscape" : "modeUnescape")}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {t(mode === "escape" ? "hintEscape" : "hintUnescape")}
        </span>
      </div>

      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("placeholder")}
        className="min-h-[120px] font-mono text-[13px]"
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {results.map((r) => (
          <div
            key={r.id}
            className="flex flex-col gap-1.5 rounded-md border border-border-strong bg-background/40 p-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                {t(`formats.${r.id}`)}
              </span>
              {r.value && !r.error ? <CopyButton value={r.value} /> : null}
            </div>
            {r.error ? (
              <div className="font-mono text-[12px] text-danger">
                {t("decodeError")}: {r.error}
              </div>
            ) : (
              <pre className="max-h-[140px] overflow-auto whitespace-pre-wrap break-all font-mono text-[12.5px] text-foreground">
                {r.value || "—"}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
