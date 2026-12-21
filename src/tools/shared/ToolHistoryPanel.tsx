"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { ToolHistoryEntry } from "./history";

export function ToolHistoryPanel({
  entries,
  onRestore,
  onClear,
}: {
  entries: ToolHistoryEntry[];
  onRestore: (entry: ToolHistoryEntry) => void;
  onClear: () => void;
}) {
  const t = useTranslations("common");

  if (entries.length === 0) return null;

  const formatTime = (savedAt: number) => {
    const [h, m] = new Date(savedAt).toLocaleTimeString().split(":");
    return `${h}:${m}`;
  };

  return (
    <section className="rounded-md border border-border bg-card/40 p-3">
      <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        <span>{t("history")}</span>
        <button
          type="button"
          onClick={onClear}
          className="rounded border border-border px-2 py-0.5 text-[10px] normal-case tracking-normal hover:text-foreground"
        >
          {t("clearHistory")}
        </button>
      </div>
      <ul className="space-y-1.5">
        {entries.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onRestore(entry)}
              className="w-full rounded border border-border/70 bg-background/60 px-2.5 py-2 text-left transition-colors hover:border-brand/40 hover:bg-muted/40"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                <span>{formatTime(entry.savedAt)}</span>
                <span className="text-brand">{t("restore")}</span>
              </div>
              <p className="truncate font-mono text-[12px] text-foreground/90">{entry.input}</p>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

