const JSON_TOKEN_RE =
  /("(?:\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"\s*:)|("(?:\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*")|(\btrue\b|\bfalse\b|\bnull\b)|(-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?)/g;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlAttr(value: string): string {
  return escapeHtml(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Exact inverse of escapeHtml over its three entities. &lt; and &gt; must be
// decoded before &amp; so a literal "&amp;lt;" in the source becomes "&lt;",
// never "<".
function unescapeHtml(value: string): string {
  return value.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function parseStringLiteral(token: string): string | null {
  try {
    const parsed = JSON.parse(token) as unknown;
    return typeof parsed === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function toSafeHttpUrl(value: string): string | null {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function highlightJsonToHtml(
  jsonText: string,
  maxLength = 250_000,
  options?: { linkifyUrls?: boolean },
): string {
  if (!jsonText) return "";
  if (jsonText.length > maxLength) return escapeHtml(jsonText);

  return escapeHtml(jsonText).replace(
    JSON_TOKEN_RE,
    (match, keyToken, stringToken, boolOrNullToken, numberToken) => {
      if (keyToken) {
        const keyWithoutColon = keyToken.slice(0, -1);
        return `<span class="font-semibold text-emerald-600 dark:text-emerald-400">${keyWithoutColon}</span><span class="text-muted-foreground">:</span>`;
      }
      if (stringToken) {
        if (options?.linkifyUrls) {
          const parsedString = parseStringLiteral(unescapeHtml(stringToken));
          const safeUrl = parsedString ? toSafeHttpUrl(parsedString) : null;
          if (safeUrl) {
            const href = escapeHtmlAttr(safeUrl);
            const text = escapeHtml(parsedString ?? safeUrl);
            return `<span class="text-blue-700 dark:text-blue-300">"</span><a href="${href}" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline decoration-blue-700/60 underline-offset-2 hover:text-blue-500 dark:text-blue-300 dark:decoration-blue-300/70 dark:hover:text-blue-200">${text}</a><span class="text-blue-700 dark:text-blue-300">"</span>`;
          }
        }
        return `<span class="text-blue-700 dark:text-blue-300">${stringToken}</span>`;
      }
      if (boolOrNullToken) return `<span class="text-danger">${boolOrNullToken}</span>`;
      if (numberToken) return `<span class="text-warning">${numberToken}</span>`;
      return match;
    },
  );
}
