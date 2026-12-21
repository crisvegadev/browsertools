"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Eraser } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { cases } from "./logic";

export default function CaseTool() {
  const t = useTranslations("common");
  const [input, setInput] = useState("Hello World - example text");

  const results = useMemo(() => {
    return Object.entries(cases).map(([name, fn]) => ({
      name,
      value: fn(input),
    }));
  }, [input]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-sm font-medium">Input</label>
        <Button variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
          <Eraser />
          {t("clear")}
        </Button>
      </div>
      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        mono={false}
        placeholder="Type anything…"
        className="min-h-[110px] text-[14px]"
      />

      <div className="grid gap-3 md:grid-cols-2">
        {results.map((r) => (
          <div
            key={r.name}
            className="group flex flex-col gap-2 rounded-xl border border-border bg-card/40 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {r.name}
              </span>
              <CopyButton value={r.value} />
            </div>
            <div className="break-all rounded-lg border border-border bg-background/50 px-3 py-2 font-mono text-[13px]">
              {r.value || <span className="text-muted-foreground">—</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
