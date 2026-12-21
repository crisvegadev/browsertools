export type HashAlgo = "SHA-256" | "SHA-384" | "SHA-512";

const ALGOS: HashAlgo[] = ["SHA-256", "SHA-384", "SHA-512"];

function toHex(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

export async function sha(text: string, algo: HashAlgo): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const h = await crypto.subtle.digest(algo, buf);
  return toHex(h);
}

export async function allHashes(text: string): Promise<Record<HashAlgo, string>> {
  const results = await Promise.all(ALGOS.map((a) => sha(text, a)));
  return Object.fromEntries(ALGOS.map((a, i) => [a, results[i]])) as Record<HashAlgo, string>;
}

export async function allHashesBytes(bytes: ArrayBuffer): Promise<Record<HashAlgo, string>> {
  const results = await Promise.all(
    ALGOS.map(async (a) => {
      const h = await crypto.subtle.digest(a, bytes);
      return toHex(h);
    }),
  );
  return Object.fromEntries(ALGOS.map((a, i) => [a, results[i]])) as Record<HashAlgo, string>;
}
