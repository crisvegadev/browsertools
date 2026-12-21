import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "nanoid",
  id: "nanoid",
  category: "generators",
  icon: "NID",
  name: {
    es: "Generador de NanoID",
    en: "NanoID Generator",
  },
  shortName: {
    es: "NanoID",
    en: "NanoID",
  },
  description: {
    es: "Genera NanoIDs seguros con alfabeto y longitud personalizables.",
    en: "Generate secure NanoIDs with custom alphabet and length.",
  },
  keywords: {
    es: ["nanoid", "id", "generador", "único", "random"],
    en: ["nanoid", "id", "generator", "unique", "random"],
  },
  longDescription: {
    es: "NanoID es una alternativa moderna a UUID: genera identificadores únicos más cortos (21 caracteres por defecto frente a 36), URL-friendly y con la misma fuerza criptográfica. Ideal para IDs públicos en URLs cortas, short-links, claves primarias legibles o cualquier caso donde UUID resulte demasiado verboso.",
    en: "NanoID is a modern alternative to UUID: it produces shorter unique IDs (21 chars by default vs 36), URL-friendly and with equivalent cryptographic strength. Ideal for public IDs in short URLs, short-links, readable primary keys or any case where UUID feels too verbose.",
  },
  load: () => import("./NanoidTool"),
};
