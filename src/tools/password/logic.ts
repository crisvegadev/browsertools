import { WORDS, WORDS_COUNT } from "./wordlist.ts";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
// Reduced, safer symbol set (widely accepted by most platforms)
const SYMBOLS = "!@#$%^&*_-+=";
// Extra symbols that some platforms reject — only included when safeOnly is off
const SYMBOLS_EXTRA = "()[]{}<>:;,.?/~`|\\\"'";

export interface PwOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  safeOnly: boolean;
}

export type PassphraseSeparator = "-" | "_" | "." | " " | "";
export type DigitPosition = "start" | "end" | "middle" | "random";

export interface PassphraseOptions {
  words: number;
  separator: PassphraseSeparator;
  capitalize: boolean;
  capitalizeAll?: boolean; // Capitalize each word, not just first
  appendDigits: boolean;
  digitPosition?: DigitPosition; // Where to add digits: start|end|middle|random
  digitCount?: number; // Number of digits to append (1-6, default 4)
}

const AMBIGUOUS = /[Il1O0|`'"]/g;
// Characters frequently rejected by forms/platforms: whitespace, quotes,
// brackets, backslash, pipe, backticks, angle brackets, etc.
const UNSAFE = /[\s"'`\\|<>{}\[\]()]/g;

function randUint32(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}

// Unbiased uniform index in [0, max) using rejection sampling
function randIndex(max: number): number {
  const limit = Math.floor(0xffffffff / max) * max;
  let x: number;
  do {
    x = randUint32();
  } while (x >= limit);
  return x % max;
}

export function generatePassword(opts: PwOptions): string {
  let pool = "";
  if (opts.upper) pool += UPPER;
  if (opts.lower) pool += LOWER;
  if (opts.digits) pool += DIGITS;
  if (opts.symbols) {
    pool += SYMBOLS;
    if (!opts.safeOnly) pool += SYMBOLS_EXTRA;
  }
  if (opts.excludeAmbiguous) pool = pool.replace(AMBIGUOUS, "");
  if (opts.safeOnly) pool = pool.replace(UNSAFE, "");
  if (!pool) return "";
  let out = "";
  for (let i = 0; i < opts.length; i++) {
    out += pool[randIndex(pool.length)];
  }
  return out;
}

export function generatePassphrase(opts: PassphraseOptions): string {
  const wordParts: string[] = [];
  const position = opts.digitPosition || "end";
  const digitCount = Math.max(1, Math.min(6, opts.digitCount || 4));
  
  // Generate random digits early (for start/middle/random positioning)
  let digitsStr = "";
  if (opts.appendDigits) {
    const maxNum = Math.pow(10, digitCount);
    digitsStr = randIndex(maxNum).toString().padStart(digitCount, "0");
  }

  for (let i = 0; i < opts.words; i++) {
    let w = WORDS[randIndex(WORDS_COUNT)];
    
    // Capitalize: all words or just first
    if (opts.capitalizeAll) {
      w = w[0].toUpperCase() + w.slice(1);
    } else if (opts.capitalize && i === 0) {
      w = w[0].toUpperCase() + w.slice(1);
    }
    
    wordParts.push(w);
  }

  // Join words and position digits
  let result = "";
  
  if (!opts.appendDigits) {
    result = wordParts.join(opts.separator);
  } else if (position === "start") {
    result = digitsStr + opts.separator + wordParts.join(opts.separator);
  } else if (position === "end") {
    result = wordParts.join(opts.separator) + opts.separator + digitsStr;
  } else if (position === "middle" && opts.words > 1) {
    const mid = Math.floor(opts.words / 2);
    const beforeMid = wordParts.slice(0, mid).join(opts.separator);
    const afterMid = wordParts.slice(mid).join(opts.separator);
    result = [beforeMid, digitsStr, afterMid].filter(Boolean).join(opts.separator);
  } else if (position === "random") {
    // Insert at random word boundary
    const insertIdx = randIndex(opts.words + 1);
    const before = wordParts.slice(0, insertIdx).join(opts.separator);
    const after = wordParts.slice(insertIdx).join(opts.separator);
    result = [before, digitsStr, after].filter(Boolean).join(opts.separator);
  } else {
    // Fallback to end
    result = wordParts.join(opts.separator) + opts.separator + digitsStr;
  }
  
  return result;
}

// Entropy bits for a passphrase of N words from this wordlist
export function passphraseEntropyBits(opts: PassphraseOptions): number {
  const perWord = Math.log2(WORDS_COUNT);
  const base = opts.words * perWord;
  const digitCount = Math.max(1, Math.min(6, opts.digitCount || 4));
  const digits = opts.appendDigits ? Math.log2(Math.pow(10, digitCount)) : 0;
  return base + digits;
}

export function passwordEntropyBits(pw: string): number {
  if (!pw) return 0;
  const sets = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/];
  const poolSize = [26, 26, 10, 32].reduce(
    (acc, n, i) => acc + (sets[i].test(pw) ? n : 0),
    0,
  );
  return poolSize > 0 ? pw.length * Math.log2(poolSize) : 0;
}

export function estimateStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!pw) return { score: 0, label: "—" };
  const entropy = passwordEntropyBits(pw);
  if (entropy < 40) return { score: 1, label: "weak" };
  if (entropy < 60) return { score: 2, label: "fair" };
  if (entropy < 90) return { score: 3, label: "strong" };
  return { score: 4, label: "excellent" };
}

export function strengthFromEntropy(bits: number): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (bits <= 0) return { score: 0, label: "—" };
  if (bits < 40) return { score: 1, label: "weak" };
  if (bits < 60) return { score: 2, label: "fair" };
  if (bits < 90) return { score: 3, label: "strong" };
  return { score: 4, label: "excellent" };
}
