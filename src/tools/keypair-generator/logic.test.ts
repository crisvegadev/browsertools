import { test } from "node:test";
import assert from "node:assert/strict";
import { familyOf, generateKeyPair, KEY_FAMILIES, keyFileName } from "./logic.ts";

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

test("each family exposes its variants and maps back to an algorithm", () => {
  assert.deepEqual(
    KEY_FAMILIES.map((f) => [f.id, f.variants.map((v) => v.algo)]),
    [
      ["RSA", ["RSA-2048", "RSA-3072", "RSA-4096"]],
      ["ECDSA", ["ECDSA-P256", "ECDSA-P384", "ECDSA-P521"]],
      ["Ed25519", ["Ed25519"]],
    ],
  );
});

test("familyOf finds the family of every algorithm", () => {
  assert.equal(familyOf("RSA-3072").id, "RSA");
  assert.equal(familyOf("ECDSA-P521").id, "ECDSA");
  assert.equal(familyOf("Ed25519").id, "Ed25519");
});

test("keyFileName uses the algorithm, the key kind and the format", () => {
  assert.equal(keyFileName("ECDSA-P256", "public", "pem"), "ecdsa-p256-public.pem");
  assert.equal(keyFileName("RSA-4096", "private", "pem"), "rsa-4096-private.pem");
  assert.equal(keyFileName("Ed25519", "private", "jwk"), "ed25519-private.jwk.json");
});

test("Ed25519 keypair shape", async () => {
  const kp = await generateKeyPair("Ed25519");
  assert.match(kp.publicPem, /BEGIN PUBLIC KEY/);
  assert.equal(kp.publicJwk.kty, "OKP");
  assert.equal(kp.publicJwk.crv, "Ed25519");
});
