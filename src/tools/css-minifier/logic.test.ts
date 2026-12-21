import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { minifyCss } from "./logic.ts";

/**
 * Contract under test (specs/css-minifier/spec.md): minification may only shorten
 * CODE; it may never alter DATA (the bytes inside quoted strings). Goldens pin the
 * benign corpus against drift; the corruption corpus is the red-first driver.
 */

/**
 * GOLDENS — captured with `node -e` from the VERBATIM extraction of
 * CssMinifierTool.tsx's chained replaces (pre-fix, corruption bugs intact) over
 * quoted-string-free stylesheets. Benign output must not move by one byte.
 */
const GOLDEN_STYLESHEETS: Array<{ name: string; input: string; golden: string }> = [
  {
    name: "single rule block",
    input: "body {\n  margin: 0;\n  padding: 0;\n}",
    golden: "body{margin:0;padding:0;}",
  },
  {
    name: "multi rule block",
    input:
      ".container {\n  max-width: 1200px;\n  margin: 0 auto;\n}\n\n.header {\n  display: flex;\n  align-items: center;\n}\n\n.footer {\n  margin-top: 20px;\n}",
    golden:
      ".container{max-width:1200px;margin:0 auto;}.header{display:flex;align-items:center;}.footer{margin-top:20px;}",
  },
  {
    name: "shorthand declarations",
    input:
      "a {\n  font: 14px/1.5 Arial, sans-serif;\n  background: #fff url(bg.png) no-repeat right top;\n  border: 1px solid #ccc;\n  padding: 10px 20px 10px 20px;\n}",
    golden:
      "a{font:14px/1.5 Arial,sans-serif;background:#fff url(bg.png) no-repeat right top;border:1px solid #ccc;padding:10px 20px 10px 20px;}",
  },
  {
    name: "@media query",
    input:
      "@media (min-width: 768px) and (max-width: 991px) {\n  .grid {\n    grid-template-columns: 1fr  1fr;\n    gap: 16px;\n  }\n}",
    golden: "@media (min-width:768px) and (max-width:991px){.grid{grid-template-columns:1fr 1fr;gap:16px;}}",
  },
  {
    name: "selector list and combinator spacing",
    input: "a , b > c + d ~ e {\n  color : red ;\n  text-decoration : none ;\n}",
    golden: "a,b>c+d~e{color:red;text-decoration:none;}",
  },
  {
    name: "trailing semicolon absent",
    input: "p {\n  color: blue;\n  font-weight: bold\n}\nh1 { margin:0 }",
    golden: "p{color:blue;font-weight:bold}h1{margin:0}",
  },
  {
    name: "real comments between declarations",
    input:
      "/* header comment */\n.nav {\n  /* inline */\n  display: block;\n  gap: 8px;   /* trailing */\n}",
    golden: ".nav{display:block;gap:8px;}",
  },
  {
    name: "descendant and pseudo selector spacing",
    input:
      "ul li   a {\n    color  :  green\n}\ntable > tbody  >  tr :nth-child( 2n ) { background : #eee }",
    // `tr :nth-child` (a descendant) used to collapse into `tr:nth-child` (the row
    // itself); the space is now kept because removing it changes the selector.
    golden: "ul li a{color:green}table>tbody>tr :nth-child( 2n ){background:#eee}",
  },
];

for (const fixture of GOLDEN_STYLESHEETS) {
  test(`golden parity — ${fixture.name}`, () => {
    assert.equal(
      minifyCss(fixture.input),
      fixture.golden,
      `benign minification of ${fixture.name} drifted from the pre-change output`,
    );
  });
}

test("golden corpus is quoted-string-free (so goldens cannot mask literal corruption)", () => {
  for (const fixture of GOLDEN_STYLESHEETS) {
    assert.ok(!/["']/.test(fixture.input), `${fixture.name} must contain no quote characters`);
  }
  assert.ok(GOLDEN_STYLESHEETS.length >= 6, "spec requires at least 6 benign stylesheets");
});

test("output is never larger than input for the benign corpus", () => {
  for (const fixture of GOLDEN_STYLESHEETS) {
    const out = minifyCss(fixture.input);
    assert.ok(
      out.length <= fixture.input.length,
      `${fixture.name}: ${out.length} > ${fixture.input.length}`,
    );
  }
});

test("real comment removal still works and leaves no comment markers", () => {
  for (const fixture of GOLDEN_STYLESHEETS) {
    assert.ok(!minifyCss(fixture.input).includes("/*"), `${fixture.name}: /* survived`);
    assert.ok(!minifyCss(fixture.input).includes("*/"), `${fixture.name}: */ survived`);
  }
  const input = ".a {\n  /* one */\n  color: red; /* two */\n}";
  assert.equal(minifyCss(input), ".a{color:red;}");
});

// --- F2 corruption corpus (authored red against the verbatim chained replaces) --

test("double space inside a string literal survives", () => {
  const input = 'p {\n  content: "a  b";\n}';
  assert.equal(
    minifyCss(input),
    'p{content:"a  b";}',
    `"a  b" was rewritten to ${JSON.stringify(minifyCss(input))}`,
  );
});

test("comment-like text inside a string is content, and the rule is still minified", () => {
  const input = 'a::after {\n  content: "/* not a comment */";\n  color: red;\n}';
  assert.equal(
    minifyCss(input),
    'a::after{content:"/* not a comment */";color:red;}',
    `"/* not a comment */" was stripped as a comment: ${JSON.stringify(minifyCss(input))}`,
  );
});

test("quoted data URI payload is byte-exact", () => {
  const input = '.icon {\n  background: url("data:image/svg+xml;charset=UTF-8,<svg  />") center;\n}';
  assert.equal(
    minifyCss(input),
    '.icon{background:url("data:image/svg+xml;charset=UTF-8,<svg  />") center;}',
    `data URI payload was collapsed: ${JSON.stringify(minifyCss(input))}`,
  );
  assert.ok(minifyCss(input).includes("<svg  />"), "internal double space must survive");
});

test("single-quoted values and attribute selectors are byte-exact", () => {
  assert.equal(minifyCss("a[href^='https://example.com/ x'] { color : red }"), "a[href^='https://example.com/ x']{color:red}");
  assert.equal(minifyCss("h1 { font-family: 'Times  New  Roman', serif }"), "h1{font-family:'Times  New  Roman',serif}");
});

// --- quote awareness in both directions -------------------------------------

test("a quote inside a real comment does not open a string", () => {
  const input = "/* don't minify this */ a { color: red }";
  assert.equal(
    minifyCss(input),
    "a{color:red}",
    `unbalanced quote in a comment shielded live code: ${JSON.stringify(minifyCss(input))}`,
  );
});

test("a comment closing marker inside a string does not end a comment", () => {
  const input = 'a { /* real */ content: "still /* not */ a comment"; color: red }';
  assert.equal(
    minifyCss(input),
    'a{content:"still /* not */ a comment";color:red}',
    JSON.stringify(minifyCss(input)),
  );
});

test("unterminated comment consumes to end of input without throwing", () => {
  const input = "a { color: red } /* dangling";
  assert.equal(
    minifyCss(input),
    "a{color:red}",
    `dangling comment text survived: ${JSON.stringify(minifyCss(input))}`,
  );
  assert.equal(minifyCss("a{color:red}/* open"), "a{color:red}");
});

test("unterminated string is preserved byte-exact and never throws", () => {
  const input = 'a { content: "oops }';
  assert.equal(
    minifyCss(input),
    'a{content:"oops }',
    `"oops } lost bytes: ${JSON.stringify(minifyCss(input))}`,
  );
});

test("newline inside a string survives while surrounding code collapses", () => {
  const input = 'p {\n  content: "line1\nline2";\n}';
  assert.equal(
    minifyCss(input),
    'p{content:"line1\nline2";}',
    `literal line break was removed: ${JSON.stringify(minifyCss(input))}`,
  );
  assert.equal(minifyCss(input).split("\n").length, 2, "only the literal newline may remain");
});

test("tab inside a string survives", () => {
  assert.equal(minifyCss('p { content: "a\tb" }'), 'p{content:"a\tb"}');
});

test("unquoted url() keeps the existing collapsing behavior", () => {
  assert.equal(
    minifyCss("a {\n  background: url(  bg.png  ) no-repeat;\n}"),
    "a{background:url( bg.png ) no-repeat;}",
  );
  assert.equal(
    minifyCss("a {\n  background: url(bg.png)   center;\n}"),
    "a{background:url(bg.png) center;}",
  );
});

test("CSS never inherits the SQL quote-doubling rule", () => {
  // In CSS, `content: ''` followed by another `''` is legal code; a doubling-aware
  // scanner would let the first literal swallow the live rule between them.
  const input = "p { content: '' } q::after { content: '' }";
  assert.equal(minifyCss(input), "p{content:''}q::after{content:''}", JSON.stringify(minifyCss(input)));
});

test("minifyCss is deterministic and idempotent over the whole corpus", () => {
  const corpus = [
    ...GOLDEN_STYLESHEETS.map((g) => g.input),
    'p { content: "a  b"; }',
    'a::after { content: "/* not a comment */"; color: red }',
    'a { background: url("data:image/svg+xml;charset=UTF-8,<svg  />") center }',
    "/* don't minify this */ a { color: red }",
    "a { color: red } /* dangling",
    'a { content: "oops }',
    "",
    "   \n\t  ",
  ];
  for (const input of corpus) {
    const once = minifyCss(input);
    assert.equal(minifyCss(input), once, `non-deterministic for ${JSON.stringify(input)}`);
    assert.equal(minifyCss(once), once, `not idempotent for ${JSON.stringify(input)}`);
  }
});

test("degenerate input never throws", () => {
  const inputs = ["", "   ", "\n\n", '"', "'", '"' + 'x', "/*", "*/", "{", "}", "a{b:'c''d'}", "\\", 'a{content:"\\}'];
  for (const input of inputs) {
    assert.equal(typeof minifyCss(input), "string", `minifyCss(${JSON.stringify(input)}) must return a string`);
  }
});

test("the module is pure: only the shared tokenizer and builtins, no prose", () => {
  const source = readFileSync(fileURLToPath(new URL("./logic.ts", import.meta.url)), "utf8");
  const imports = source.match(/^\s*import[\s\S]*?;$/gm) ?? [];
  for (const statement of imports) {
    assert.ok(
      /from\s+["']\.\.\/shared\/quoted-segments\.ts["']/.test(statement),
      `unexpected import in logic.ts: ${statement}`,
    );
  }
  for (const forbidden of ["react", "next/", "next-intl", "useTranslations", "document", "window", "require(", "Blob"]) {
    assert.ok(!source.includes(forbidden), `logic.ts must not reference ${forbidden}`);
  }
  assert.ok(!/^let\s|^var\s/m.test(source), "logic.ts must hold no module-level mutable state");
});

test("the component is rewire-only and reports the size of the minifier output", () => {
  const source = readFileSync(fileURLToPath(new URL("./CssMinifierTool.tsx", import.meta.url)), "utf8");
  assert.ok(/import\s*{\s*minifyCss\s*}\s*from\s*"\.\/logic(\.ts)?"/.test(source), "component must call logic.ts");
  assert.ok(!source.includes("[\\s\\S]"), "the chained comment-strip regex must leave the component");
  assert.ok(!source.includes("Remove extra spaces"), "the chained replace chain must leave the component");
  assert.ok(
    /sizeAfter\s*=\s*new Blob\(\[minified\]\)\.size/.test(source),
    "reported output size must be derived from the minified string",
  );
});

test("spaces around + inside calc() are kept, so the value stays valid", () => {
  assert.equal(
    minifyCss(".a {\n  width: calc(100% + 10px);\n  height: calc( 50vh - 2rem );\n}"),
    ".a{width:calc(100% + 10px);height:calc( 50vh - 2rem );}",
  );
  assert.equal(minifyCss("a + b { margin: 0 }"), "a+b{margin:0}");
});

test("a space before a selector pseudo-class is kept, declarations still tighten", () => {
  assert.equal(minifyCss(".card :hover {\n  color : red ;\n}"), ".card :hover{color:red;}");
  assert.equal(minifyCss(".card:hover > .icon { opacity : 0.8 }"), ".card:hover>.icon{opacity:0.8}");
  assert.equal(minifyCss(".a { .b :focus { color: red } }"), ".a{.b :focus{color:red}}");
});

test("a newline between selectors stays a descendant combinator", () => {
  assert.equal(minifyCss(".a\n.b {\n  color: red;\n}"), ".a .b{color:red;}");
});
