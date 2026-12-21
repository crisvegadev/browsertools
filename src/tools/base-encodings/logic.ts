export type BaseKind = "base32" | "base32hex" | "base58" | "base85" | "ascii85";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const B32HEX = "0123456789ABCDEFGHIJKLMNOPQRSTUV";
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B85_RFC1924 =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~";

function strToBytes(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}
function bytesToStr(b: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(b);
}

/* ---------------- Base32 (RFC 4648 + hex) ---------------- */
function b32encode(bytes: Uint8Array, alphabet: string): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      out += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
  while (out.length % 8 !== 0) out += "=";
  return out;
}
function b32decode(str: string, alphabet: string): Uint8Array {
  const clean = str.replace(/=+$/, "").toUpperCase();
  const out: number[] = [];
  let bits = 0;
  let value = 0;
  const charMap = new Map<string, number>();
  for (let _i = 0; _i < alphabet.length; _i++) {
    charMap.set(alphabet[_i], _i);
  }
  for (let i = 0; i < clean.length; i++) {
    const idx = charMap.get(clean[i]);
    if (idx === undefined) throw new Error(`Invalid Base32 char: ${clean[i]}`);
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Uint8Array.from(out);
}

/* ---------------- Base58 (Bitcoin) ---------------- */
function b58encode(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
  const digits: number[] = [0];
  for (let i = zeros; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }
  let out = "";
  for (let i = 0; i < zeros; i++) out += B58[0];
  for (let i = digits.length - 1; i >= 0; i--) out += B58[digits[i]];
  return out;
}
function b58decode(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array();
  let zeros = 0;
  while (zeros < str.length && str[zeros] === B58[0]) zeros++;
  const bytes: number[] = [0];
  const b58Map = new Map<string, number>();
  for (let _i = 0; _i < B58.length; _i++) {
    b58Map.set(B58[_i], _i);
  }
  for (let i = zeros; i < str.length; i++) {
    const idx = b58Map.get(str[i]);
    if (idx === undefined) throw new Error(`Invalid Base58 char: ${str[i]}`);
    let carry = idx;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>>= 8;
    }
  }
  const out = new Uint8Array(zeros + bytes.length);
  for (let i = 0; i < bytes.length; i++) out[zeros + i] = bytes[bytes.length - 1 - i];
  return out;
}

/* ---------------- Base85 RFC 1924 ---------------- */
function b85rfc1924encode(bytes: Uint8Array): string {
  const pad = (4 - (bytes.length % 4)) % 4;
  const padded = new Uint8Array(bytes.length + pad);
  padded.set(bytes);
  let out = "";
  for (let i = 0; i < padded.length; i += 4) {
    const n =
      (padded[i] * 0x1000000 +
        padded[i + 1] * 0x10000 +
        padded[i + 2] * 0x100 +
        padded[i + 3]) >>>
      0;
    const chunk: string[] = [];
    let v = n;
    for (let k = 0; k < 5; k++) {
      chunk.push(B85_RFC1924[v % 85]);
      v = Math.floor(v / 85);
    }
    out += chunk.reverse().join("");
  }
  return pad === 0 ? out : out.slice(0, out.length - pad);
}
function b85rfc1924decode(str: string): Uint8Array {
  const clean = str.replace(/\s+/g, "");
  const pad = (5 - (clean.length % 5)) % 5;
  const padded = clean + B85_RFC1924[84].repeat(pad);
  const out: number[] = [];
  const b85Map = new Map<string, number>();
  for (let _i = 0; _i < B85_RFC1924.length; _i++) {
    b85Map.set(B85_RFC1924[_i], _i);
  }
  for (let i = 0; i < padded.length; i += 5) {
    let n = 0;
    for (let k = 0; k < 5; k++) {
      const idx = b85Map.get(padded[i + k]);
      if (idx === undefined) throw new Error(`Invalid Base85 char: ${padded[i + k]}`);
      n = n * 85 + idx;
    }
    out.push((n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff);
  }
  return Uint8Array.from(out.slice(0, out.length - pad));
}

/* ---------------- Ascii85 (Adobe) ---------------- */
function ascii85encode(bytes: Uint8Array): string {
  const pad = (4 - (bytes.length % 4)) % 4;
  const padded = new Uint8Array(bytes.length + pad);
  padded.set(bytes);
  let out = "";
  for (let i = 0; i < padded.length; i += 4) {
    const n =
      (padded[i] * 0x1000000 +
        padded[i + 1] * 0x10000 +
        padded[i + 2] * 0x100 +
        padded[i + 3]) >>>
      0;
    if (n === 0 && i + 4 <= bytes.length) {
      out += "z";
      continue;
    }
    const chunk: string[] = [];
    let v = n;
    for (let k = 0; k < 5; k++) {
      chunk.push(String.fromCharCode(33 + (v % 85)));
      v = Math.floor(v / 85);
    }
    out += chunk.reverse().join("");
  }
  return pad === 0 ? `<~${out}~>` : `<~${out.slice(0, out.length - pad)}~>`;
}
function ascii85decode(str: string): Uint8Array {
  let s = str.trim();
  if (s.startsWith("<~")) s = s.slice(2);
  if (s.endsWith("~>")) s = s.slice(0, -2);
  s = s.replace(/\s+/g, "");
  const expanded = s.replace(/z/g, "!!!!!");
  const pad = (5 - (expanded.length % 5)) % 5;
  const padded = expanded + "u".repeat(pad);
  const out: number[] = [];
  for (let i = 0; i < padded.length; i += 5) {
    let n = 0;
    for (let k = 0; k < 5; k++) {
      const c = padded.charCodeAt(i + k) - 33;
      if (c < 0 || c > 84) throw new Error(`Invalid Ascii85 char: ${padded[i + k]}`);
      n = n * 85 + c;
    }
    out.push((n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff);
  }
  return Uint8Array.from(out.slice(0, out.length - pad));
}

export function encode(kind: BaseKind, input: string): string {
  const b = strToBytes(input);
  switch (kind) {
    case "base32":
      return b32encode(b, B32);
    case "base32hex":
      return b32encode(b, B32HEX);
    case "base58":
      return b58encode(b);
    case "base85":
      return b85rfc1924encode(b);
    case "ascii85":
      return ascii85encode(b);
  }
}

export function decode(kind: BaseKind, input: string): string {
  let bytes: Uint8Array;
  switch (kind) {
    case "base32":
      bytes = b32decode(input, B32);
      break;
    case "base32hex":
      bytes = b32decode(input, B32HEX);
      break;
    case "base58":
      bytes = b58decode(input);
      break;
    case "base85":
      bytes = b85rfc1924decode(input);
      break;
    case "ascii85":
      bytes = ascii85decode(input);
      break;
  }
  return bytesToStr(bytes);
}

export const BASE_KINDS: { value: BaseKind; label: string }[] = [
  { value: "base32", label: "Base32" },
  { value: "base32hex", label: "Base32hex" },
  { value: "base58", label: "Base58 (Bitcoin)" },
  { value: "base85", label: "Base85 (RFC 1924)" },
  { value: "ascii85", label: "Ascii85 (Adobe)" },
];
