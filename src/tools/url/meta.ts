import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "url-encode-decode",
  id: "url",
  category: "encoders",
  hasExample: true,
  icon: "URL",
  name: { es: "URL Encoder / Decoder", en: "URL Encoder / Decoder" },
  shortName: { es: "URL", en: "URL" },
  description: {
    es: "Codifica y decodifica componentes de URL con encodeURIComponent de forma segura y local.",
    en: "Encode and decode URL components with encodeURIComponent safely and locally.",
  },
  keywords: {
    es: ["url", "encode", "decode", "uri", "percent encoding", "codificar url"],
    en: ["url", "encode", "decode", "uri", "percent encoding"],
  },
  longDescription: {
    es: "Codifica y decodifica URLs con percent-encoding para manejar espacios, acentos y caracteres reservados de forma correcta. Esta utilidad evita errores comunes en query strings, redirecciones y llamadas HTTP cuando trabajas con parámetros dinámicos.",
    en: "Encode and decode URLs with percent-encoding to handle spaces, accents, and reserved characters correctly. This utility prevents common issues in query strings, redirects, and HTTP requests when working with dynamic parameters.",
  },
  load: () => import("./UrlTool"),
};
