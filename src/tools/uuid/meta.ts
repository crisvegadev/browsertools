import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "uuid-generator",
  id: "uuid",
  category: "generators",
  icon: "UID",
  name: { es: "Generador de UUID", en: "UUID Generator" },
  shortName: { es: "UUID", en: "UUID" },
  description: {
    es: "Genera UUIDs v4 y v7 en lote usando crypto.randomUUID, totalmente en el cliente.",
    en: "Generate UUIDs v4 and v7 in batch using crypto.randomUUID, fully client-side.",
  },
  keywords: {
    es: ["uuid", "v4", "v7", "identificador", "id", "crypto", "generador de uuid", "uuid aleatorio", "generar uuid", "uuid v4", "uuid v7", "guid"],
    en: ["uuid", "v4", "v7", "identifier", "id", "crypto", "uuid generator", "uuid gen", "random uuid generator", "generate random uuid", "uuid generation", "uuid v4", "uuid v7", "guid"],
  },
  longDescription: {
    es: "Genera UUID v4 y UUID v7 para crear identificadores únicos en bases de datos, eventos y arquitecturas distribuidas. La herramienta soporta generación en lote para acelerar desarrollo y pruebas, manteniendo privacidad al ejecutarse completamente en el navegador.",
    en: "Generate UUID v4 and UUID v7 values to create unique identifiers for databases, events, and distributed architectures. The tool supports batch generation to speed up development and testing while keeping privacy since everything runs in the browser.",
  },
  seoTitle: {
    es: "Generador de UUID – UUID v4 y v7 aleatorio",
    en: "UUID Generator – Random UUID v4 and v7",
  },
  seoDescription: {
    es: "Generador de UUID v4 y v7: crea de 1 a 500 UUIDs aleatorios con Web Crypto y cópialos en un clic. Todo ocurre en tu navegador, sin servidor.",
    en: "UUID generator for random v4 and time-ordered v7 IDs: create 1 to 500 at once with Web Crypto and copy them in one click. Runs in your browser, no server.",
  },
  load: () => import("./UuidTool"),
};
