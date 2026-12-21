import test from "node:test";
import assert from "node:assert/strict";
import { jsonToTypes } from "./logic.ts";

test("TS: primitive root", () => {
  assert.ok(jsonToTypes('"hello"', "typescript").includes("string"));
});

test("TS: object with optional & array", () => {
  const input = JSON.stringify([{ id: 1, name: "a" }, { id: 2 }]);
  const out = jsonToTypes(input, "typescript", "User");
  assert.ok(out.includes("interface"));
  assert.ok(out.includes("name?"));
  assert.ok(out.includes("id: number"));
});

test("Zod: emits z.infer alias", () => {
  const out = jsonToTypes('{"a":1}', "zod", "Obj");
  assert.ok(out.includes("z.object"));
  assert.ok(out.includes("z.infer"));
});

test("Go: emits struct with tags", () => {
  const out = jsonToTypes('{"user_id":1,"active":true}', "go", "Item");
  assert.ok(out.includes("type Item struct"));
  assert.ok(out.includes('json:"user_id"'));
  assert.ok(out.includes("int64"));
  assert.ok(out.includes("bool"));
});

test("Rust: emits struct with serde and snake_case rename", () => {
  const out = jsonToTypes('{"userId":1}', "rust", "User");
  assert.ok(out.includes("pub struct User"));
  assert.ok(out.includes("rename"));
  assert.ok(out.includes("pub user_id: i64"));
});

test("Heterogeneous array merges fields as optional", () => {
  const out = jsonToTypes(JSON.stringify([{ a: 1 }, { b: "x" }]), "typescript", "Row");
  assert.ok(out.includes("a?"));
  assert.ok(out.includes("b?"));
});

test("Invalid JSON throws", () => {
  assert.throws(() => jsonToTypes("not json", "typescript"));
});
