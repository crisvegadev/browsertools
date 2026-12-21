import { test } from "node:test";
import assert from "node:assert/strict";
import { needsDocumentReload } from "./network-policy.ts";

const slug = "api-request-builder";

test("no reload when the document was loaded on the tool page", () => {
  assert.equal(needsDocumentReload("https://browsertools.dev/api-request-builder", slug), false);
  assert.equal(needsDocumentReload("https://browsertools.dev/es/api-request-builder?x=1", slug), false);
  assert.equal(needsDocumentReload("https://browsertools.dev/api-request-builder/", slug), false);
});

test("reload when the document was loaded on another page", () => {
  assert.equal(needsDocumentReload("https://browsertools.dev/", slug), true);
  assert.equal(needsDocumentReload("https://browsertools.dev/es", slug), true);
  assert.equal(needsDocumentReload("https://browsertools.dev/es/json-formatter", slug), true);
  assert.equal(needsDocumentReload("https://browsertools.dev/api-request-builder-x", slug), true);
});

test("no reload when the URL cannot be parsed", () => {
  assert.equal(needsDocumentReload("", slug), false);
});
