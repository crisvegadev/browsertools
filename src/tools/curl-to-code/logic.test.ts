import test from "node:test";
import assert from "node:assert/strict";
import { curlToCode, parseCurl, tokenize } from "./logic.ts";

test("tokenize handles quotes, backslashes and line continuations", () => {
  const t = tokenize(`curl 'https://a.com' \\\n  -H "X-A: 1" --data-raw "a=b"`);
  assert.deepEqual(t, ["curl", "https://a.com", "-H", "X-A: 1", "--data-raw", "a=b"]);
});

test("parseCurl: basic GET", () => {
  const p = parseCurl(`curl https://api.example.com/users?id=1`);
  assert.equal(p.method, "GET");
  assert.equal(p.url, "https://api.example.com/users?id=1");
});

test("parseCurl: POST with JSON body infers POST", () => {
  const p = parseCurl(
    `curl https://x -H "Content-Type: application/json" -d '{"a":1}'`,
  );
  assert.equal(p.method, "POST");
  assert.equal(p.body, '{"a":1}');
});

test("parseCurl: -u basic auth", () => {
  const p = parseCurl(`curl -u user:pass https://x`);
  assert.deepEqual(p.basicAuth, { user: "user", pass: "pass" });
});

test("parseCurl: -X overrides inferred method", () => {
  const p = parseCurl(`curl -X PATCH https://x -d "a"`);
  assert.equal(p.method, "PATCH");
});

test("emit fetch with JSON body", () => {
  const out = curlToCode(
    `curl https://x -H "content-type: application/json" -d '{"a":1}'`,
    "fetch",
  );
  assert.ok(out.includes('fetch("https://x"'));
  assert.ok(out.includes("JSON.stringify"));
});

test("emit python requests", () => {
  const out = curlToCode(
    `curl -X POST https://x -H "X-A: 1" -d 'x=y'`,
    "python",
  );
  assert.ok(out.includes("import requests"));
  assert.ok(out.includes('requests.request("POST"'));
});

test("emit go net/http", () => {
  const out = curlToCode(`curl https://x`, "go");
  assert.ok(out.includes("http.NewRequest"));
});

test("missing URL throws", () => {
  assert.throws(() => parseCurl(`curl -X GET`));
});

/* ---------------- code -> curl (reverse) ---------------- */

import { codeToCurl, emitCurl, curlToCode as _c2c } from "./logic.ts";

test("emitCurl basic", () => {
  const out = emitCurl({
    url: "https://x",
    method: "POST",
    headers: [["Content-Type", "application/json"]],
    body: '{"a":1}',
    form: null,
    uploadFile: null,
    basicAuth: null,
    insecure: false,
    warnings: [],
  });
  assert.ok(out.startsWith("curl -X POST"));
  // The URL goes last behind `--` so it can never parse as a curl option.
  assert.ok(out.trimEnd().endsWith("-- https://x"), out);
  assert.ok(out.includes("-H 'Content-Type: application/json'"));
  assert.ok(out.includes(`--data-raw '{"a":1}'`));
});

test("codeToCurl: fetch round-trip", () => {
  const curl = `curl -X POST 'https://api.example.com/u' -H 'Content-Type: application/json' -d '{"a":1}'`;
  const code = _c2c(curl, "fetch");
  const back = codeToCurl(code, "fetch");
  assert.ok(back.includes("https://api.example.com/u"));
  assert.ok(back.includes("-X POST"));
  assert.ok(back.includes(`'Content-Type: application/json'`));
  assert.ok(back.includes(`{"a":1}`));
});

test("codeToCurl: axios object form", () => {
  const code = `axios({ url: "https://x", method: "PATCH", headers: { "X-A": "1" }, data: { k: "v" } })`;
  const out = codeToCurl(code, "axios");
  assert.ok(out.includes("-X PATCH"));
  assert.ok(out.includes("https://x"));
  assert.ok(out.includes("'X-A: 1'"));
  assert.ok(out.includes(`"k":"v"`));
});

test("codeToCurl: python requests round-trip", () => {
  const curl = `curl -X POST https://api.example.com -H 'X-A: 1' -d '{"name":"Ada"}'`;
  const code = _c2c(curl, "python");
  const back = codeToCurl(code, "python");
  assert.ok(back.includes("https://api.example.com"));
  assert.ok(back.includes("-X POST"));
  assert.ok(back.includes("'X-A: 1'"));
});

test("codeToCurl: httpie basic", () => {
  const out = codeToCurl(`http POST https://x X-A:1 name=Ada age:=30`, "httpie");
  assert.ok(out.includes("-X POST"));
  assert.ok(out.includes("https://x"));
  assert.ok(out.includes("'X-A: 1'"));
  assert.ok(out.includes(`"name":"Ada"`));
  assert.ok(out.includes(`"age":30`));
});

/* ---------------- S1: tokenizer and flag parsing ---------------- */

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CurlError } from "./logic.ts";

test("combined short flags do not swallow the URL", () => {
  const p = parseCurl(`curl -sS https://api.x.com`);
  assert.equal(p.url, "https://api.x.com");
  assert.equal(p.method, "GET");
  assert.equal(parseCurl(`curl -sSLk https://a.com`).insecure, true);
});

test("a value may be attached to its short flag", () => {
  const p = parseCurl(`curl -XPOST https://x.com -d a=1 -HX-A:1`);
  assert.equal(p.method, "POST");
  assert.equal(p.body, "a=1");
  assert.deepEqual(p.headers.find(([k]) => k === "X-A"), ["X-A", "1"]);
});

test("-o and other value flags consume their argument", () => {
  assert.equal(parseCurl(`curl -o out.json https://x.com`).url, "https://x.com");
  assert.equal(parseCurl(`curl --max-time 10 --retry 3 https://x.com`).url, "https://x.com");
  assert.equal(parseCurl(`curl -m 5 -w '%{http_code}' https://x.com`).url, "https://x.com");
});

test("an unknown long flag never steals a URL", () => {
  assert.equal(parseCurl(`curl --some-new-flag https://x.com`).url, "https://x.com");
});

test("double-quoted strings decode backslash escapes", () => {
  const p = parseCurl(`curl -d "{\\"a\\":1}" https://x`);
  assert.equal(p.body, `{"a":1}`);
  assert.equal(p.url, "https://x");
  assert.deepEqual(tokenize(`"a\\\\b" "c\\d" "\\$x"`), ["a\\b", "c\\d", "$x"]);
});

test("$'...' ANSI-C strings are decoded", () => {
  const p = parseCurl(`curl https://x --data-raw $'{"a":"b\\nc","e":"\\u00e9"}'`);
  assert.equal(p.body, `{"a":"b\nc","e":"é"}`);
  assert.deepEqual(tokenize(`$'it\\'s' $'\\x41\\101'`), ["it's", "AA"]);
});

test("an invalid ANSI-C code point is kept literally instead of throwing", () => {
  assert.deepEqual(tokenize(`$'\\U7fffffff'`), ["\\U7fffffff"]);
});

test("--flag=value sets the flag", () => {
  const p = parseCurl(`curl --request=PUT --header=X-A:1 --data=a=1 https://x`);
  assert.equal(p.method, "PUT");
  assert.equal(p.body, "a=1");
  assert.deepEqual(p.headers[0], ["X-A", "1"]);
});

test("quotes inside an already-unquoted value are kept", () => {
  assert.equal(parseCurl(`curl -d '"hello"' https://x`).body, `"hello"`);
});

test("a URL without a scheme defaults to http like curl", () => {
  assert.equal(parseCurl(`curl example.com/a`).url, "http://example.com/a");
});

test("an invalid method is rejected instead of being injected into code", () => {
  assert.throws(() => parseCurl(`curl -X 'GET\nx' https://x`), (e: unknown) => e instanceof CurlError && e.code === "invalidMethod");
});

test("parse errors carry a code", () => {
  assert.throws(() => parseCurl(""), (e: unknown) => e instanceof CurlError && e.code === "empty");
  assert.throws(() => parseCurl("curl -X GET"), (e: unknown) => e instanceof CurlError && e.code === "missingUrl");
});

/* ---------------- S2: body flags ---------------- */

test("--json posts JSON with Content-Type and Accept", () => {
  const p = parseCurl(`curl --json '{"a":1}' https://x`);
  assert.equal(p.method, "POST");
  assert.equal(p.body, `{"a":1}`);
  assert.deepEqual(p.headers, [["Content-Type", "application/json"], ["Accept", "application/json"]]);
  assert.equal(parseCurl(`curl --json '{"a":' --json '1}' https://x`).body, `{"a":1}`);
});

test("-d sets the form Content-Type curl sends", () => {
  const p = parseCurl(`curl -d a=1 -d b=2 https://x`);
  assert.equal(p.body, "a=1&b=2");
  assert.deepEqual(p.headers, [["Content-Type", "application/x-www-form-urlencoded"]]);
});

test("-G moves the data into the query string", () => {
  const p = parseCurl(`curl -G -d q=1 --data-urlencode 'n=a b' https://x/s?x=0`);
  assert.equal(p.method, "GET");
  assert.equal(p.url, "https://x/s?x=0&q=1&n=a%20b");
  assert.equal(p.body, null);
  assert.deepEqual(p.headers, []);
});

test("--data-urlencode keeps order and encodes only the content", () => {
  const p = parseCurl(`curl -d a=1 --data-urlencode "msg=it's (ok)" -d b=2 https://x`);
  assert.equal(p.body, "a=1&msg=it%27s%20%28ok%29&b=2");
});

test("-T uploads a file with PUT", () => {
  const p = parseCurl(`curl -T data.bin https://x/up`);
  assert.equal(p.method, "PUT");
  assert.equal(p.uploadFile, "data.bin");
  assert.ok(curlToCode(`curl -T data.bin https://x/up`, "python").includes(`open("data.bin", "rb")`));
});

test("-d @file and --data-urlencode @file warn instead of sending the literal", () => {
  for (const cmd of [`curl -d @body.json https://x`, `curl --data-urlencode name@f.txt https://x`]) {
    const p = parseCurl(cmd);
    assert.equal(p.warnings.length, 1, cmd);
    assert.ok(curlToCode(cmd, "fetch").includes("NOTE:"), cmd);
  }
});

test("-I sends HEAD", () => {
  assert.equal(parseCurl(`curl -I https://x`).method, "HEAD");
});

/* ---------------- S3: multipart ---------------- */

test("-F parses files, types and literal fields", () => {
  const p = parseCurl(
    `curl -F a=1 -F 'file=@/tmp/a.png;type=image/png' -F 'doc=@r.pdf;filename=report.pdf' --form-string 'lit=@x' https://x`,
  );
  assert.deepEqual(p.form, [
    { name: "a", value: "1", kind: "text" },
    { name: "file", value: "/tmp/a.png", kind: "file", contentType: "image/png" },
    { name: "doc", value: "r.pdf", kind: "file", filename: "report.pdf" },
    { name: "lit", value: "@x", kind: "text" },
  ]);
  assert.equal(p.method, "POST");
  assert.deepEqual(p.headers, []);
});

test("multipart emitters upload files and never send a boundary-less Content-Type", () => {
  const cmd = `curl -F a=1 -F file=@a.png -H 'Content-Type: multipart/form-data' https://x`;
  for (const target of ["fetch", "axios", "python", "node"] as const) {
    const out = curlToCode(cmd, target);
    assert.ok(!out.includes(`"multipart/form-data"`), `${target}:\n${out}`);
    assert.ok(out.includes(`"a.png"`), `${target}:\n${out}`);
  }
  assert.ok(curlToCode(cmd, "python").includes(`open("a.png", "rb")`));
  assert.ok(curlToCode(cmd, "httpie").includes("file@a.png"));
});

test("Python keeps repeated form fields", () => {
  const out = curlToCode(`curl -F files=@a.png -F files=@b.png https://x`, "python");
  assert.ok(out.includes(`("files", ("a.png", f1))`), out);
  assert.ok(out.includes(`("files", ("b.png", f2))`), out);
});

test("Go multipart output has no unused imports and declares each file once", () => {
  const out = curlToCode(`curl -F a=1 -F x=@a.png -F y=@b.png https://x`, "go");
  assert.ok(out.includes(`"mime/multipart"`) && out.includes(`"os"`) && !out.includes(`"strings"`), out);
  assert.equal((out.match(/os\.Open/g) ?? []).length, 2);
  assert.ok(out.includes("FormDataContentType()"), out);
  const plain = curlToCode(`curl https://x`, "go");
  assert.ok(!plain.includes(`"strings"`) && !plain.includes(`"os"`), plain);
});

/* ---------------- S4: emitters ---------------- */

const JSON_CMD = `curl https://x -H 'Content-Type: application/json' -d '{"ok":true,"n":null,"f":false}'`;

test("Python uses Python literals for a JSON body", () => {
  const out = curlToCode(JSON_CMD, "python");
  assert.ok(out.includes(`"ok": True`) && out.includes(`"n": None`) && out.includes(`"f": False`), out);
});

test("a JSON null body stays JSON", () => {
  const out = curlToCode(`curl https://x -H 'Content-Type: application/json' -d null`, "fetch");
  assert.ok(out.includes("body: JSON.stringify(null)"), out);
});

test("Node sends basic auth", () => {
  assert.ok(curlToCode(`curl -u bob:pw https://x`, "node").includes(`auth: "bob:pw"`));
});

test("-k is honoured by every target", () => {
  const cmd = `curl -k https://x`;
  assert.ok(curlToCode(cmd, "python").includes("verify=False"));
  assert.ok(curlToCode(`curl -k -F a=@f https://x`, "python").includes("verify=False"));
  assert.ok(curlToCode(cmd, "go").includes("InsecureSkipVerify: true"));
  assert.ok(curlToCode(cmd, "node").includes("rejectUnauthorized: false"));
  assert.ok(curlToCode(cmd, "axios").includes("rejectUnauthorized: false"));
  assert.ok(curlToCode(cmd, "fetch").includes("rejectUnauthorized: false"));
  assert.ok(curlToCode(cmd, "httpie").includes("--verify=no"));
});

test("HTTPie arguments are shell-quoted", () => {
  const out = curlToCode(`curl https://x -H 'Authorization: Bearer abc' -u 'a b:c'`, "httpie");
  assert.ok(out.includes(`'Authorization:Bearer abc'`), out);
  assert.ok(out.includes(`-a 'a b:c'`), out);
});

test("values in notes cannot break out of a comment", () => {
  const out = curlToCode(`curl -d $'@a\\nalert(1)' https://x`, "fetch");
  assert.ok(!/\nalert\(1\)/.test(out), out);
});

function scratch(): string {
  return mkdtempSync(join(tmpdir(), "curl-to-code-"));
}

const SYNTAX_CMDS = [
  `curl https://x`,
  JSON_CMD,
  `curl -k -u u:p -F a=1 -F 'f=@a.png;type=image/png' -F g=@b.png https://x`,
  `curl -T up.bin https://x`,
  `curl -d @file https://x`,
];

test("generated JavaScript parses", () => {
  const dir = scratch();
  try {
    for (const cmd of SYNTAX_CMDS) {
      for (const target of ["fetch", "axios", "node"] as const) {
        const file = join(dir, "out.mjs");
        writeFileSync(file, curlToCode(cmd, target));
        const r = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
        assert.equal(r.status, 0, `${target} ${cmd}\n${r.stderr}`);
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const hasPython = spawnSync("python3", ["--version"]).status === 0;

test("generated Python compiles", { skip: !hasPython }, () => {
  const dir = scratch();
  try {
    for (const cmd of SYNTAX_CMDS) {
      const file = join(dir, "out.py");
      writeFileSync(file, curlToCode(cmd, "python"));
      const r = spawnSync("python3", ["-I", "-m", "py_compile", file], { encoding: "utf8" });
      assert.equal(r.status, 0, `${cmd}\n${r.stderr}`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/* ---------------- S5: code -> curl ---------------- */

test("reverse keeps // inside string literals", () => {
  const out = codeToCurl(
    `fetch("https://x", { headers: { Referer: "https://a.com/p" }, body: JSON.stringify({ u: 'http://b' }) })`,
    "fetch",
  );
  assert.ok(out.includes("'Referer: https://a.com/p'"), out);
  assert.ok(out.includes(`"u":"http://b"`), out);
});

const ROUND_TRIP = `curl -X POST 'https://api.x.com/u?a=1' -k -u 'u:p' -H 'X-A: 1' -F a=1 -F 'f=@a.png;type=image/png'`;

test("reverse reads the tool's own output for every source", () => {
  for (const source of ["fetch", "axios", "python", "httpie", "node"] as const) {
    const back = codeToCurl(curlToCode(ROUND_TRIP, source), source);
    for (const piece of ["https://api.x.com/u?a=1", "'X-A: 1'", "-F a=1", "'f=@a.png;type=image/png'", "-u u:p", "-k"]) {
      assert.ok(back.includes(piece), `${source} missing ${piece}:\n${back}`);
    }
  }
});

test("reverse round-trips JSON, upload and form bodies", () => {
  for (const source of ["fetch", "axios", "python", "httpie", "node"] as const) {
    const json = codeToCurl(curlToCode(JSON_CMD, source), source);
    assert.ok(json.includes(`{"ok":true,"n":null,"f":false}`), `${source}:\n${json}`);
    const up = codeToCurl(curlToCode(`curl -T up.bin https://x`, source), source);
    assert.ok(up.includes("-T up.bin") && !up.includes("-X PUT"), `${source}:\n${up}`);
  }
});

test("reverse HTTPie keeps an escaped @value as text and =@ as file contents", () => {
  const out = codeToCurl(`http --multipart POST https://x 'a=\\@lit' 'b=@notes.txt' f@a.png`, "httpie");
  assert.ok(out.includes("--form-string a=@lit"), out);
  assert.ok(out.includes("-F 'b=<notes.txt'"), out);
  assert.ok(out.includes("-F f=@a.png"), out);
  assert.ok(curlToCode(`curl --form-string lit=@x https://x`, "httpie").includes(`'lit=\\@x'`));
});

test("reverse HTTPie defaults to http:// and supports query items", () => {
  assert.ok(codeToCurl(`http example.com q==1`, "httpie").includes("http://example.com/?q=1"));
});

test("codeToCurl rejects an unknown source", () => {
  assert.throws(() => codeToCurl("x", "go" as never), (e: unknown) => e instanceof CurlError && e.code === "unknownSource");
});

/* ---------------- Review round 1 regressions ---------------- */

test("-F strips quotes around a file name", () => {
  const p = parseCurl(`curl -F 'f=@"my file.png"' https://x`);
  assert.deepEqual(p.form, [{ name: "f", value: "my file.png", kind: "file" }]);
  const p2 = parseCurl(`curl -F 'f=<"note 1.txt"' https://x`);
  assert.deepEqual(p2.form, [{ name: "f", value: "note 1.txt", kind: "textFile" }]);
  for (const target of ["fetch", "axios", "python", "go", "httpie", "node"] as const) {
    const out = curlToCode(`curl -F 'f=@"my file.png"' https://x`, target);
    assert.ok(!out.includes(`\\"my file.png\\"`), `${target} kept the quotes:\n${out}`);
    assert.ok(out.includes("my file.png"), `${target}:\n${out}`);
  }
});

test("httpie multi-line --raw round-trips as a body, not a data item", () => {
  const cmd = `curl https://x -H 'Content-Type: application/xml' --data-raw '<a>\\n  <b/>\\n</a>'`;
  const httpie = curlToCode(cmd, "httpie");
  assert.ok(httpie.includes("<b/>"), httpie);
  const back = codeToCurl(httpie, "httpie");
  assert.ok(back.includes("<b/>"), back);
  assert.ok(!back.includes(`{"--raw"`), back);
});

test("empty header value survives the tool's own round-trip", () => {
  const p = parseCurl(`curl -H 'X-Empty;' https://x`);
  assert.deepEqual(p.headers, [["X-Empty", ""]]);
  const out = emitCurl(p);
  assert.ok(out.includes(`'X-Empty;'`), out);
  assert.deepEqual(parseCurl(out).headers, [["X-Empty", ""]]);
});

test("httpie keeps ;filename= for form files", () => {
  const cmd = `curl -F 'f=@a.png;filename="my file.png"' https://x`;
  const httpie = curlToCode(cmd, "httpie");
  assert.ok(httpie.includes(`;filename=my file.png`), httpie);
  const back = codeToCurl(httpie, "httpie");
  assert.ok(back.includes(";filename=my file.png"), back);
  assert.equal(parseCurl(back).form?.[0]?.filename, "my file.png");
});

test("fetch -k snippet declares the undici dependency", () => {
  const out = curlToCode(`curl -k https://x`, "fetch");
  assert.ok(out.includes("// requires: npm i undici"), out);
});

test("python sends a JSON null body as text", () => {
  const out = curlToCode(`curl -H 'Content-Type: application/json' -d null https://x`, "python");
  assert.ok(out.includes(`data = "null"`), out);
  assert.ok(!out.includes("json=payload"), out);
});

test("go uses Header.Add so repeated headers survive", () => {
  const out = curlToCode(`curl -H 'X-A: 1' -H 'X-A: 2' https://x`, "go");
  assert.ok(out.includes(`Header.Add("X-A", "1")`), out);
  assert.ok(out.includes(`Header.Add("X-A", "2")`), out);
});

test("fetch basic auth handles non-Latin1 credentials", () => {
  const out = curlToCode(`curl -u 'usér:pw' https://x`, "fetch");
  assert.ok(!out.includes("btoa"), out);
  assert.ok(out.includes(`Buffer.from("usér:pw", "utf8")`), out);
  const back = codeToCurl(out, "fetch");
  assert.ok(back.includes(`-u 'usér:pw'`), back);
});

test("httpie with an invalid URL throws invalidUrl, not a TypeError", () => {
  assert.throws(
    () => codeToCurl(`http http:// q==1`, "httpie"),
    (e: unknown) => e instanceof CurlError && e.code === "invalidUrl",
  );
});

test("emitCurl keeps an explicit -X GET when a body is present", () => {
  const out = emitCurl(parseCurl(`curl -X GET https://x -d a=1`));
  assert.ok(out.includes("-X GET"), out);
});

/* ---------------- Review round 2 regressions ---------------- */

test("reverse rejects an invalid method instead of injecting it into curl", () => {
  for (
    const [source, code] of [
      ["fetch", `fetch("https://x", { method: "GET; touch /tmp/pwned #" })`],
      ["axios", `axios({ url: "https://x", method: "POST; id" })`],
      ["python", `requests.request("POST; id", "https://x")`],
      ["node", `https.request({ hostname: "x", method: "GET; id" })`],
    ] as const
  ) {
    assert.throws(
      () => codeToCurl(code, source),
      (e: unknown) => e instanceof CurlError && e.code === "invalidMethod",
      `${source}: ${code}`,
    );
  }
});

test("reverse quotes a method with shell metacharacters that are valid HTTP token chars", () => {
  for (
    const [source, code, fragment] of [
      ["fetch", `fetch("https://x", { method: "A|id" })`, "-X 'A|ID'"],
      ["fetch", 'fetch("https://x", { method: "`id`" })', "-X '`ID`'"],
      ["axios", `axios({ url: "https://x", method: "a&id" })`, "-X 'A&ID'"],
      ["python", `requests.request("$HOME", "https://x")`, "-X '$HOME'"],
    ] as const
  ) {
    const out = codeToCurl(code, source);
    assert.ok(out.includes(fragment), `${source}: ${out}`);
  }
  assert.ok(emitCurl(parseCurl(`curl -X PATCH https://x`)).includes("-X PATCH"));
});

test("reverse never lets a URL be parsed as a curl option", () => {
  for (
    const [source, code, fragment] of [
      ["fetch", `fetch("-o/tmp/x")`, "-- http://-o/tmp/x"],
      ["axios", `axios({ url: "--config /tmp/x", method: "POST" })`, "-- 'http://--config /tmp/x'"],
      ["python", `requests.request("POST", "-K/tmp/cfg")`, "-- http://-K/tmp/cfg"],
    ] as const
  ) {
    const out = codeToCurl(code, source);
    // The URL is normalized (http:// prefix) and guarded behind `--`.
    assert.ok(out.includes(fragment), `${source}:\n${out}`);
    assert.equal(parseCurl(out).url, fragment.slice(3).replaceAll("'", ""), `${source}:\n${out}`);
  }
});

test("reverse surfaces unmapped request parts as NOTE comments", () => {
  const node = `const req = https.request({ hostname: "x", method: "POST" });\nreq.write(payload);\nreq.end();`;
  assert.ok(codeToCurl(node, "node").includes("NOTE:"), node);
  const axios = `axios.get("https://x", { params: { q: 1 } })`;
  assert.ok(codeToCurl(axios, "axios").includes("NOTE:"), axios);
  const python = `requests.get("https://x", params={"q": "1"})`;
  assert.ok(codeToCurl(python, "python").includes("NOTE:"), python);
});

test("reverse converts req.write(JSON.stringify(...)) into a body", () => {
  const node = `const req = https.request({ hostname: "x", method: "POST", headers: { "Content-Type": "application/json" } });\nreq.write(JSON.stringify({ a: 1 }));\nreq.end();`;
  const out = codeToCurl(node, "node");
  assert.ok(out.includes(`--data-raw '{"a":1}'`), out);
  assert.ok(!out.includes("NOTE:"), out);
});

test("httpie does not take a bare hostname for a method", () => {
  const out = codeToCurl(`http localhost q==1`, "httpie");
  assert.ok(!out.includes("-X LOCALHOST"), out);
  assert.ok(out.includes("http://localhost/?q=1"), out);
  // A custom method still works when the next token is clearly a host.
  assert.ok(codeToCurl(`http PROPFIND example.com`, "httpie").includes("-X PROPFIND"));
});

test("ignored curl options are surfaced as NOTE comments", () => {
  const cmd = `curl --proxy http://p:8080 --cacert ca.pem --compressed https://x`;
  const out = curlToCode(cmd, "fetch");
  assert.ok(out.includes("NOTE:"), out);
  assert.ok(out.toLowerCase().includes("proxy") && out.toLowerCase().includes("cacert"), out);
  assert.equal(parseCurl(`curl -x http://p:8080 https://x`).warnings.length, 1);
  assert.equal(parseCurl(`curl -L https://x`).warnings.length, 1);
  // Options that cannot affect the request stay silent.
  assert.equal(parseCurl(`curl -o out.json -m 5 https://x`).warnings.length, 0);
});

/* ---------------- Review round 3 regressions ---------------- */

test("httpie file upload next to plain = fields sends everything as multipart", () => {
  const out = codeToCurl(`http POST https://x f@a.png x=1`, "httpie");
  assert.ok(out.includes("-F f=@a.png"), out);
  assert.ok(out.includes("-F x=1"), out);
  assert.ok(!out.includes("--data-raw"), out);
  assert.equal(parseCurl(out).form?.length, 2, out);
});

test("httpie JSON items dropped next to a file upload are surfaced as NOTE", () => {
  const out = codeToCurl(`http POST https://x f@a.png k:=1`, "httpie");
  assert.ok(out.includes("-F f=@a.png"), out);
  assert.ok(out.includes("NOTE:"), out);
  assert.ok(out.includes("\"k\""), out);
});

test("httpie -f with only text fields stays urlencoded", () => {
  const out = codeToCurl(`http -f POST https://x a=1`, "httpie");
  assert.ok(out.includes("Content-Type: application/x-www-form-urlencoded"), out);
  assert.ok(out.includes("--data-raw a=1"), out);
});

test("httpie form values starting with = round-trip as form fields, not query", () => {
  const out = curlToCode(`curl --form-string 'x==y' https://h/p`, "httpie");
  assert.ok(out.includes("x=\\=y"), out);
  // Reading it back must yield the form field, not a query item.
  const back = codeToCurl(out, "httpie");
  assert.ok(back.includes("-F x==y"), back);
  assert.ok(!back.includes("?"), back);
  // Same for string values of a JSON object body.
  const json = curlToCode(`curl -H 'Content-Type: application/json' -d '{"a":"=y"}' https://x`, "httpie");
  assert.ok(json.includes("a=\\=y"), json);
  const jsonBack = codeToCurl(json, "httpie");
  assert.ok(jsonBack.includes(`--data-raw '{"a":"=y"}'`), jsonBack);
});

test("-G puts the query before the URL fragment", () => {
  assert.equal(parseCurl(`curl -G -d a=1 'https://x/p#frag'`).url, "https://x/p?a=1#frag");
  assert.equal(parseCurl(`curl -G -d a=1 'https://x/p?z=9#frag'`).url, "https://x/p?z=9&a=1#frag");
  assert.equal(parseCurl(`curl -G -d a=1 'https://x/p'`).url, "https://x/p?a=1");
});

test("httpie header values with backslashes round-trip", () => {
  for (const v of ["a\\\\b", "a\\\\\\\\b", "a\\\\:b", "a\\\\@b", "normal"]) {
    const cmd = `curl -H 'X-B: ${v}' https://x`;
    const back = codeToCurl(curlToCode(cmd, "httpie"), "httpie");
    assert.equal(parseCurl(back).headers[0][1], v, `${cmd} ->\n${curlToCode(cmd, "httpie")}\n->\n${back}`);
  }
});

test("unconvertible JS and Python bodies are surfaced as NOTE comments", () => {
  const fetch = `fetch("https://x", { method: "POST", body: payload })`;
  assert.ok(codeToCurl(fetch, "fetch").includes("NOTE:"), fetch);
  const axios = `axios.post("https://x", payload)`;
  assert.ok(codeToCurl(axios, "axios").includes("NOTE:"), axios);
  const data = `requests.post("https://x", data=payload)`;
  assert.ok(codeToCurl(data, "python").includes("NOTE:"), data);
  const files = `requests.post("https://x", files=files)`;
  assert.ok(codeToCurl(files, "python").includes("NOTE:"), files);
  // Resolvable bodies stay silent.
  assert.ok(!codeToCurl(`fetch("https://x", { method: "POST", body: JSON.stringify({a: 1}) })`, "fetch").includes("NOTE:"));
});

test("httpie keeps a __proto__ field in a JSON body", () => {
  const out = codeToCurl(`http POST https://x __proto__=1 a=2`, "httpie");
  assert.ok(out.includes(`"__proto__":"1"`), out);
  assert.ok(out.includes(`"a":"2"`), out);
});

test("--data-urlencode with a lone surrogate does not throw", () => {
  const p = parseCurl(`curl --data-urlencode $'\\ud800' https://x`);
  assert.equal(p.body, "\ud800");
  assert.doesNotThrow(() => curlToCode(`curl --data-urlencode $'\\ud800' https://x`, "httpie"));
});
