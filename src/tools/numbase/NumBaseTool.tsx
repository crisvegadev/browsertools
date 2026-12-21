"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { applyInput, BASE_KEYS, EMPTY_STATE } from "./logic";

export default function NumBaseTool() {
  const t = useTranslations("tools.numbase");
  const [state, setState] = useState(EMPTY_STATE);

  return (
    <div className="flex flex-col gap-3">
      <div className="font-mono text-[11px] text-muted-foreground">
        <span className="text-brand">⟩</span> {t("hint")}
      </div>
      <div className="divide-y divide-border/60 rounded-md border border-border bg-card/40">
        {BASE_KEYS.map((base) => (
          <div
            key={base}
            className="grid grid-cols-[90px_1fr_auto] items-center gap-3 px-3 py-2.5"
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {t(`bases.${base}`)}
            </div>
            <Input
              value={state.values[base]}
              onChange={(e) => setState((s) => applyInput(s, base, e.target.value))}
              invalid={state.errorBase === base}
              size="sm"
              className="font-mono"
              placeholder={base === "hex" ? "ff" : base === "bin" ? "1010" : ""}
            />
            <CopyButton value={state.values[base]} />
          </div>
        ))}
      </div>
    </div>
  );
}
