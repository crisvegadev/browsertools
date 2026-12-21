import test from "node:test";
import assert from "node:assert/strict";
import { hexToRgb, rgbToHex, rgbToHsl, rgbToHsv } from "./logic.ts";

test("hexToRgb parses valid hex values", () => {
  assert.deepEqual(hexToRgb("#ffffff"), { r: 255, g: 255, b: 255 });
  assert.deepEqual(hexToRgb("#000"), { r: 0, g: 0, b: 0 });
  // "bad" is three valid hex digits, so it is a legal CSS shorthand (#bbaadd).
  // Use a genuinely non-hex value for the rejection case.
  assert.deepEqual(hexToRgb("#bad"), { r: 187, g: 170, b: 221 });
  assert.equal(hexToRgb("xyz"), null);
});

test("rgbToHex serializes clamped values", () => {
  assert.equal(rgbToHex({ r: 255, g: 0, b: 128 }), "#ff0080");
});

test("rgb conversions stay in expected ranges", () => {
  const hsl = rgbToHsl({ r: 124, g: 92, b: 255 });
  const hsv = rgbToHsv({ r: 124, g: 92, b: 255 });
  assert.ok(hsl.h >= 0 && hsl.h <= 360);
  assert.ok(hsv.h >= 0 && hsv.h <= 360);
});
