import test from "node:test";
import assert from "node:assert/strict";
import { signJwt, verifyJwt } from "./logic.ts";

test("sign + verify HS256 round-trip", async () => {
  const token = await signJwt({}, { sub: "abc", iat: 1 }, "secret", "HS256");
  assert.equal(token.split(".").length, 3);
  const r = await verifyJwt(token, "secret");
  assert.equal(r.valid, true);
  assert.equal(r.payload.sub, "abc");
});

test("verify fails with wrong secret", async () => {
  const token = await signJwt({}, { x: 1 }, "a", "HS256");
  const r = await verifyJwt(token, "b");
  assert.equal(r.valid, false);
});

test("HS512 works", async () => {
  const token = await signJwt({}, { x: 1 }, "k", "HS512");
  const r = await verifyJwt(token, "k");
  assert.equal(r.valid, true);
  assert.equal(r.header.alg, "HS512");
});

test("verify returns unsupported alg", async () => {
  const r = await verifyJwt("aGVhZGVy.cGF5bG9hZA.c2ln", "k");
  assert.equal(r.valid, false);
});
