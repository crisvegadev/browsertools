"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, ArrowRight } from "lucide-react";
import type { ToolMetaPublic, ToolCategory } from "@/tools/types";
import type { Locale } from "@/i18n/config";

export function ToolsExplorer({
  tools,
  locale,
  labels,
}: {
  tools: ToolMetaPublic[];
  locale: Locale;
  labels: {
    all: string;
    categories: Record<ToolCategory, string>;
    searchPlaceholder: string;
    empty: string;
    resultsSingle: string;
    resultsPlural: string;
  };
}) {
  const tP = useTranslations("common.palette");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (!q) return true;
      const hay = `${t.name[locale]} ${t.shortName[locale]} ${t.keywords[locale].join(" ")} ${t.slug}`;
      return hay.toLowerCase().includes(q);
    });
  }, [tools, query, locale]);

  const countLabel =
    filtered.length === 1 ? labels.resultsSingle : labels.resultsPlural;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;

      if (e.key === "/" && document.activeElement !== inputRef.current) {
        const tag = (document.activeElement?.tagName ?? "").toLowerCase();
        if (["input", "textarea"].includes(tag)) return;
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex h-9 items-center rounded-md border border-border bg-card/60 pl-2.5 pr-2.5 backdrop-blur focus-within:border-brand/50 md:w-auto">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="ml-2 w-full min-w-0 bg-transparent font-mono text-[12.5px] text-foreground placeholder:text-muted-foreground/60 outline-none md:w-56"
          />
          <kbd
            title={tP("kbdHint")}
            aria-label={tP("kbdHint")}
            className="ml-2 hidden h-5 items-center justify-center rounded border border-border px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex"
          >
            ⌘K
          </kbd>
          <span className="ml-2 hidden font-mono text-[10px] tabular-nums text-muted-foreground/70 sm:inline">
            {filtered.length} {countLabel}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-md border border-dashed border-border bg-card/20 py-16 text-center font-mono text-[13px] text-muted-foreground">
          {labels.empty}
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-border/60 font-mono">
          {filtered.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/${tool.slug}`}
                className="group grid grid-cols-1 items-start gap-1.5 px-2 py-3 text-[13px] transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none sm:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)_auto] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-baseline gap-2">
                  <span className="text-brand/70">$</span>
                  <span className="truncate font-semibold text-foreground">
                    {tool.slug}
                  </span>
                  <span className="shrink-0 rounded border border-border/70 bg-card/60 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-muted-foreground/70">
                    {labels.categories[tool.category]}
                  </span>
                </div>
                <p className="min-w-0 text-[12px] leading-relaxed text-muted-foreground sm:truncate sm:text-[13px]">
                  {tool.description[locale]}
                </p>
                <ArrowRight className="hidden size-4 shrink-0 text-muted-foreground/40 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-brand sm:block" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
