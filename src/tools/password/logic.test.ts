import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  generatePassword,
  generatePassphrase,
  passphraseEntropyBits,
  passwordEntropyBits,
} from "./logic.ts";

test("generatePassword respects length and selected classes", () => {
  const pw = generatePassword({
    length: 24,
    upper: true,
    lower: true,
    digits: true,
    symbols: false,
    excludeAmbiguous: false,
    safeOnly: true,
  });
  assert.equal(pw.length, 24);
  assert.match(pw, /[A-Z]/);
  assert.match(pw, /[a-z]/);
  assert.match(pw, /[0-9]/);
});

test("generatePassphrase appends requested digit count", () => {
  const phrase = generatePassphrase({
    words: 4,
    separator: "-",
    capitalize: false,
    appendDigits: true,
    digitCount: 6,
    digitPosition: "end",
  });
  assert.match(phrase, /-\d{6}$/);
});

test("entropy helpers return positive values for non-empty input", () => {
  assert.ok(passwordEntropyBits("Aa1!Aa1!") > 0);
  assert.ok(
    passphraseEntropyBits({
      words: 6,
      separator: "-",
      capitalize: true,
      appendDigits: true,
      digitCount: 4,
    }) > 0,
  );
});

test("capitalizeAll capitalizes every word, capitalize only the first", () => {
  const base = { words: 5, separator: "-" as const, appendDigits: false };
  const all = generatePassphrase({ ...base, capitalize: false, capitalizeAll: true }).split("-");
  assert.equal(all.length, 5);
  for (const word of all) assert.match(word, /^[A-Z][a-z]*$/);

  const first = generatePassphrase({ ...base, capitalize: true }).split("-");
  assert.match(first[0], /^[A-Z]/);
  for (const word of first.slice(1)) assert.match(word, /^[a-z]+$/);
});

test("the 'Capitalize each word' checkbox is bound to capitalizeAll", () => {
  const source = readFileSync(fileURLToPath(new URL("./PasswordTool.tsx", import.meta.url)), "utf8");
  assert.match(source, /checked=\{phraseOpts\.capitalizeAll\b/);
  assert.doesNotMatch(source, /checked=\{phraseOpts\.capitalize\b(?!All)/);
});
