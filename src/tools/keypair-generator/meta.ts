import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "keypair-generator",
  id: "keypair-generator",
  category: "generators",
  icon: "KEY",
  name: {
    es: "Generador de par de llaves RSA / ECDSA / Ed25519",
    en: "RSA / ECDSA / Ed25519 keypair generator",
  },
  shortName: {
    es: "Keypair",
    en: "Keypair",
  },
  description: {
    es: "Genera pares de llaves RSA, ECDSA y Ed25519 y exporta en PEM (SPKI/PKCS8) y JWK.",
    en: "Generate RSA, ECDSA and Ed25519 keypairs and export to PEM (SPKI/PKCS8) and JWK.",
  },
  keywords: {
    es: [
      "rsa",
      "ecdsa",
      "ed25519",
      "keypair",
      "llaves",
      "pem",
      "pkcs8",
      "spki",
      "jwk",
      "web crypto",
    ],
    en: [
      "rsa",
      "ecdsa",
      "ed25519",
      "keypair",
      "keygen",
      "pem",
      "pkcs8",
      "spki",
      "jwk",
      "web crypto",
    ],
  },
  longDescription: {
    es: "Crea pares de llaves criptográficas en tu navegador usando Web Crypto: RSA (2048/3072/4096), ECDSA (P-256/P-384/P-521) y Ed25519. Exporta llave pública como SPKI y privada como PKCS8 en formato PEM, o ambas como JWK. Nada se envía al servidor.",
    en: "Create cryptographic keypairs in your browser using Web Crypto: RSA (2048/3072/4096), ECDSA (P-256/P-384/P-521) and Ed25519. Export public key as SPKI and private as PKCS8 in PEM format, or both as JWK. Nothing leaves the browser.",
  },
  load: () => import("./KeypairGeneratorTool"),
};
