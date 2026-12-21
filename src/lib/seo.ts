export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://browsertools.dev";

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export const DEFAULT_OG_IMAGE_PATH = "/home.png";
export const DEFAULT_OG_IMAGE_WIDTH = 1576;
export const DEFAULT_OG_IMAGE_HEIGHT = 995;

/**
 * Build hreflang alternates for a given path.
 * With `localePrefix: "as-needed"`, the default locale (en) lives at the bare path
 * and non-default locales (es) are prefixed with /<locale>.
 */
export function buildLanguageAlternates(path: string) {
  const normalized = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const enPath = normalized === "" ? "/" : normalized;
  const esPath = `/es${normalized}` || "/es";

  return {
    en: absoluteUrl(enPath),
    es: absoluteUrl(esPath),
    "x-default": absoluteUrl(enPath),
  } as const;
}
