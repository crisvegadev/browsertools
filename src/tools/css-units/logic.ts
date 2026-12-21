export type CssUnit = "px" | "rem" | "em" | "pt" | "pc" | "in" | "cm" | "mm" | "percent";

export const CSS_UNITS: Array<{ id: CssUnit; label: string }> = [
  { id: "px", label: "px" },
  { id: "rem", label: "rem" },
  { id: "em", label: "em" },
  { id: "pt", label: "pt" },
  { id: "pc", label: "pc" },
  { id: "in", label: "in" },
  { id: "cm", label: "cm" },
  { id: "mm", label: "mm" },
  { id: "percent", label: "%" },
];

export interface ConvertContext {
  rootPx: number;
  parentPx: number;
}

export function toPx(value: number, unit: CssUnit, ctx: ConvertContext): number {
  switch (unit) {
    case "px":      return value;
    case "rem":     return value * ctx.rootPx;
    case "em":      return value * ctx.parentPx;
    case "pt":      return (value * 96) / 72;
    case "pc":      return (value * 96) / 6;
    case "in":      return value * 96;
    case "cm":      return (value * 96) / 2.54;
    case "mm":      return (value * 96) / 25.4;
    case "percent": return (value / 100) * ctx.parentPx;
  }
}

export function fromPx(px: number, unit: CssUnit, ctx: ConvertContext): number {
  switch (unit) {
    case "px":      return px;
    case "rem":     return ctx.rootPx === 0 ? NaN : px / ctx.rootPx;
    case "em":      return ctx.parentPx === 0 ? NaN : px / ctx.parentPx;
    case "pt":      return (px * 72) / 96;
    case "pc":      return (px * 6) / 96;
    case "in":      return px / 96;
    case "cm":      return (px * 2.54) / 96;
    case "mm":      return (px * 25.4) / 96;
    case "percent": return ctx.parentPx === 0 ? NaN : (px / ctx.parentPx) * 100;
  }
}

export interface ConversionRow {
  unit: CssUnit;
  label: string;
  value: number;
}

export function convertAll(
  value: number,
  unit: CssUnit,
  ctx: ConvertContext,
): ConversionRow[] {
  if (!Number.isFinite(value)) return [];
  const px = toPx(value, unit, ctx);
  return CSS_UNITS.map(({ id, label }) => ({
    unit: id,
    label,
    value: fromPx(px, id, ctx),
  }));
}

/** Round to a reasonable number of significant digits for display. */
export function formatValue(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 100) return n.toFixed(2).replace(/\.?0+$/, "");
  if (abs >= 1) return n.toFixed(4).replace(/\.?0+$/, "");
  return n.toPrecision(4).replace(/\.?0+$/, "");
}
