type SlugItem = { slug: string };

// Prioritized from common developer search intent (EN + ES).
const POPULARITY_ORDER = [
  "json-formatter",
  "json-to-types",
  "curl-to-code",
  "string-escape",
  "mock-data",
  "regex-explainer",
  "gitignore-generator",
  "compose-validator",
  "css-units",
  "base-encodings",
  "keypair-generator",
  "api-request-builder",
  "regex-tester",
  "base64-encode-decode",
  "jwt-decoder",
  "jwt-signer",
  "uuid-generator",
  "timestamp-converter",
  "text-diff",
  "url-encode-decode",
  "sql-formatter",
  "yaml-formatter",
  "xml-formatter",
  "json-yaml-converter",
  "log-formatter",
  "json-path",
  "url-parser",
  "hash-generator",
  "password-generator",
  "hmac-generator",
  "markdown-to-html",
  "html-formatter",
  "css-minifier",
  "csv-json",
  "env-parser",
  "cron-parser",
  "nanoid",
  "slugify",
  "text-lines",
  "text-stats",
  "mime-type",
  "user-agent",
  "cidr-subnet-calculator",
  "chmod-calculator",
  "number-base-converter",
  "unit-converter",
  "qr-code-generator",
  "lorem-ipsum-generator",
  "case-converter",
  "color-converter",
  "image-base64",
  "html-entities-encode-decode",
] as const;

const rankMap = new Map<string, number>(
  POPULARITY_ORDER.map((slug, index) => [slug, index]),
);

export function sortByPopularity<T extends SlugItem>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => {
    const aRank = rankMap.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
    const bRank = rankMap.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
    if (aRank !== bRank) return aRank - bRank;
    return a.slug.localeCompare(b.slug);
  });
}
