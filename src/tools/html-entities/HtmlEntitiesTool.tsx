"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { decodeHtmlEntities, encodeHtmlEntities } from "./logic";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE = '<a href="/search?q=café&lang=es">Tom & Jerry © 2026</a>';

export default function HtmlEntitiesTool() {
  const t = useTranslations("common");
  const [input, setInput] = useState("");
  const [encodeAll, setEncodeAll] = useState(false);
  useToolExample(() => setInput(EXAMPLE));

  const { mode, output } = useMemo(() => {
    if (!input) return { mode: "encode" as const, output: "" };
    const hasEntities = /&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);/.test(input);
    return hasEntities
      ? { mode: "decode" as const, output: decodeHtmlEntities(input) }
      : { mode: "encode" as const, output: encodeHtmlEntities(input, encodeAll) };
  }, [input, encodeAll]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
        <span>
          <span className="text-brand">⟩</span> auto —{" "}
          <span className="text-foreground">{t(mode)}</span>
          {mode === "encode" && (
            <label className="ml-4 inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground/80 hover:text-foreground">
              <input
                type="checkbox"
                checked={encodeAll}
                onChange={(e) => setEncodeAll(e.target.checked)}
                className="size-3 accent-[hsl(var(--brand))]"
              />
              encode all non-ASCII
            </label>
          )}
        </span>
        <button
          type="button"
          onClick={() => setInput("")}
          disabled={!input}
          className="text-muted-foreground/70 hover:text-foreground disabled:opacity-30"
        >
          [{t("clear")}]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="<div>hello & welcome</div>  /  &lt;div&gt;hello &amp; welcome&lt;/div&gt;"
          className="min-h-[280px] font-mono text-[13px]"
          aria-label={t("input")}
        />
        <div className="relative">
          <Textarea
            value={output}
            readOnly
            className="min-h-[280px] font-mono text-[13px]"
            placeholder="—"
            aria-label={t("output")}
          />
          {output && (
            <div className="absolute right-2 top-2">
              <CopyButton value={output} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
