import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "base64-encode-decode",
  id: "base64",
  category: "encoders",
  hasExample: true,
  icon: "B64",
  name: {
    es: "Base64 Encoder / Decoder",
    en: "Base64 Encoder / Decoder",
  },
  shortName: {
    es: "Base64",
    en: "Base64",
  },
  description: {
    es: "Codifica y decodifica texto en Base64 al instante, 100% en tu navegador.",
    en: "Encode and decode Base64 text instantly, 100% in your browser.",
  },
  keywords: {
    es: ["base64", "codificar", "decodificar", "encoder", "decoder"],
    en: ["base64", "encode", "decode", "encoder", "decoder"],
  },
  longDescription: {
    es: "Base64 convierte texto o bytes a una cadena segura para transporte en JSON, URLs y cabeceras HTTP. Este encoder/decoder te permite transformar datos en ambos sentidos al instante, revisar el resultado antes de copiar y trabajar de forma privada porque todo se procesa en tu navegador.",
    en: "Base64 turns text or bytes into a transport-safe string for JSON payloads, URLs, and HTTP headers. This encoder/decoder lets you convert data in both directions instantly, inspect the output before copying, and keep everything private because processing stays in your browser.",
  },
  load: () => import("./Base64Tool"),
};
