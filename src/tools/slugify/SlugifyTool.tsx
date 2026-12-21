"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { slugify, type Sep } from "./logic";

export default function SlugifyTool() {
  const [input, setInput] = useState("Hola Mundo! Esto es un ejemplo — 2026 ✨");
  const [sep, setSep] = useState<Sep>("-");
  const [lower, setLower] = useState(true);
  const [strict, setStrict] = useState(true);

  const output = useMemo(
    () => slugify(input, sep, lower, strict),
    [input, sep, lower, strict],
  );

  return (
    <div className="flex flex-col gap-4">
      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste any text…"
        className="min-h-[100px]"
      />

      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <span className="text-muted-foreground">
          <span className="text-brand">⟩</span> separator
        </span>
        {(["-", "_", "."] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSep(s)}
            className={`rounded-[4px] border px-2 py-1 transition-colors ${
              sep === s
                ? "border-brand bg-brand/10 text-brand"
                : "border-border-strong text-muted-foreground hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
        <label className="ml-3 inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground hover:text-foreground">
          <input
            type="checkbox"
            checked={lower}
            onChange={(e) => setLower(e.target.checked)}
            className="size-3 accent-[hsl(var(--brand))]"
          />
          lowercase
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground hover:text-foreground">
          <input
            type="checkbox"
            checked={strict}
            onChange={(e) => setStrict(e.target.checked)}
            className="size-3 accent-[hsl(var(--brand))]"
          />
          strict (a-z, 0-9 only)
        </label>
      </div>

      <div className="relative">
        <Textarea
          value={output}
          readOnly
          className="min-h-[80px]"
          placeholder="—"
        />
        {output && (
          <div className="absolute right-2 top-2">
            <CopyButton value={output} />
          </div>
        )}
      </div>
    </div>
  );
}
