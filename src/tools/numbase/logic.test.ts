import test from "node:test";
import assert from "node:assert/strict";
import {
  applyInput,
  EMPTY_STATE,
  formatNumber,
  parseNumber,
  type Base,
  type NumBaseState,
} from "./logic.ts";

const all = (raw: string, base: Base) => {
  const result = parseNumber(raw, base);
  assert.equal(result.kind, "ok", `expected ${raw} (${base}) to parse`);
  const n = (result as { value: bigint }).value;
  return {
    bin: formatNumber(n, "bin"),
    oct: formatNumber(n, "oct"),
    dec: formatNumber(n, "dec"),
    hex: formatNumber(n, "hex"),
  };
};

test("converts between bases with optional own prefix and whitespace", () => {
  assert.deepEqual(all("255", "dec"), { bin: "11111111", oct: "377", dec: "255", hex: "FF" });
  assert.deepEqual(all("0xff", "hex"), all("ff", "hex"));
  assert.deepEqual(all("0b1010", "bin"), all("1010", "bin"));
  assert.deepEqual(all("0o17", "oct"), all("17", "oct"));
  assert.deepEqual(all("1111 0000", "bin").dec, "240");
});

test("hex digits that look like another base's prefix are kept", () => {
  assert.equal(all("0b1f", "hex").dec, "2847");
  assert.equal(all("0B", "hex").dec, "11");
  assert.equal(all("0x0b1f", "hex").dec, "2847");
});

test("a bare prefix or sign is incomplete, not empty", () => {
  assert.deepEqual(parseNumber("0x", "hex"), { kind: "incomplete" });
  assert.deepEqual(parseNumber("0b", "bin"), { kind: "incomplete" });
  assert.deepEqual(parseNumber("-", "dec"), { kind: "incomplete" });
  assert.deepEqual(parseNumber("   ", "dec"), { kind: "empty" });
});

test("other bases' prefixes and out-of-range digits are invalid", () => {
  assert.deepEqual(parseNumber("0x10", "dec"), { kind: "invalid" });
  assert.deepEqual(parseNumber("102", "bin"), { kind: "invalid" });
  assert.deepEqual(parseNumber("8", "oct"), { kind: "invalid" });
  assert.deepEqual(parseNumber("1-2", "dec"), { kind: "invalid" });
});

test("negative numbers convert with a leading sign", () => {
  assert.deepEqual(all("-10", "dec"), { bin: "-1010", oct: "-12", dec: "-10", hex: "-A" });
  assert.equal(all("-0xff", "hex").dec, "-255");
});

test("large values do not lose precision", () => {
  assert.equal(all("ffffffffffffffffffff", "hex").dec, "1208925819614629174706175");
});

const type = (keys: string[], base: Base, start: NumBaseState = EMPTY_STATE) => {
  let state = start;
  let raw = "";
  for (const k of keys) {
    raw = k === "\b" ? raw.slice(0, -1) : raw + k;
    state = applyInput(state, base, raw);
  }
  return state;
};

test("typing a negative number with a leading zero keeps its sign", () => {
  const hex = type(["-", "0", "x", "f", "f"], "hex");
  assert.deepEqual(hex.values, { bin: "-11111111", oct: "-377", dec: "-255", hex: "-0xff" });
  assert.equal(type(["-", "0", "1"], "dec").values.dec, "-01");
  assert.equal(type(["-", "0", "1"], "dec").values.bin, "-1");
  assert.equal(type(["-", "0", "7"], "oct").values.dec, "-7");
  assert.equal(type(["-", "0"], "dec").values.dec, "-0");
});

test("invalid input clears the other rows instead of leaving a stale conversion", () => {
  const state = type(["1", "2"], "dec");
  assert.equal(state.values.hex, "C");
  const bad = applyInput(state, "dec", "12z");
  assert.deepEqual(bad, { values: { bin: "", oct: "", dec: "12z", hex: "" }, errorBase: "dec" });
  assert.deepEqual(type(["\b", "\b"], "dec", state), EMPTY_STATE);
});

test("an explicit plus sign is accepted", () => {
  assert.deepEqual(all("+10", "dec"), all("10", "dec"));
  assert.deepEqual(parseNumber("+", "dec"), { kind: "incomplete" });
});
