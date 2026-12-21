"use client";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search, X, SearchX } from "lucide-react";
import type { ToolMetaPublic } from "@/tools/types";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { Input } from "./ui/Input";
import { Kbd } from "./ui/Kbd";

const SCROLL_STORAGE_KEY = "sidebar:scroll";
function loadSavedScroll(): number {
  try {
    const saved = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    return saved ? parseInt(saved, 10) || 0 : 0;
  } catch (error) {
    console.warn("Could not read sidebar scroll state", error);
    return 0;
  }
}

function saveScroll(top: number) {
  try {
    sessionStorage.setItem(SCROLL_STORAGE_KEY, String(top));
  } catch (error) {
    console.warn("Could not persist sidebar scroll state", error);
  }
}

export function Sidebar({
  tools,
  onNavigate,
}: {
  tools: ToolMetaPublic[];
  onNavigate?: () => void;
}) {
  const locale = useLocale() as Locale;
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const tNav = useTranslations("nav");
  const tP = useTranslations("common.palette");
  const [query, setQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);
  const lastKeyRef = useRef<{ key: string; time: number }>({ key: "", time: 0 });

  // Filter by query — ordered list keeps consistent indices for keyboard nav.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter((t) => {
      const hay = [
        t.name[locale],
        t.shortName[locale],
        t.description[locale],
        ...t.keywords[locale],
        t.slug,
        t.id,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, locale, tools]);

  // Current active index in filtered list.
  const activeIndex = useMemo(() => {
    return filtered.findIndex((t) => pathname === `/${t.slug}`);
  }, [filtered, pathname]);

  // Restore scroll position on mount; persist at most one write per frame.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = loadSavedScroll();
    // `last` is only ever read while the element is live. A detached or hidden
    // (display:none) node reports 0, which would clobber the good offset.
    let last = el.scrollTop;
    let frame = 0;
    let dirty = false;
    const commit = () => {
      frame = 0;
      saveScroll(last);
    };
    const handler = () => {
      last = el.scrollTop;
      dirty = true;
      if (!frame) frame = requestAnimationFrame(commit);
    };
    const flush = () => {
      if (!dirty) return;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      saveScroll(last);
    };
    const onVisibilityChange = () => {
      if (document.hidden) flush();
    };
    el.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      el.removeEventListener("scroll", handler);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      flush();
    };
  }, []);

  // Ensure active item visible when pathname changes.
  useEffect(() => {
    if (!activeLinkRef.current) return;
    activeLinkRef.current.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [pathname]);

  // Global keyboard shortcuts.
  const focusSearch = useCallback(() => inputRef.current?.focus(), []);
  const clearFocus = useCallback(() => setFocusedIndex(-1), []);

  const moveFocus = useCallback(
    (delta: number) => {
      if (filtered.length === 0) return;
      setFocusedIndex((prev) => {
        const base = prev === -1 ? (activeIndex === -1 ? 0 : activeIndex) : prev;
        const next = (base + delta + filtered.length) % filtered.length;
        // Scroll focused into view
        requestAnimationFrame(() => {
          const el = document.querySelector<HTMLAnchorElement>(
            `[data-sidebar-idx="${next}"]`,
          );
          el?.scrollIntoView({ block: "nearest" });
        });
        return next;
      });
    },
    [filtered.length, activeIndex],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target && target.isContentEditable);
      const isSearchInput = target === inputRef.current;

      // Escape: blur search / clear focus
      if (e.key === "Escape") {
        if (isSearchInput) {
          if (query) {
            setQuery("");
          } else {
            inputRef.current?.blur();
          }
          clearFocus();
          return;
        }
        if (focusedIndex !== -1) {
          clearFocus();
          return;
        }
      }

      // Inside search input: arrows + enter navigate results
      if (isSearchInput) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          moveFocus(1);
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          moveFocus(-1);
          return;
        }
        if (e.key === "Enter") {
          const idx = focusedIndex === -1 ? 0 : focusedIndex;
          const tool = filtered[idx];
          if (tool) {
            e.preventDefault();
            router.push(`/${tool.slug}`);
            onNavigate?.();
          }
          return;
        }
        return;
      }

      // Outside any editable field: vim-like shortcuts
      if (isEditable) return;

      if (e.key === "/") {
        e.preventDefault();
        focusSearch();
        return;
      }

      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        moveFocus(1);
        return;
      }
      if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        moveFocus(-1);
        return;
      }
      if (e.key === "Enter" && focusedIndex !== -1) {
        const tool = filtered[focusedIndex];
        if (tool) {
          e.preventDefault();
          router.push(`/${tool.slug}`);
          onNavigate?.();
        }
        return;
      }

      // vim-like "gg" (top) / "G" (bottom) / "gh" (home)
      const now = Date.now();
      if (e.key === "G") {
        e.preventDefault();
        if (filtered.length > 0) {
          setFocusedIndex(filtered.length - 1);
          requestAnimationFrame(() => {
            const el = document.querySelector<HTMLAnchorElement>(
              `[data-sidebar-idx="${filtered.length - 1}"]`,
            );
            el?.scrollIntoView({ block: "nearest" });
          });
        }
        lastKeyRef.current = { key: "", time: 0 };
        return;
      }
      if (e.key === "g") {
        if (lastKeyRef.current.key === "g" && now - lastKeyRef.current.time < 500) {
          e.preventDefault();
          setFocusedIndex(0);
          scrollRef.current?.scrollTo({ top: 0 });
          lastKeyRef.current = { key: "", time: 0 };
          return;
        }
        lastKeyRef.current = { key: "g", time: now };
        return;
      }
      if (e.key === "h" && lastKeyRef.current.key === "g" && now - lastKeyRef.current.time < 500) {
        e.preventDefault();
        router.push("/");
        lastKeyRef.current = { key: "", time: 0 };
        return;
      }

      lastKeyRef.current = { key: "", time: 0 };
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, focusedIndex, moveFocus, focusSearch, clearFocus, query, router, onNavigate]);



  // Build an index map for quickly mapping tool → index in filtered list.
  const indexOf = useMemo(() => {
    const m = new Map<string, number>();
    filtered.forEach((t, i) => m.set(t.slug, i));
    return m;
  }, [filtered]);

  return (
    <nav className="flex h-full flex-col" aria-label={tNav("toolsLink")}>
      <div className="border-b border-border/60 p-3">
          <Input
            ref={inputRef}
            type="search"
            size="sm"
            placeholder={tNav("search")}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setFocusedIndex(-1); }}
            aria-label={tNav("search")}
          leading={<Search />}
          trailing={
            query ? (
              <button
                type="button"
                aria-label="Clear"
                onClick={() => setQuery("")}
                className="mr-2 inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : (
              <Kbd className="mr-2">/</Kbd>
            )
          }
        />
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-2.5 py-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-muted-foreground">
            <SearchX className="size-6 opacity-40" />
            <p className="text-[13px]">{tNav("searchEmpty")}</p>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((tool) => {
              const href = `/${tool.slug}`;
              const active = pathname === href;
              const idx = indexOf.get(tool.slug) ?? -1;
              const focused = focusedIndex === idx;
              return (
                <li key={tool.slug}>
                  <Link
                    ref={active ? activeLinkRef : undefined}
                    href={href}
                    onClick={onNavigate}
                    data-sidebar-idx={idx}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-8 items-center gap-2 rounded-[6px] pl-4 pr-2 font-mono text-[12.5px] transition-colors outline-none",
                      active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      focused && !active && "bg-muted/70 text-foreground ring-1 ring-brand/40",
                      focused && active && "ring-1 ring-brand/60",
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-brand" />
                    )}
                    <span
                      className={cn(
                        "shrink-0 text-[10px]",
                        active ? "text-brand" : "text-muted-foreground/50",
                      )}
                    >
                      {active ? "●" : "·"}
                    </span>
                    <span className="truncate">{tool.shortName[locale]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-border/60 px-4 py-2.5 text-[11px] text-muted-foreground">
        <div className="flex items-center justify-between">
          <span className="tabular-nums">{tools.length} tools</span>
          <span
            className="inline-flex items-center gap-1"
            title={tP("kbdHint")}
            aria-label={tP("kbdHint")}
          >
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </div>
      </div>
    </nav>
  );
}
