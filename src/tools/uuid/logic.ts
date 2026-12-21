function getCrypto(): Crypto | null {
  if (typeof globalThis === "undefined") return null;
  return globalThis.crypto ?? null;
}

function fillRandom(bytes: Uint8Array) {
  const c = getCrypto();
  if (c?.getRandomValues) {
    c.getRandomValues(bytes);
    return;
  }
  // Fallback to keep the tool functional in very old/insecure contexts.
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
}

export function uuidV4(): string {
  const c = getCrypto();
  if (c?.randomUUID) {
    return c.randomUUID();
  }
  const bytes = new Uint8Array(16);
  fillRandom(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function uuidV7(): string {
  const ts = BigInt(Date.now());
  const rand = new Uint8Array(10);
  fillRandom(rand);
  const bytes = new Uint8Array(16);
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = (rand[0] & 0x0f) | 0x70;
  bytes[7] = rand[1];
  bytes[8] = (rand[2] & 0x3f) | 0x80;
  for (let i = 9; i < 16; i++) bytes[i] = rand[i - 6];
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuids(version: "v4" | "v7", count: number): string[] {
  const safeCount = Number.isFinite(count)
    ? Math.min(500, Math.max(1, Math.floor(count)))
    : 1;
  const gen = version === "v7" ? uuidV7 : uuidV4;
  return Array.from({ length: safeCount }, () => gen());
}
