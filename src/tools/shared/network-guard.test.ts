/**
 * Guards the "nothing leaves your browser" promise in code review: a new network call or
 * external script fails CI until it is added to ALLOWED with a reason. The Content Security
 * Policy in next.config.ts enforces the same rule in the browser.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const SRC = join(ROOT, "src");

const NETWORK_PATTERNS: { name: string; pattern: RegExp }[] = [
  { name: "fetch()", pattern: /(?<![\w.])fetch\s*\(/ },
  { name: "XMLHttpRequest", pattern: /\bXMLHttpRequest\b/ },
  { name: "WebSocket", pattern: /\bnew\s+WebSocket\b/ },
  { name: "EventSource", pattern: /\bnew\s+EventSource\b/ },
  { name: "sendBeacon", pattern: /\bsendBeacon\s*\(/ },
  { name: "external script", pattern: /<Script[^>]*\bsrc=["'{`]+https?:/ },
  { name: "external script", pattern: /<script[^>]*\bsrc=["'{`]+https?:/ },
];

/** Files allowed to match, each with the reason it is safe. Paths are relative to the repo root. */
const ALLOWED: Record<string, string> = {
  "src/tools/api-request/ApiRequestTool.tsx":
    "API Request Builder sends the request the user builds, to the URL the user types.",
  "src/tools/curl-to-code/logic.ts":
    "Generates and parses fetch() source code as text; it never runs it.",
  "src/tools/curl-to-code/CurlToCodeTool.tsx":
    "Sample fetch() snippet shown as text in the editor.",
  "src/app/layout.tsx": "Self-hosted Umami script; it never receives tool input.",
};

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry) && !/\.test\.ts$/.test(entry) ? [path] : [];
  });
}

test("no network calls or external scripts outside the allowlist", () => {
  const offenders: string[] = [];
  for (const file of sourceFiles(SRC)) {
    const rel = relative(ROOT, file).split(sep).join("/");
    if (rel in ALLOWED) continue;
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const { name, pattern } of NETWORK_PATTERNS) {
        if (pattern.test(line)) offenders.push(`${rel}:${i + 1} uses ${name}`);
      }
    });
  }
  assert.deepEqual(
    offenders,
    [],
    `Tools must run in the browser without network access. If this is intended, add the file to ALLOWED in ${relative(ROOT, import.meta.filename)} with a reason.`,
  );
});

test("every allowlisted file still exists", () => {
  for (const file of Object.keys(ALLOWED)) {
    assert.ok(statSync(join(ROOT, file)).isFile(), `${file} is allowlisted but missing`);
  }
});
