import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, highlightJsonToHtml } from "./jsonHighlight.ts";

const linkified = (html: string) => {
  const anchor = html.match(/<a href="([^"]*)"[^>]*>([^<]*)<\/a>/);
  assert.ok(anchor, "expected a linkified URL anchor");
  return { href: anchor[1], text: anchor[2] };
};

test("linkified URL keeps a single-escaped ampersand in href and text", () => {
  const html = highlightJsonToHtml('{"url":"https://example.com/a?x=1&y=2"}', undefined, {
    linkifyUrls: true,
  });
  const { href, text } = linkified(html);
  assert.equal(href, "https://example.com/a?x=1&amp;y=2");
  assert.equal(text, "https://example.com/a?x=1&amp;y=2");
});

test("a JSON string that literally contains an entity is not decoded twice", () => {
  const html = highlightJsonToHtml('{"url":"https://example.com/?q=a&amp;b"}', undefined, {
    linkifyUrls: true,
  });
  const { href } = linkified(html);
  assert.equal(href, "https://example.com/?q=a&amp;amp;b");
});

test("linkified URL keeps a single-escaped angle bracket", () => {
  const html = highlightJsonToHtml('{"url":"https://example.com/</script>"}', undefined, {
    linkifyUrls: true,
  });
  const { href } = linkified(html);
  assert.equal(href, "https://example.com/%3C/script%3E");
});

test("non-linkified strings and keys still get escaped once", () => {
  const html = highlightJsonToHtml('{"a&b":"x & <y>"}');
  assert.match(html, /"a&amp;b"/);
  assert.match(html, /"x &amp; &lt;y&gt;"/);
});

test("non-http schemes are not linkified", () => {
  const html = highlightJsonToHtml('{"u":"javascript:alert(1)"}', undefined, { linkifyUrls: true });
  assert.equal(html.match(/<a href=/), null);
  assert.match(html, /"javascript:alert\(1\)"/);
});
