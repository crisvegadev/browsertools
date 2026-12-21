import { test } from "node:test";
import assert from "node:assert/strict";
import { decode, encode } from "./logic.ts";

const ROUND = ["", "f", "fo", "foo", "foob", "fooba", "foobar", "hello world 🚀"];

for (const kind of ["base32", "base32hex", "base58", "base85", "ascii85"] as const) {
  test(`${kind} round-trip`, () => {
    for (const s of ROUND) {
      const e = encode(kind, s);
      const d = decode(kind, e);
      assert.equal(d, s);
    }
  });
}

test("base32 known vector", () => {
  assert.equal(encode("base32", "foobar"), "MZXW6YTBOI======");
});

test("base58 preserves leading zeros", () => {
  const e = encode("base58", "\0\0abc");
  assert.equal(decode("base58", e), "\0\0abc");
});

test("ascii85 uses z for zero groups", () => {
  assert.ok(encode("ascii85", "\0\0\0\0hi").includes("z"));
});

test("invalid base32 throws", () => {
  assert.throws(() => decode("base32", "!!!!"));
});
