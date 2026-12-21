import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "json-yaml-converter",
  id: "json-yaml",
  category: "formatters",
  icon: "J/Y",
  name: { es: "Conversor JSON ↔ YAML", en: "JSON ↔ YAML Converter" },
  shortName: { es: "JSON/YAML", en: "JSON/YAML" },
  description: {
    es: "Convierte entre JSON y YAML en ambos sentidos, con validación y sin enviar datos a ningún servidor.",
    en: "Convert between JSON and YAML both ways, with validation and without sending data to any server.",
  },
  keywords: {
    es: ["json", "yaml", "convertir", "conversor", "format"],
    en: ["json", "yaml", "convert", "converter", "format"],
  },
  longDescription: {
    es: "Convierte JSON a YAML y YAML a JSON con validación de estructura para trabajar mejor entre config files, DevOps y APIs. El conversor mantiene un flujo rápido para detectar errores de sintaxis, normalizar datos y mover contenido entre formatos populares sin salir del navegador.",
    en: "Convert JSON to YAML and YAML to JSON with structure validation to work better across config files, DevOps workflows, and APIs. The converter helps you catch syntax errors, normalize data, and move content between popular formats directly in the browser.",
  },
  load: () => import("./JsonYamlTool"),
};
