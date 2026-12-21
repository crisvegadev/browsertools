import test from "node:test";
import assert from "node:assert/strict";
import { convertAll, formatValue, fromPx, toPx } from "./logic.ts";

const CTX = { rootPx: 16, parentPx: 16 };

test("rem ↔ px with 16px root", () => {
  assert.equal(toPx(1, "rem", CTX), 16);
  assert.equal(fromPx(32, "rem", CTX), 2);
});

test("pt conversions", () => {
  assert.equal(toPx(12, "pt", CTX), 16);
  assert.ok(Math.abs(fromPx(16, "pt", CTX) - 12) < 1e-9);
});

test("cm ↔ px", () => {
  assert.ok(Math.abs(toPx(2.54, "cm", CTX) - 96) < 1e-9);
});

test("em uses parent size", () => {
  const ctx = { rootPx: 16, parentPx: 20 };
  assert.equal(toPx(1, "em", ctx), 20);
});

test("percent relative to parent", () => {
  const ctx = { rootPx: 16, parentPx: 200 };
  assert.equal(toPx(50, "percent", ctx), 100);
  assert.equal(fromPx(100, "percent", ctx), 50);
});

test("convertAll returns all units", () => {
  const rows = convertAll(16, "px", CTX);
  const map = Object.fromEntries(rows.map((r) => [r.unit, r.value]));
  assert.equal(map.rem, 1);
  assert.ok(Math.abs(map.pt - 12) < 1e-9);
});

test("formatValue trims zeros", () => {
  assert.equal(formatValue(16), "16");
  assert.equal(formatValue(1.5), "1.5");
  assert.equal(formatValue(0), "0");
});

test("zero root yields NaN for rem/em without crash", () => {
  const ctx = { rootPx: 0, parentPx: 0 };
  assert.ok(Number.isNaN(fromPx(10, "rem", ctx)));
});
