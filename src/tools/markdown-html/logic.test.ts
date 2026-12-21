import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  applyInline,
  DEFAULT_MARKDOWN,
  escapeHtml,
  markdownToHtml,
  resolveSafeHref,
} from "../markdown-html/logic.ts";

// ---------------------------------------------------------------------------
// BUG-2 (attribute-context injection) regression suite.
// The oracle below is token-level on purpose: `onmouseover=` legitimately
// appears inside a *correctly escaped* href value, so substring greps prove
// nothing. Only attribute-name allowlisting plus full tag-body consumption do.
// ---------------------------------------------------------------------------

type Attrs = Record<string, string>;

function extractAnchors(html: string): { attrs: Attrs; tagBody: string }[] {
  return [...html.matchAll(/<a\b([^>]*)>/g)].map((m) => {
    const attrs: Attrs = {};
    for (const a of m[1].matchAll(/([a-zA-Z][a-zA-Z0-9:-]*)\s*=\s*"([^"]*)"/g)) {
      attrs[a[1]] = a[2];
    }
    return { attrs, tagBody: m[1] };
  });
}

function assertAnchorsSafe(html: string): void {
  const anchors = extractAnchors(html);
  assert.ok(anchors.length > 0, "expected at least one anchor to inspect");

  for (const { attrs, tagBody } of anchors) {
    const names = Object.keys(attrs);
    assert.ok(
      names.every((n) => ["href", "rel", "target"].includes(n)),
      `unexpected anchor attributes: ${names.join(", ")}`,
    );
    assert.ok(names.length === 3, `expected href/rel/target, got ${names.join(", ")}`);

    // Every byte of the tag body must be a well-formed name="value" pair; raw
    // quotes inside a value leave unparsed junk that this comparison catches.
    const consumed = [...tagBody.matchAll(/\s*[a-zA-Z][a-zA-Z0-9:-]*\s*=\s*"[^"]*"/g)]
      .map((x) => x[0])
      .join("");
    assert.strictEqual(consumed, tagBody, `attribute breakout in <a${tagBody}>`);

    assert.ok(!/["']/.test(attrs.href ?? ""), `raw quote inside href: ${attrs.href}`);
  }
}

const AUDIT_POC = `[x](https://a.com/"onmouseover="location='//evil')`;

test("RED: resolveSafeHref is exported and is the authoritative scheme gate", () => {
  // Spec: the URL validation MUST be exported as a string-in/string-out function.
  assert.equal(resolveSafeHref("javascript:alert(1)"), null);
  assert.equal(resolveSafeHref("data:text/html;base64,PHNjcmlwdD4="), null);
  assert.equal(resolveSafeHref("vbscript:msgbox(1)"), null);
  assert.equal(resolveSafeHref("mailto:someone@example.com"), null);
  assert.equal(resolveSafeHref("/relative/path"), null);
  assert.equal(resolveSafeHref("https://"), null);
});

test("RED: resolveSafeHref unescapes, validates, then escapes exactly once", () => {
  // Input arrives document-escaped; output is the normalized href with one pass.
  assert.equal(
    resolveSafeHref("https://example.com/?a=1&amp;b=2"),
    "https://example.com/?a=1&amp;b=2",
  );
  assert.equal(resolveSafeHref("https://a.com/&quot;x&quot;"), "https://a.com/%22x%22");
  assert.equal(
    resolveSafeHref("https://e.com/p?q=&quot;x&quot;&amp;r=&#39;y&#39;"),
    // new URL() keeps the raw `&` query separator, so the single escape pass
    // turns it into `&amp;` — same rule as the benign ?a=1&b=2 golden.
    "https://e.com/p?q=%22x%22&amp;r=%27y%27",
  );
});

test("RED: a prefiltered https target that fails URL parsing emits no anchor", () => {
  // LINK_RE lets `https://[::1` through the scheme prefilter; resolveSafeHref
  // is the gate, so the label must fall back to already-escaped plain text.
  const html = markdownToHtml("[x](https://[::1)");

  assert.equal(html, "<p>x</p>");
  assert.ok(!html.includes("<a"), html);
});

test("escapeHtml escapes & < > and both quote characters, & first", () => {
  assert.equal(escapeHtml('& < > " \''), "&amp; &lt; &gt; &quot; &#39;");
});

test("escapeHtml does not re-encode entities inserted by the same pass", () => {
  assert.equal(escapeHtml("&amp; \"x\""), "&amp;amp; &quot;x&quot;");
});

test("BUG-2 red: audit PoC cannot break out of the href attribute", () => {
  const html = markdownToHtml(AUDIT_POC);

  assertAnchorsSafe(html);
});

test("BUG-2 red: a valid URL whose query contains quotes stays contained", () => {
  const html = markdownToHtml(`[x](https://e.com/p?q="x"&r='y')`);
  const anchors = extractAnchors(html);

  assert.equal(anchors.length, 1, "allowed scheme must still produce an anchor");
  assertAnchorsSafe(html);
});

test("quote-bearing plain text becomes entities in the document body", () => {
  assert.equal(markdownToHtml(`say "hi" & 'bye'`), "<p>say &quot;hi&quot; &amp; &#39;bye&#39;</p>");
});

test("dangerous schemes never become anchors", () => {
  for (const md of [
    "[x](javascript:alert(1))",
    "[x](data:text/html;base64,PHNjcmlwdD4=)",
    "[x](vbscript:msgbox(1))",
  ]) {
    const html = markdownToHtml(md);
    assert.ok(!html.includes("<a"), `anchor emitted for ${md}`);
    assert.doesNotMatch(html, /(href|src)\s*=\s*"[^"]*(javascript|data|vbscript):/i, md);
  }
});

test("malformed URL target is refused and rendered escaped", () => {
  const html = markdownToHtml("[x](http//example.com/path)");

  assert.equal(html, "<p>[x](http//example.com/path)</p>");
  assert.ok(!html.includes("<a"));
});

test("benign query ampersand is escaped exactly once", () => {
  const html = markdownToHtml("[x](https://example.com/?a=1&b=2)");

  assert.equal(
    html,
    '<p><a href="https://example.com/?a=1&amp;b=2" rel="noopener noreferrer" target="_blank">x</a></p>',
  );
  assert.ok(!html.includes("&amp;amp;"), "double-escaped entity in output");
});

test("benign link keeps the hardening attributes", () => {
  const html = markdownToHtml("[docs](https://example.com/a)");

  assert.equal(
    html,
    '<p><a href="https://example.com/a" rel="noopener noreferrer" target="_blank">docs</a></p>',
  );
});

test("HTML in a link label stays escaped", () => {
  const html = markdownToHtml("[<script>alert(1)</script>](https://example.com/)");

  assert.ok(!html.includes("<script"), "live script tag in output");
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), html);
  assertAnchorsSafe(html);
});

test("structural goldens guard the extraction", () => {
  assert.equal(markdownToHtml("# Title"), "<h1>Title</h1>");
  assert.equal(markdownToHtml("- a\n- b"), "<ul>\n<li>a</li>\n<li>b</li>\n</ul>");
  assert.equal(markdownToHtml("1. a\n2. b"), "<ol>\n<li>a</li>\n<li>b</li>\n</ol>");
  assert.equal(markdownToHtml("---"), "<hr />");
  // The whole document is escaped before structural matching, so `>` is already
  // `&gt;` and the blockquote branch never fires. Pinned as-is: turning it into
  // <blockquote> would add markup the tool does not emit today (no feature growth).
  assert.equal(markdownToHtml("> quoted"), "<p>&gt; quoted</p>");
});

test("fenced code content is not interpreted", () => {
  const html = markdownToHtml("```ts\nconst greeting = \"hello\";\n<img src=x onerror=alert(1)>\n```");

  assert.equal(
    html,
    "<p><pre><code>ts\nconst greeting = &quot;hello&quot;;\n&lt;img src=x onerror=alert(1)&gt;</code></pre></p>",
  );
  assert.ok(!html.includes("<img"), "live img tag from code content");
});

test("inline code, strong and em keep their markup", () => {
  assert.equal(applyInline("`c`"), "<code>c</code>");
  assert.equal(applyInline("**b**"), "<strong>b</strong>");
  assert.equal(applyInline("*i*"), "<em>i</em>");
  assert.equal(markdownToHtml("a **b** and `c` and *i*"), "<p>a <strong>b</strong> and <code>c</code> and <em>i</em></p>");
});

test("no markdown feature growth for tables, task lists and bare autolinks", () => {
  assert.equal(
    markdownToHtml("| a | b |\n| - | - |\n| 1 | 2 |"),
    "<p>| a | b |</p>\n<p>| - | - |</p>\n<p>| 1 | 2 |</p>",
  );
  assert.equal(markdownToHtml("- [x] done\n- [ ] todo"), "<ul>\n<li>[x] done</li>\n<li>[ ] todo</li>\n</ul>");
  assert.equal(markdownToHtml("visit example.com now"), "<p>visit example.com now</p>");
});

test("the shipped default document renders from the extracted transform", () => {
  assert.equal(
    markdownToHtml(DEFAULT_MARKDOWN),
    [
      "<h1>Markdown Editor</h1>",
      "<p>Write <strong>Markdown</strong> here and preview it instantly.</p>",
      "<h2>Features</h2>",
      "<ul>",
      "<li>Live preview</li>",
      "<li>HTML output</li>",
      "<li>Mobile friendly tabs</li>",
      "</ul>",
      "<p><pre><code>ts\nconst greeting = &quot;hello world&quot;;\nconsole.log(greeting);</code></pre></p>",
    ].join("\n"),
  );
});

test("CRLF input is normalized before transforms", () => {
  assert.equal(markdownToHtml("# Title\r\n\r\nbody"), "<h1>Title</h1>\n<p>body</p>");
});

test("the component keeps only wiring and consumes the single sanitized string", () => {
  const component = readFileSync(new URL("./MarkdownHtmlTool.tsx", import.meta.url), "utf8");

  assert.match(
    component,
    /import\s*\{\s*markdownToHtml,\s*DEFAULT_MARKDOWN\s*\}\s*from\s*"\.\/logic"/,
    "component must import the extracted transform",
  );
  assert.doesNotMatch(component, /function escapeHtml/, "transform must not live in the component");
  assert.match(component, /const html = useMemo\(\(\) => markdownToHtml\(markdown\), \[markdown\]\);/);
  assert.match(component, /dangerouslySetInnerHTML=\{\{ __html: html \}\}/);
  assert.match(component, /value=\{html\}/);
  assert.match(component, /exportFile\(html, "document\.html"/);
});

test("logic.ts stays a pure module", () => {
  const source = readFileSync(new URL("./logic.ts", import.meta.url), "utf8");

  assert.doesNotMatch(source, /from\s*"(react|next\/|@\/components)/);
  assert.doesNotMatch(source, /\b(document|window)\./);
});
