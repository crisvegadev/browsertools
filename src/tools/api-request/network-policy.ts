/** Must match the slug in meta.ts and API_TOOL_SLUG in next.config.ts. */
export const API_TOOL_SLUG = "api-request-builder";

/**
 * Every page except API Request Builder is served with `connect-src 'self'` plus analytics,
 * and a document keeps the CSP it was loaded with. After a client-side navigation from another
 * page, requests to other hosts would be blocked, so the tool reloads once to get its own policy.
 */
export function needsDocumentReload(initialUrl: string, toolSlug: string): boolean {
  let pathname: string;
  try {
    pathname = new URL(initialUrl).pathname;
  } catch {
    return false;
  }
  const segments = pathname.split("/").filter(Boolean);
  const slugIndex = segments[0] === "es" ? 1 : 0;
  return segments[slugIndex] !== toolSlug;
}
