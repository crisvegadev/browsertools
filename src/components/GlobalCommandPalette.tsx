"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import type { ToolMetaPublic } from "@/tools/types";
import { dispatchGlobalToolCommand } from "@/tools/shared/commandBus";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

type CommandItem = {
  id: string;
  label: string;
  hint?: string;
  run: () => void | Promise<boolean>;
};

export function GlobalCommandPalette({ tools }: { tools: ToolMetaPublic[] }) {
  const locale = useLocale() as Locale;
  const tP = useTranslations("common.palette");
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copyNotice, setCopyNotice] = useState("");

  const baseCommands = useMemo<CommandItem[]>(
    () => [
      {
        id: "go-home",
        label: tP("goHome"),
        hint: "gh",
        run: () => router.push("/"),
      },
      {
        id: "go-tools",
        label: tP("goTools"),
        hint: "gt",
        run: () => router.push("/tools"),
      },
      {
        id: "go-encoders",
        label: tP("goCategoryEncoders"),
        hint: "gc",
        run: () => router.push("/category/encoders"),
      },
      {
        id: "copy-url",
        label: tP("copyUrl"),
        run: () => safeCopyToClipboard(window.location.href),
      },
      {
        id: "tool-clear",
        label: tP("clearInput"),
        run: () => dispatchGlobalToolCommand("tool.clear"),
      },
      {
        id: "tool-copy-output",
        label: tP("copyOutput"),
        run: () => dispatchGlobalToolCommand("tool.copy-output"),
      },
    ],
    [tP, router],
  );

  const toolCommands = useMemo<CommandItem[]>(
    () =>
      tools.map((tool) => ({
        id: `tool-${tool.slug}`,
        label: tool.name[locale],
        hint: tool.slug,
        run: () => router.push(`/${tool.slug}`),
      })),
    [locale, router, tools],
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...baseCommands, ...toolCommands];
    if (!q) return all.slice(0, 30);
    return all
      .filter((item) =>
        `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(q),
      )
      .slice(0, 30);
  }, [baseCommands, toolCommands, query]);

  useEffect(() => { setActive(0); setCopyNotice(""); }, [query, open]);

  // Keyboard navigation must keep the active item visible: the list is a
  // scroll container and the highlight can silently leave the viewport.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const el = list?.querySelector<HTMLButtonElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  // Async (copy) commands keep the palette open and report failure; the rest close as before.
  const runCommand = (item: CommandItem) => {
    const result = item.run();
    if (result instanceof Promise) void result.then((ok) => { setOpen(!ok); if (!ok) setCopyNotice(tP("copyFailed")); });
    else setOpen(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopPropagation();
        setOpen((v) => !v);
        return;
      }
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((v) => Math.min(v + 1, Math.max(items.length - 1, 0)));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((v) => Math.max(v - 1, 0));
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const picked = items[active];
        if (picked) runCommand(picked);
      }
    };

    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, items, open]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-background/55 backdrop-blur-sm">
      <button
        aria-label={tP("close")}
        className="absolute inset-0"
        onClick={() => setOpen(false)}
      />
      <div className="relative mx-auto mt-20 w-[min(92vw,760px)] rounded-xl border border-border bg-card shadow-2xl">
        <div className="border-b border-border px-3 py-2">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tP("placeholder")}
            className="h-10 w-full rounded-md bg-background px-3 font-mono text-sm outline-none ring-1 ring-border focus:ring-brand/50"
          />
          {copyNotice ? <p role="status" className="pt-1 text-[11px] text-danger">{copyNotice}</p> : null}
        </div>
        <ul ref={listRef} className="max-h-[55vh] overflow-auto py-2">
          {items.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              {tP("empty")}
            </li>
          ) : (
            items.map((item, idx) => (
              <li key={item.id}>
                <button
                  data-index={idx}
                    aria-selected={idx === active}
                    className={`flex w-full items-center justify-between px-4 py-2 text-left font-mono text-[13px] ${
                    idx === active
                      ? "bg-brand/20 text-foreground shadow-[inset_2px_0_0_0_hsl(var(--brand))] text-left"
                      : "text-foreground/90 hover:bg-muted/50"
                  }`}
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => runCommand(item)}
                >
                  <span>{item.label}</span>
                  {item.hint ? <span className="text-[11px] text-muted-foreground">{item.hint}</span> : null}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
