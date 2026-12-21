// Pure markdown -> HTML transforms for the markdown-html tool.
// Extracted verbatim from MarkdownHtmlTool.tsx so the node:test runner (which
// cannot import .tsx) can exercise them. String-in / string-out only: this
// module must not import React, DOM, or Next.js.

export const DEFAULT_MARKDOWN = `# Markdown Editor

Write **Markdown** here and preview it instantly.

## Features
- Live preview
- HTML output
- Mobile friendly tabs

\`\`\`ts
const greeting = "hello world";
console.log(greeting);
\`\`\`
`;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Reverse of escapeHtml for a whole entity set. `&amp;` is replaced LAST so that
// `&amp;#39;` cannot collapse into a live `'` character.
function unescapeEntities(input: string): string {
  return input
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Authoritative gate for every emitted href.
 *
 * The candidate arrives document-escaped, so it is unescaped first, parsed with
 * WHATWG `new URL()` (which strips the tab/newline scheme tricks), restricted to
 * http/https, and then escaped exactly once on the normalized form that is
 * actually shipped. Returns null when the target must not become a link.
 */
export function resolveSafeHref(escapedCandidate: string): string | null {
  const raw = unescapeEntities(escapedCandidate);
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  return escapeHtml(parsed.href);
}

// Scheme prefilter is kept deliberately: it preserves today's benign behavior
// exactly (relative, mailto: and uppercase targets stay plain text).
// resolveSafeHref remains the gate for every anchor that is actually emitted.
const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

export function applyInline(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(LINK_RE, (_match, label: string, escapedUrl: string) => {
      const href = resolveSafeHref(escapedUrl);
      // `label` is already document-escaped, so it is inserted as-is: one
      // escaping pass for text, one for the validated attribute value.
      if (href === null) return label;
      return `<a href="${href}" rel="noopener noreferrer" target="_blank">${label}</a>`;
    });
}

export function markdownToHtml(markdown: string): string {
  const escaped = escapeHtml(markdown.replace(/\r\n/g, "\n"));
  const codeBlocks: string[] = [];

  // Protect code fences before other transforms.
  const withoutCodeFences = escaped.replace(/```([\s\S]*?)```/g, (_match, code) => {
    const token = `@@CODE_BLOCK_${codeBlocks.length}@@`;
    codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
    return token;
  });

  const lines = withoutCodeFences.split("\n");
  const out: string[] = [];
  let inUl = false;
  let inOl = false;
  let inBlockquote = false;

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      closeLists();
      if (inBlockquote) {
        out.push("</blockquote>");
        inBlockquote = false;
      }
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      closeLists();
      out.push("<hr />");
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      closeLists();
      const level = heading[1].length;
      out.push(`<h${level}>${applyInline(heading[2])}</h${level}>`);
      continue;
    }

    const ul = trimmed.match(/^[-*]\s+(.*)$/);
    if (ul) {
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${applyInline(ul[1])}</li>`);
      continue;
    }

    const ol = trimmed.match(/^\d+\.\s+(.*)$/);
    if (ol) {
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        out.push("<ol>");
        inOl = true;
      }
      out.push(`<li>${applyInline(ol[1])}</li>`);
      continue;
    }

    const quote = trimmed.match(/^>\s?(.*)$/);
    if (quote) {
      closeLists();
      if (!inBlockquote) {
        out.push("<blockquote>");
        inBlockquote = true;
      }
      out.push(`<p>${applyInline(quote[1])}</p>`);
      continue;
    }

    closeLists();
    if (inBlockquote) {
      out.push("</blockquote>");
      inBlockquote = false;
    }
    out.push(`<p>${applyInline(trimmed)}</p>`);
  }

  closeLists();
  if (inBlockquote) out.push("</blockquote>");

  let html = out.join("\n");
  codeBlocks.forEach((block, index) => {
    html = html.replace(`@@CODE_BLOCK_${index}@@`, block);
  });
  return html;
}
