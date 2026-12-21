import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "json-to-types",
  id: "json-to-types",
  category: "formatters",
  icon: "J2T",
  name: {
    es: "JSON a TypeScript / Zod / Go / Rust",
    en: "JSON to TypeScript / Zod / Go / Rust",
  },
  shortName: {
    es: "JSON → Types",
    en: "JSON → Types",
  },
  description: {
    es: "Convierte JSON en tipos TypeScript, schemas Zod, structs Go o Rust con serde.",
    en: "Convert JSON into TypeScript types, Zod schemas, Go structs, or Rust serde structs.",
  },
  keywords: {
    es: [
      "json a typescript",
      "json a zod",
      "json a go struct",
      "json a rust",
      "generador de tipos",
      "quicktype",
      "json schema",
    ],
    en: [
      "json to typescript",
      "json to zod",
      "json to go struct",
      "json to rust serde",
      "type generator",
      "quicktype alternative",
      "json schema inference",
    ],
  },
  longDescription: {
    es: "Pega un JSON de ejemplo y obtén tipos listos para copiar en TypeScript, schemas de validación Zod, structs de Go con tags JSON o structs de Rust con serde. Infiere tipos primitivos, uniones, arrays y objetos anidados, detecta campos opcionales al mezclar elementos de un array y genera nombres coherentes para tipos anidados.",
    en: "Paste a sample JSON and get ready-to-copy types in TypeScript, Zod validation schemas, Go structs with JSON tags, or Rust serde structs. Infers primitives, unions, arrays, and nested objects, marks optional fields when merging heterogeneous array elements, and derives consistent names for nested types.",
  },
  load: () => import("./JsonToTypesTool"),
};
