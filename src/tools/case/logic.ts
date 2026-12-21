function splitWords(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[\s_\-./]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

export const cases = {
  camelCase: (s: string) =>
    splitWords(s)
      .map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1)))
      .join(""),
  PascalCase: (s: string) =>
    splitWords(s).map((w) => w[0]?.toUpperCase() + w.slice(1)).join(""),
  snake_case: (s: string) => splitWords(s).join("_"),
  "kebab-case": (s: string) => splitWords(s).join("-"),
  CONSTANT_CASE: (s: string) => splitWords(s).join("_").toUpperCase(),
  "Title Case": (s: string) =>
    splitWords(s).map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" "),
  "Sentence case": (s: string) => {
    const words = splitWords(s);
    if (words.length === 0) return "";
    return words
      .map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
      .join(" ");
  },
  UPPERCASE: (s: string) => s.toUpperCase(),
  lowercase: (s: string) => s.toLowerCase(),
};
