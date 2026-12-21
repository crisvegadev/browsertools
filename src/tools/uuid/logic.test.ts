import test from "node:test";
import assert from "node:assert/strict";
import { generateUuids, uuidV4, uuidV7 } from "./logic.ts";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[47][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

test("uuidV4 generates RFC-compatible id", () => {
  assert.match(uuidV4(), UUID_RE);
});

test("uuidV7 generates RFC-compatible id", () => {
  assert.match(uuidV7(), UUID_RE);
});

test("generateUuids clamps count to safe range", () => {
  assert.equal(generateUuids("v4", 0).length, 1);
  assert.equal(generateUuids("v7", 9999).length, 500);
});
