export type Base = "bin" | "oct" | "dec" | "hex";

export const BASE_KEYS: Base[] = ["bin", "oct", "dec", "hex"];

const SPECS: Record<Base, { radix: number; prefix: string }> = {
  bin: { radix: 2, prefix: "0b" },
  oct: { radix: 8, prefix: "0o" },
  dec: { radix: 10, prefix: "" },
  hex: { radix: 16, prefix: "0x" },
};

export type ParseResult =
  | { kind: "empty" }
  /** A sign or prefix with no digits yet (e.g. "-", "0x"): still being typed, not an error. */
  | { kind: "incomplete" }
  | { kind: "invalid" }
  | { kind: "ok"; value: bigint };

const DIGITS = "0123456789abcdef";

export function parseNumber(raw: string, base: Base): ParseResult {
  const { radix, prefix } = SPECS[base];
  // Whitespace anywhere is ignored on purpose so grouped digits ("1111 0000") paste cleanly.
  let s = raw.replace(/\s+/g, "").toLowerCase();
  if (!s) return { kind: "empty" };

  const negative = s.startsWith("-");
  if (negative || s.startsWith("+")) s = s.slice(1);
  // Only this base's own prefix is stripped: "0b1f" is a valid hex number.
  if (prefix && s.startsWith(prefix)) s = s.slice(prefix.length);
  if (!s) return { kind: "incomplete" };

  let n = 0n;
  const R = BigInt(radix);
  for (const ch of s) {
    const d = DIGITS.indexOf(ch);
    if (d === -1 || d >= radix) return { kind: "invalid" };
    n = n * R + BigInt(d);
  }
  return { kind: "ok", value: negative ? -n : n };
}

export function formatNumber(n: bigint, base: Base): string {
  const sign = n < 0n ? "-" : "";
  const digits = (n < 0n ? -n : n).toString(SPECS[base].radix);
  return sign + (base === "hex" ? digits.toUpperCase() : digits);
}

export type NumBaseState = { values: Record<Base, string>; errorBase: Base | null };

export const EMPTY_STATE: NumBaseState = {
  values: { bin: "", oct: "", dec: "", hex: "" },
  errorBase: null,
};

/**
 * Applies a keystroke in one row. The edited row always keeps exactly what was typed,
 * so intermediate states like "-0" never lose their sign; only the other rows are reformatted.
 */
export function applyInput(state: NumBaseState, base: Base, raw: string): NumBaseState {
  const result = parseNumber(raw, base);
  if (result.kind === "empty") return EMPTY_STATE;
  if (result.kind === "incomplete") {
    return { values: { ...state.values, [base]: raw }, errorBase: null };
  }
  const values = {} as Record<Base, string>;
  for (const b of BASE_KEYS) {
    if (b === base) values[b] = raw;
    // Clear the other rows on invalid input so a stale conversion can't be copied.
    else values[b] = result.kind === "ok" ? formatNumber(result.value, b) : "";
  }
  return { values, errorBase: result.kind === "invalid" ? base : null };
}
