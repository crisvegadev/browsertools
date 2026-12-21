import test from "node:test";
import assert from "node:assert/strict";
import { parseUA } from "./logic.ts";

const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0";
const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86";
const SAFARI_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

test("Firefox reports the Gecko version from the rv: token, not the frozen Gecko date", () => {
  const p = parseUA(FIREFOX);
  assert.deepEqual(p.browser, { name: "Firefox", version: "133.0" });
  assert.deepEqual(p.engine, { name: "Gecko", version: "133.0" });
  assert.deepEqual(p.os, { name: "Windows", version: "10.0" });
});

test("Chrome is Blink even though its UA also says AppleWebKit and Gecko", () => {
  const p = parseUA(CHROME);
  assert.deepEqual(p.browser, { name: "Chrome", version: "131.0.0.0" });
  assert.equal(p.engine.name, "Blink");
});

test("Edge wins over the Chrome token it also carries", () => {
  const p = parseUA(EDGE);
  assert.deepEqual(p.browser, { name: "Edge", version: "131.0.2903.86" });
  assert.equal(p.engine.name, "Blink");
});

test("Safari on iPhone: WebKit engine, iOS version and a mobile Apple device", () => {
  const p = parseUA(SAFARI_IPHONE);
  assert.deepEqual(p.browser, { name: "Safari", version: "17.5" });
  assert.deepEqual(p.engine, { name: "WebKit", version: "605.1.15" });
  assert.deepEqual(p.os, { name: "iOS", version: "17.5" });
  assert.deepEqual(p.device, { type: "mobile", vendor: "Apple", model: "iPhone" });
});

test("an unknown client stays Unknown instead of throwing", () => {
  const p = parseUA("curl/8.5.0");
  assert.equal(p.browser.name, "Unknown");
  assert.equal(p.engine.name, "Unknown");
});
