import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair } from "./logic.ts";

test("ECDSA P-256 keypair shape", async () => {
  const kp = await generateKeyPair("ECDSA-P256");
  assert.match(kp.publicPem, /BEGIN PUBLIC KEY/);
  assert.match(kp.privatePem, /BEGIN PRIVATE KEY/);
  assert.equal(kp.publicJwk.kty, "EC");
  assert.equal(kp.privateJwk.kty, "EC");
});

test("RSA 2048 signing keypair", async () => {
  const kp = await generateKeyPair("RSA-2048", "signing");
  assert.match(kp.publicPem, /BEGIN PUBLIC KEY/);
  assert.equal(kp.publicJwk.kty, "RSA");
});
