"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import {
  formatHsl,
  formatHsv,
  formatRgb,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
} from "./logic";

export default function ColorTool() {
  const [hex, setHex] = useState("#7c5cff");

  const parsed = useMemo(() => hexToRgb(hex), [hex]);
  const valid = Boolean(parsed);
  const rgb = parsed ?? { r: 0, g: 0, b: 0 };
  const { r, g, b } = rgb;
  const hsl = useMemo(() => rgbToHsl({ r, g, b }), [r, g, b]);
  const hsv = useMemo(() => rgbToHsv({ r, g, b }), [r, g, b]);

  const values: { label: string; value: string }[] = [
    { label: "HEX", value: rgbToHex(rgb) },
    { label: "RGB", value: formatRgb(rgb) },
    { label: "HSL", value: formatHsl(hsl) },
    { label: "HSV", value: formatHsv(hsv) },
    { label: "CSS var", value: `${hsl.h} ${hsl.s}% ${hsl.l}%` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-3">
          <div
            className="size-36 rounded-2xl border border-border-strong shadow-inner"
            style={{ background: valid ? rgbToHex(rgb) : "transparent" }}
          />
          <input
            type="color"
            value={valid ? rgbToHex(rgb) : "#000000"}
            onChange={(e) => setHex(e.target.value)}
            className="h-9 w-36 cursor-pointer rounded-lg border border-border-strong bg-card/60"
          />
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <label className="mb-2 block text-sm font-medium">HEX input</label>
            <Input
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              invalid={!valid && hex !== ""}
              placeholder="#7c5cff or 7c5cff or #abc"
              className="font-mono"
            />
          </div>
          <div className="grid gap-2">
            {values.map((v) => (
              <div
                key={v.label}
                className="flex items-center gap-3 rounded-lg border border-border bg-card/40 px-3 py-2 font-mono text-[13px]"
              >
                <span className="w-16 shrink-0 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {v.label}
                </span>
                <span className="min-w-0 flex-1 truncate">{v.value}</span>
                <CopyButton value={v.value} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick palettes */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Presets</label>
        <div className="flex flex-wrap gap-2">
          {[
            "#7c5cff",
            "#2dd4bf",
            "#f97316",
            "#ef4444",
            "#22c55e",
            "#eab308",
            "#3b82f6",
            "#ec4899",
            "#0ea5e9",
            "#a855f7",
            "#000000",
            "#ffffff",
          ].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setHex(c)}
              aria-label={c}
              className="size-8 rounded-lg border border-border-strong transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
