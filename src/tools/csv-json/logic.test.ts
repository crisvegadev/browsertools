import test from "node:test";
import assert from "node:assert/strict";
import { csvToJson, jsonToCsv, parseCsv, resolveDelimiter } from "./logic.ts";

test("csvToJson keeps existing behavior for quoted fields and CRLF", () => {
  assert.deepEqual(csvToJson('name,city\r\nBob,"New York, NY"\r\nAnn,"say ""hi"""', ","), [
    { name: "Bob", city: "New York, NY" },
    { name: "Ann", city: 'say "hi"' },
  ]);
});

test("auto delimiter is detected from CSV input only; JSON input uses a comma", () => {
  assert.equal(resolveDelimiter("auto", "csv2json", "a;b\n1;2"), ";");
  assert.equal(resolveDelimiter("auto", "json2csv", '[{"name":"a|b|c"}]'), ",");
  assert.equal(resolveDelimiter(";", "json2csv", "[]"), ";");
});

test("blank lines in the middle do not produce empty rows", () => {
  assert.deepEqual(csvToJson("a,b\n1,2\n\n\r\n3,4\n", ","), [
    { a: "1", b: "2" },
    { a: "3", b: "4" },
  ]);
});

test("jsonToCsv serializes nested objects and arrays as JSON", () => {
  const csv = jsonToCsv([{ id: 1, meta: { x: 1 }, tags: ["a", "b"] }], ",");
  assert.equal(csv, 'id,meta,tags\n1,"{""x"":1}","[""a"",""b""]"');
  const back = csvToJson(csv, ",");
  assert.deepEqual(back, [{ id: "1", meta: '{"x":1}', tags: '["a","b"]' }]);
});

test("an unclosed quote is reported instead of swallowing the rest of the file", () => {
  assert.throws(() => parseCsv('a,b\n"open,1\n2,3', ","), /Unclosed quote.*line 2/);
});

test("duplicate headers get numeric suffixes instead of overwriting", () => {
  assert.deepEqual(csvToJson("id,name,name\n1,Ann,Lee", ","), [
    { id: "1", name: "Ann", name_2: "Lee" },
  ]);
});

test("jsonToCsv rejects rows that are not objects with their index", () => {
  assert.throws(() => jsonToCsv([{ a: 1 }, 5], ","), /Row 2 is not an object/);
  assert.throws(() => jsonToCsv([{ a: 1 }, null], ","), /Row 2 is not an object/);
  assert.throws(() => jsonToCsv({ a: 1 }, ","), /Expected JSON array of objects/);
});

test("jsonToCsv keeps null/undefined as empty cells and unions headers", () => {
  assert.equal(jsonToCsv([{ a: 1, b: null }, { c: "x" }], ","), "a,b,c\n1,,\n,,x");
});

test("a quote in the middle of a field is a literal character", () => {
  assert.deepEqual(csvToJson(`name,h\nAnn,5'6"\nBob,5'10"`, ","), [
    { name: "Ann", h: `5'6"` },
    { name: "Bob", h: `5'10"` },
  ]);
  assert.deepEqual(csvToJson('item,qty\n12" pizza,3\n', ","), [{ item: '12" pizza', qty: "3" }]);
});

test("jsonToCsv writes an array of arrays as rows as-is", () => {
  assert.equal(jsonToCsv([["name", "age"], ["Ann", 30]], ","), "name,age\nAnn,30");
  assert.deepEqual(csvToJson(jsonToCsv([["name", "age"], ["Ann", 30]], ","), ","), [
    { name: "Ann", age: "30" },
  ]);
  assert.throws(() => jsonToCsv([["a"], { a: 1 }], ","), /Row 2 is not an array/);
});

test("rows wider than the header are reported instead of truncated", () => {
  assert.throws(() => csvToJson("a,b\n1,2\n1,2,3,4", ","), /Row 2 has 4 fields but the header has 2/);
  assert.deepEqual(csvToJson("a,b\n1", ","), [{ a: "1", b: "" }]);
});

test("explicitly empty or whitespace-only single-column values are kept", () => {
  assert.deepEqual(csvToJson('a\n""\nx', ","), [{ a: "" }, { a: "x" }]);
  assert.deepEqual(csvToJson("a\n   \nx", ","), [{ a: "   " }, { a: "x" }]);
});

test("unclosed quote line number counts leading blank lines", () => {
  assert.throws(() => csvToJson('\n\n\n\na,b\n"open', ","), /line 6/);
});

test("a __proto__ header keeps its column", () => {
  const [row] = csvToJson("__proto__,a\nx,1", ",") as Record<string, string>[];
  assert.deepEqual(Object.entries(row), [["__proto__", "x"], ["a", "1"]]);
});
