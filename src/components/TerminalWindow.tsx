"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { ToolMetaPublic } from "@/tools/types";
import type { Locale } from "@/i18n/config";

export function TerminalWindow({
  tools,
  locale,
}: {
  tools: ToolMetaPublic[];
  locale: Locale;
}) {
  const [typed, setTyped] = useState("");
  const [visibleRows, setVisibleRows] = useState(0);
  const CMD = "browsertools list --all";
  const START_DELAY_MS = 60;
  const TYPE_SPEED_MS = 24;
  const OUTPUT_DELAY_MS = 80;
  const ROW_SPEED_MS = 14;
  const toolsRef = useRef(tools);
  toolsRef.current = tools;

  useEffect(() => {
    setTyped("");
    setVisibleRows(0);

    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        for (let i = 1; i <= CMD.length; i += 1) {
          timers.push(
            window.setTimeout(() => {
              setTyped(CMD.slice(0, i));
              if (i === CMD.length) {
                timers.push(
                  window.setTimeout(() => {
                    const rowTimer = window.setInterval(() => {
                      setVisibleRows((prev) => {
                        if (prev >= toolsRef.current.length) {
                          window.clearInterval(rowTimer);
                          return prev;
                        }
                        return prev + 1;
                      });
                    }, ROW_SPEED_MS);
                    timers.push(rowTimer);
                  }, OUTPUT_DELAY_MS),
                );
              }
            }, i * TYPE_SPEED_MS),
          );
        }
      }, START_DELAY_MS),
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [locale, tools.length]);

  const pad = Math.max(...tools.map((t) => t.slug.length)) + 2;

  return (
    <div className="no-select overflow-hidden rounded-md border border-border-strong/60 bg-[hsl(220_12%_5%)] shadow-[0_30px_80px_-30px_hsl(var(--brand)/0.25),0_0_0_1px_hsl(var(--border-strong)/0.5)]">
      <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-[11px] text-white/40">
          ~/browsertools — zsh
        </span>
      </div>
      <pre className="max-h-[440px] overflow-auto px-4 py-3 font-mono text-[12.5px] leading-[1.55] text-white/85">
        <span className="text-[hsl(152_80%_62%)]">➜</span>{" "}
        <span className="text-[hsl(188_85%_65%)]">~</span>{" "}
        <span>{typed}</span>
        {visibleRows === 0 && (
          <span className="ml-0.5 inline-block w-[7px] animate-pulse bg-[hsl(152_80%_62%)]">&nbsp;</span>
        )}
        {visibleRows > 0 && (
          <>
            {"\n"}
            {tools.slice(0, visibleRows).map((t) => (
              <span key={t.slug}>
                <Link
                  href={`/${t.slug}`}
                  className="inline-block transition-colors hover:text-[hsl(152_80%_62%)] hover:underline"
                >
                  <span className="text-[hsl(152_80%_62%)]">{t.slug.padEnd(pad)}</span>
                  <span className="text-white/40">{t.category.padEnd(12)}</span>
                  <span className="text-white/70">{t.shortName[locale]}</span>
                </Link>
                {"\n"}
              </span>
            ))}
            {visibleRows >= tools.length && (
              <>
                <span className="text-white/40">
                  {`\n${tools.length} tools · 0 trackers · 0 deps\n`}
                </span>
                <span className="text-[hsl(152_80%_62%)]">➜</span>{" "}
                <span className="text-[hsl(188_85%_65%)]">~</span>{" "}
                <span className="ml-0.5 inline-block w-[7px] animate-pulse bg-[hsl(152_80%_62%)]">&nbsp;</span>
              </>
            )}
          </>
        )}
      </pre>
    </div>
  );
}
