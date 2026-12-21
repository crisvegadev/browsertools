function b64UrlDecode(s: string): string {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export interface JwtDecoded {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

export function decodeJwt(token: string): JwtDecoded {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new Error("Invalid JWT: expected 3 segments");
  const [h, p, s] = parts;
  const header = JSON.parse(b64UrlDecode(h));
  const payload = JSON.parse(b64UrlDecode(p));
  return { header, payload, signature: s };
}

export function formatTimestamp(n: number): string {
  const d = new Date(n * 1000);
  if (Number.isNaN(d.getTime())) return String(n);
  return d.toISOString().replace("T", " ").replace(/\.\d+Z$/, "Z");
}
