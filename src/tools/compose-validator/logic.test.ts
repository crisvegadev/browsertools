import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, interpolate, parseDotenv, validateCompose } from "./logic.ts";

test("parseDotenv handles quotes and comments", () => {
  const env = parseDotenv(`
# comment
FOO=bar
BAZ="hello world"
QUX='a b'
WITH_COMMENT=value # trailing
`);
  assert.equal(env.FOO, "bar");
  assert.equal(env.BAZ, "hello world");
  assert.equal(env.QUX, "a b");
  assert.equal(env.WITH_COMMENT, "value");
});

test("interpolate ${VAR} and defaults", () => {
  const env = { A: "1", B: "" };
  const r = interpolate("${A} ${B:-fallback} ${C:-def} ${D}", env);
  assert.equal(r.interpolated, "1 fallback def ");
  assert.deepEqual(r.missing.sort(), ["D"]);
});

test("interpolate ignores ${VAR} inside YAML comments", () => {
  const r = interpolate(
    `services:\n  web:\n    # image: \${COMMENTED_VAR}\n    image: \${REAL}`,
    { REAL: "nginx" },
  );
  assert.ok(!r.missing.includes("COMMENTED_VAR"));
  assert.ok(r.interpolated.includes("# image: ${COMMENTED_VAR}"));
  assert.ok(r.interpolated.includes("image: nginx"));
});

test("interpolate bare $VAR", () => {
  const r = interpolate("$HOME/$USER", { HOME: "/home/me", USER: "me" });
  assert.equal(r.interpolated, "/home/me/me");
});

test("validateCompose flags missing image/build", () => {
  const r = validateCompose(`
services:
  web:
    ports: ["8080:80"]
`);
  assert.ok(r.issues.some((i) => i.message.includes("image") || i.message.includes("build")));
});

test("validateCompose catches unknown depends_on", () => {
  const r = validateCompose(`
services:
  web:
    image: nginx
    depends_on: [db]
`);
  assert.ok(r.issues.some((i) => i.message.includes("unknown service")));
});

test("validateCompose flags obsolete version", () => {
  const r = validateCompose(`
version: "3.8"
services:
  web:
    image: nginx
`);
  assert.ok(r.issues.some((i) => i.level === "info" && i.message.includes("obsolete")));
});

test("validateCompose good doc has no errors", () => {
  const r = validateCompose(`
services:
  web:
    image: nginx:alpine
    ports: ["80:80"]
  db:
    image: postgres:16
`);
  assert.equal(r.issues.filter((i) => i.level === "error").length, 0);
  assert.deepEqual(r.services.sort(), ["db", "web"]);
});

test("analyze integrates interpolation and validation", () => {
  const compose = `
services:
  web:
    image: \${IMG:-nginx}:\${TAG}
`;
  const env = "TAG=alpine";
  const r = analyze(compose, env);
  assert.equal(r.validation.services[0], "web");
  assert.ok(!r.interpolation.missing.includes("IMG"));
});
