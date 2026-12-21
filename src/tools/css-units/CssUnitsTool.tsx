"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { CSS_UNITS, convertAll, type CssUnit, formatValue } from "./logic";

export default function CssUnitsTool() {
  const [value, setValue] = useState(16);
  const [unit, setUnit] = useState<CssUnit>("px");
  const [rootPx, setRootPx] = useState(16);
  const [parentPx, setParentPx] = useState(16);

  const rows = useMemo(
    () => convertAll(value, unit, { rootPx, parentPx }),
    [value, unit, rootPx, parentPx],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span className="text-brand">⟩</span> value
          <Input
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="h-8 w-28 font-mono text-[13px]"
          />
        </label>
        <div className="inline-flex flex-wrap rounded-md border border-border-strong bg-background/60 p-0.5">
          {CSS_UNITS.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setUnit(u.id)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                unit === u.id
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          root font-size (for rem)
          <Input
            type="number"
            value={rootPx}
            onChange={(e) => setRootPx(Number(e.target.value) || 0)}
            className="h-7 w-20 font-mono text-[12px]"
          />
          <span>px</span>
        </label>
        <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          parent size (for em / %)
          <Input
            type="number"
            value={parentPx}
            onChange={(e) => setParentPx(Number(e.target.value) || 0)}
            className="h-7 w-20 font-mono text-[12px]"
          />
          <span>px</span>
        </label>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => {
          const display = formatValue(r.value);
          const fullValue = `${display}${r.unit === "percent" ? "%" : r.unit}`;
          const highlight = r.unit === unit;
          return (
            <div
              key={r.unit}
              className={`flex items-center justify-between rounded-md border px-3 py-2 ${
                highlight
                  ? "border-brand/60 bg-brand/5"
                  : "border-border-strong bg-background/40"
              }`}
            >
              <div className="flex flex-col">
                <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                  {r.label}
                </span>
                <span className="font-mono text-[15px] text-foreground">{fullValue}</span>
              </div>
              {Number.isFinite(r.value) ? <CopyButton value={fullValue} /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
