import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "base-encodings",
  id: "base-encodings",
  category: "encoders",
  icon: "B85",
  name: {
    es: "Base32 / Base58 / Base85 / Ascii85",
    en: "Base32 / Base58 / Base85 / Ascii85",
  },
  shortName: {
    es: "Base32/58/85",
    en: "Base32/58/85",
  },
  description: {
    es: "Codifica y decodifica Base32 (RFC 4648), Base58 (Bitcoin), Base85 (RFC 1924) y Ascii85 (Adobe).",
    en: "Encode and decode Base32 (RFC 4648), Base58 (Bitcoin), Base85 (RFC 1924) and Ascii85 (Adobe).",
  },
  keywords: {
    es: [
      "base32",
      "base58",
      "base85",
      "ascii85",
      "bitcoin",
      "rfc 4648",
      "rfc 1924",
      "codificador",
      "decodificador base85",
      "decodificar base85",
      "base 85",
      "base32 decoder",
      "base58 decoder",
    ],
    en: [
      "base32",
      "base58",
      "base85",
      "ascii85",
      "bitcoin",
      "rfc 4648",
      "rfc 1924",
      "encoder",
      "base85 decoder",
      "base85 decode",
      "base 85 decode",
      "ascii85 decoder",
      "base32 decoder",
      "base58 decoder",
    ],
  },
  longDescription: {
    es: "Convierte texto entre Base32 estándar y hex, Base58 estilo Bitcoin, Base85 RFC 1924 y Ascii85 de Adobe. Útil para identificadores, direcciones cripto y assets PostScript/PDF. Todo el procesamiento ocurre en el navegador.",
    en: "Convert text between standard and hex Base32, Bitcoin-style Base58, RFC 1924 Base85 and Adobe Ascii85. Useful for identifiers, crypto addresses and PostScript/PDF assets. Everything runs in your browser.",
  },
  seoTitle: {
    es: "Decodificador Base85, Base32 y Base58",
    en: "Base85 Decoder – Base32, Base58, Ascii85",
  },
  seoDescription: {
    es: "Decodificador Base85 online: decodifica y codifica Base85 (RFC 1924), Ascii85, Base32 y Base58. Gratis y en tu navegador: tus datos nunca se suben.",
    en: "Base85 decoder and encoder online: decode Base85 (RFC 1924), Ascii85, Base32 and Base58 text instantly. Free and private: everything runs in your browser.",
  },
  load: () => import("./BaseEncodingsTool"),
};
