export type Category = "length" | "weight" | "temperature";

/** Size of one unit in the category's base unit (meters, kilograms), using exact definitions. */
export const UNITS = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523125 },
  temperature: { c: 1, f: 1, k: 1 },
} as const satisfies Record<Category, Record<string, number>>;

export type ConvertResult =
  | { ok: true; value: string }
  | { ok: false; error: "belowAbsoluteZero" | "unknownUnit" };

const formatter = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 12,
  useGrouping: false,
});

/** Rounds away binary floating-point noise (12.000000000000002 → "12") without padding. */
export function formatNumber(n: number): string {
  const text = formatter.format(n);
  return text === "-0" ? "0" : text;
}

function toKelvin(n: number, unit: string): number {
  if (unit === "c") return n + 273.15;
  if (unit === "f") return ((n - 32) * 5) / 9 + 273.15;
  return n;
}

function fromKelvin(k: number, unit: string): number {
  if (unit === "c") return k - 273.15;
  if (unit === "f") return ((k - 273.15) * 9) / 5 + 32;
  return k;
}

/** Converts `input` between units; returns null when the input is empty or not a number. */
export function convert(
  category: Category,
  input: string,
  fromUnit: string,
  toUnit: string,
): ConvertResult | null {
  if (input.trim() === "") return null;
  const num = Number(input);
  if (!Number.isFinite(num)) return null;

  if (category === "temperature") {
    const units: Record<string, number> = UNITS.temperature;
    if (!(fromUnit in units) || !(toUnit in units)) return { ok: false, error: "unknownUnit" };
    if (fromUnit === toUnit) return { ok: true, value: formatNumber(num) };
    const kelvin = toKelvin(num, fromUnit);
    // Small tolerance so exactly absolute zero (e.g. -459.67 °F) is not rejected by float noise.
    if (kelvin < -1e-9) return { ok: false, error: "belowAbsoluteZero" };
    return { ok: true, value: formatNumber(fromKelvin(Math.max(kelvin, 0), toUnit)) };
  }

  const units: Record<string, number> = UNITS[category];
  const from = units[fromUnit];
  const to = units[toUnit];
  if (from === undefined || to === undefined) return { ok: false, error: "unknownUnit" };
  return { ok: true, value: formatNumber((num * from) / to) };
}
