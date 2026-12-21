import test from "node:test";
import assert from "node:assert/strict";
import { slugify } from "./logic.ts";

test("strips accents and joins words with the separator", () => {
  assert.equal(slugify("Hola Mundo! Esto es un ejemplo — 2026 ✨", "-", true, true), "hola-mundo-esto-es-un-ejemplo-2026");
  assert.equal(slugify("Canción Ñandú", "_", true, true), "cancion_nandu");
  assert.equal(slugify("  --Already--Slugged--  ", ".", false, true), "Already.Slugged");
});

test("transliterates Latin letters that have no accent decomposition", () => {
  assert.equal(slugify("Straße Æsir Øre Œuvre Łódź Đorđe Þór", "-", true, true), "strasse-aesir-ore-oeuvre-lodz-dorde-thor");
  assert.equal(slugify("STRASSE Straße", "-", false, true), "STRASSE-Strasse");
});

test("drops apostrophes inside words instead of splitting them", () => {
  assert.equal(slugify("Don't stop L’Oréal's", "-", true, true), "dont-stop-loreals");
  assert.equal(slugify("rock 'n' roll", "-", true, false), "rock-n-roll");
});

test("non-strict mode never emits mixed or repeated separators around spaces", () => {
  assert.equal(slugify("a _ b . c - d", "-", true, false), "a-b-c-d");
  assert.equal(slugify("a ! b", "_", true, false), "a_b");
  assert.equal(slugify("v1.2_beta-rc", "-", true, false), "v1.2_beta-rc");
  assert.equal(slugify(" -hello- ", "_", true, false), "hello");
});

test("returns an empty slug when nothing is sluggable", () => {
  assert.equal(slugify("✨ !!! ✨", "-", true, true), "");
  assert.equal(slugify("", "-", true, false), "");
});
