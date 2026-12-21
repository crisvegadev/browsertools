"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { CornerDownLeft, ArrowUpRight } from "lucide-react";
import type { ToolMetaPublic } from "@/tools/types";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

export function HeroSearch({
  tools,
  locale,
  placeholder,
  emptyLabel,
  viewLabel,
  kbdTip,
}: {
  tools: ToolMetaPublic[];
  locale: Locale;
  placeholder: string;
  emptyLabel: string;
  viewLabel: string;
  kbdTip: string;
}) {
  const tP = useTranslations("common.palette");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools.slice(0, 6);
    return tools
      .filter((t) => {
        const name = t.name[locale].toLowerCase();
        const short = t.shortName[locale].toLowerCase();
        const kw = t.keywords[locale].join(" ").toLowerCase();
        return (
          name.includes(q) || short.includes(q) || kw.includes(q) || t.id.includes(q)
        );
      })
      .slice(0, 8);
  }, [query, tools, locale]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        const tag = (document.activeElement?.tagName ?? "").toLowerCase();
        if (["input", "textarea"].includes(tag)) return;
        e.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        inputRef.current?.blur();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      const pick = results[activeIdx];
      if (pick) router.push(`/${pick.slug}`);
    }
  };

  return (
    <div ref={rootRef} className="relative z-20 w-full max-w-xl">
      <div
        className={cn(
          "group relative flex items-center gap-2 rounded-md border bg-card/80 pl-3 pr-2 backdrop-blur-xl transition-all",
          "border-border-strong",
          open
            ? "border-brand/50 shadow-[0_0_0_1px_hsl(var(--brand)/0.25)]"
            : "hover:border-brand/40",
        )}
      >
        <span className="font-mono text-[13px] text-brand">$</span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="h-11 w-full bg-transparent font-mono text-[13px] text-foreground placeholder:text-muted-foreground/60 outline-none"
          aria-label={placeholder}
        />
        <kbd
          title={tP("kbdHint")}
          aria-label={tP("kbdHint")}
          className="hidden h-6 min-w-[22px] items-center justify-center rounded border border-border-strong bg-background/60 px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex"
        >
          ⌘K
        </kbd>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-md border border-border bg-card/95 shadow-[0_24px_64px_-16px_hsl(240_10%_0%/0.4)] backdrop-blur-xl animate-fade-in">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              {emptyLabel}
            </div>
          ) : (
            <ul className="max-h-[360px] overflow-y-auto py-2">
              {results.map((t, i) => (
                <li key={t.slug}>
                  <Link
                    href={`/${t.slug}`}
                    onMouseEnter={() => setActiveIdx(i)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 font-mono text-[12.5px] transition-colors",
                      activeIdx === i
                        ? "bg-brand/10 text-foreground"
                        : "text-foreground/90 hover:bg-muted/50",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[11px]",
                        activeIdx === i ? "text-brand" : "text-muted-foreground/60",
                      )}
                    >
                      {activeIdx === i ? "›" : "·"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-foreground">
                        {t.slug}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {t.description[locale]}
                      </div>
                    </div>
                    {activeIdx === i ? (
                      <CornerDownLeft className="size-3.5 text-brand" />
                    ) : (
                      <ArrowUpRight className="size-3.5 text-muted-foreground/60" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-between border-t border-border bg-background/60 px-3 py-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-[4px] border border-border-strong bg-card px-1.5 py-0.5 text-[10px]">
                ↑↓
              </kbd>
              {kbdTip}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-[4px] border border-border-strong bg-card px-1.5 py-0.5 text-[10px]">
                ↵
              </kbd>
              {viewLabel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
