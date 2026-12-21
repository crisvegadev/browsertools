import test from "node:test";
import assert from "node:assert/strict";
import { convert } from "./logic.ts";

const value = (...args: Parameters<typeof convert>) => {
  const result = convert(...args);
  assert.ok(result?.ok, `expected a value, got ${JSON.stringify(result)}`);
  return result.value;
};

test("length conversions are exact", () => {
  assert.equal(value("length", "1", "ft", "in"), "12");
  assert.equal(value("length", "1", "mi", "ft"), "5280");
  assert.equal(value("length", "1", "yd", "ft"), "3");
  assert.equal(value("length", "1", "in", "cm"), "2.54");
  assert.equal(value("length", "1", "m", "ft"), "3.28083989501");
  assert.equal(value("length", "2.5", "km", "m"), "2500");
});

test("weight conversions are exact", () => {
  assert.equal(value("weight", "1", "lb", "oz"), "16");
  assert.equal(value("weight", "1", "lb", "kg"), "0.45359237");
  assert.equal(value("weight", "1", "kg", "g"), "1000");
});

test("small results are not rounded to zero", () => {
  assert.equal(value("weight", "0.1", "mg", "kg"), "0.0000001");
  assert.equal(value("length", "1", "mm", "mi"), "0.000000621371192237");
});

test("temperature conversions without padding", () => {
  assert.equal(value("temperature", "1", "c", "c"), "1");
  assert.equal(value("temperature", "100", "c", "f"), "212");
  assert.equal(value("temperature", "32", "f", "c"), "0");
  assert.equal(value("temperature", "0", "c", "k"), "273.15");
  assert.equal(value("temperature", "-40", "f", "c"), "-40");
  assert.equal(value("temperature", "-459.67", "f", "k"), "0");
});

test("temperatures below absolute zero are rejected", () => {
  assert.deepEqual(convert("temperature", "-500", "c", "k"), { ok: false, error: "belowAbsoluteZero" });
  assert.deepEqual(convert("temperature", "-1", "k", "c"), { ok: false, error: "belowAbsoluteZero" });
});

test("empty or non-numeric input yields no result instead of 0", () => {
  assert.equal(convert("length", "", "m", "ft"), null);
  assert.equal(convert("length", "  ", "m", "ft"), null);
  assert.equal(convert("length", "abc", "m", "ft"), null);
});

test("negative and zero values convert", () => {
  assert.equal(value("length", "-1", "m", "cm"), "-100");
  assert.equal(value("length", "0", "m", "ft"), "0");
});
