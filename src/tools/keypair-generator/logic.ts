export type KeyAlgo =
  | "RSA-2048"
  | "RSA-3072"
  | "RSA-4096"
  | "ECDSA-P256"
  | "ECDSA-P384"
  | "ECDSA-P521"
  | "Ed25519";

export type KeyUsage = "signing" | "encryption";

export interface KeyPairPem {
  algo: KeyAlgo;
  publicPem: string;
  privatePem: string;
  publicJwk: JsonWebKey;
  privateJwk: JsonWebKey;
}

function bytesToBase64(bytes: ArrayBuffer): string {
  const bin = Array.from(new Uint8Array(bytes))
    .map((b) => String.fromCharCode(b))
    .join("");
  if (typeof btoa !== "undefined") return btoa(bin);
  // Node fallback
  return Buffer.from(bin, "binary").toString("base64");
}

function toPem(label: string, der: ArrayBuffer): string {
  const b64 = bytesToBase64(der);
  const lines = b64.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

function getParams(
  algo: KeyAlgo,
  usage: KeyUsage,
): {
  keyGen: RsaHashedKeyGenParams | EcKeyGenParams | { name: "Ed25519" };
  usages: KeyUsage2[];
} {
  type U = KeyUsage2;
  if (algo.startsWith("RSA")) {
    const modulusLength = Number.parseInt(algo.split("-")[1], 10);
    const name = usage === "signing" ? "RSASSA-PKCS1-v1_5" : "RSA-OAEP";
    const usages: U[] =
      usage === "signing" ? ["sign", "verify"] : ["encrypt", "decrypt", "wrapKey", "unwrapKey"];
    return {
      keyGen: {
        name,
        modulusLength,
        publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
        hash: "SHA-256",
      },
      usages,
    };
  }
  if (algo.startsWith("ECDSA")) {
    const namedCurve = algo.replace("ECDSA-", ""); // "P256" -> "P-256"
    const curve = namedCurve.replace(/^P(\d+)$/, "P-$1");
    return {
      keyGen: { name: "ECDSA", namedCurve: curve },
      usages: ["sign", "verify"],
    };
  }
  return { keyGen: { name: "Ed25519" }, usages: ["sign", "verify"] };
}

type KeyUsage2 =
  | "encrypt"
  | "decrypt"
  | "sign"
  | "verify"
  | "deriveKey"
  | "deriveBits"
  | "wrapKey"
  | "unwrapKey";

export async function generateKeyPair(
  algo: KeyAlgo,
  usage: KeyUsage = "signing",
): Promise<KeyPairPem> {
  const { keyGen, usages } = getParams(algo, usage);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("Web Crypto not available");

  const pair = (await subtle.generateKey(
    keyGen as AlgorithmIdentifier,
    true,
    usages,
  )) as CryptoKeyPair;

  const [spki, pkcs8, publicJwk, privateJwk] = await Promise.all([
    subtle.exportKey("spki", pair.publicKey),
    subtle.exportKey("pkcs8", pair.privateKey),
    subtle.exportKey("jwk", pair.publicKey),
    subtle.exportKey("jwk", pair.privateKey),
  ]);

  return {
    algo,
    publicPem: toPem("PUBLIC KEY", spki),
    privatePem: toPem("PRIVATE KEY", pkcs8),
    publicJwk,
    privateJwk,
  };
}

export const KEY_ALGOS: { value: KeyAlgo; label: string; supportsEncryption: boolean }[] = [
  { value: "RSA-2048", label: "RSA 2048", supportsEncryption: true },
  { value: "RSA-3072", label: "RSA 3072", supportsEncryption: true },
  { value: "RSA-4096", label: "RSA 4096", supportsEncryption: true },
  { value: "ECDSA-P256", label: "ECDSA P-256", supportsEncryption: false },
  { value: "ECDSA-P384", label: "ECDSA P-384", supportsEncryption: false },
  { value: "ECDSA-P521", label: "ECDSA P-521", supportsEncryption: false },
  { value: "Ed25519", label: "Ed25519", supportsEncryption: false },
];
