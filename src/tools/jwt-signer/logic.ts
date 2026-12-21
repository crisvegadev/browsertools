export type JwtAlgo = "HS256" | "HS384" | "HS512";

const HASH_BY_ALGO: Record<JwtAlgo, "SHA-256" | "SHA-384" | "SHA-512"> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

function bufToB64Url(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < b.length; i += CHUNK) {
    parts.push(String.fromCharCode(...b.subarray(i, i + CHUNK)));
  }
  return btoa(parts.join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function strToB64Url(s: string): string {
  return bufToB64Url(new TextEncoder().encode(s).buffer as ArrayBuffer);
}

function b64UrlToBuf(s: string): ArrayBuffer {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

function timingSafeEqual(a: ArrayBuffer, b: ArrayBuffer): boolean {
  if (a.byteLength !== b.byteLength) return false;
  const av = new Uint8Array(a);
  const bv = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < av.length; i++) diff |= av[i] ^ bv[i];
  return diff === 0;
}

async function importKey(secret: string, algo: JwtAlgo): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: HASH_BY_ALGO[algo] },
    false,
    ["sign", "verify"],
  );
}

export async function signJwt(
  headerExtra: Record<string, unknown>,
  payload: Record<string, unknown>,
  secret: string,
  algo: JwtAlgo,
): Promise<string> {
  const header = { alg: algo, typ: "JWT", ...headerExtra };
  const h = strToB64Url(JSON.stringify(header));
  const p = strToB64Url(JSON.stringify(payload));
  const data = `${h}.${p}`;
  const key = await importKey(secret, algo);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return `${data}.${bufToB64Url(sig)}`;
}

export interface VerifyResult {
  valid: boolean;
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  reason?: string;
}

export async function verifyJwt(token: string, secret: string): Promise<VerifyResult> {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return { valid: false, header: {}, payload: {}, reason: "Invalid JWT: expected 3 segments" };
  }
  let header: Record<string, unknown> = {};
  let payload: Record<string, unknown> = {};
  try {
    header = JSON.parse(new TextDecoder().decode(b64UrlToBuf(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64UrlToBuf(parts[1])));
  } catch {
    return { valid: false, header, payload, reason: "Invalid base64url or JSON segments" };
  }
  const alg = (header as { alg?: unknown }).alg;
  if (alg !== "HS256" && alg !== "HS384" && alg !== "HS512") {
    return { valid: false, header, payload, reason: `Unsupported alg: ${String(alg)}` };
  }
  const key = await importKey(secret, alg);
  const expected = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  const got = b64UrlToBuf(parts[2]);
  return timingSafeEqual(expected, got)
    ? { valid: true, header, payload }
    : { valid: false, header, payload, reason: "Signature mismatch" };
}

export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}
