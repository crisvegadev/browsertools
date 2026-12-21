import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "hmac-generator",
  id: "hmac",
  category: "encoders",
  hasExample: true,
  icon: "MAC",
  name: { es: "Generador HMAC", en: "HMAC Generator" },
  shortName: { es: "HMAC", en: "HMAC" },
  description: {
    es: "Firma mensajes con HMAC usando SHA-256, SHA-384 o SHA-512 y una clave secreta.",
    en: "Sign messages with HMAC using SHA-256, SHA-384 or SHA-512 and a secret key.",
  },
  keywords: {
    es: ["hmac", "firma", "sign", "mac", "sha256", "sha512", "clave", "secret"],
    en: ["hmac", "sign", "signature", "mac", "sha256", "sha512", "key", "secret"],
  },
  longDescription: {
    es: "HMAC (Hash-based Message Authentication Code) combina un mensaje con una clave secreta compartida para producir una firma que demuestra tanto la integridad como la autenticidad del mensaje. Se usa mucho en webhooks (Stripe, GitHub), tokens JWT con algoritmo HS256 y autenticación de APIs. Elige SHA-256 por defecto; usa SHA-384 o SHA-512 si el estándar lo requiere.",
    en: "HMAC (Hash-based Message Authentication Code) combines a message with a shared secret key to produce a signature proving both the integrity and authenticity of the message. It's widely used in webhooks (Stripe, GitHub), JWT tokens with the HS256 algorithm and API authentication. Pick SHA-256 by default; use SHA-384 or SHA-512 when the spec requires it.",
  },
  load: () => import("./HmacTool"),
};
