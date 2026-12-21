import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "json-formatter",
  id: "json",
  category: "formatters",
  hasExample: true,
  icon: "JSN",
  name: { es: "JSON Formatter / Validator", en: "JSON Formatter / Validator" },
  shortName: { es: "JSON", en: "JSON" },
  description: {
    es: "Formatea, valida y minifica JSON con control de indentación, todo en tu navegador.",
    en: "Format, validate and minify JSON with indentation control, all in your browser.",
  },
  keywords: {
    es: ["json", "format", "formato", "validar", "minify", "pretty print"],
    en: ["json", "format", "validate", "minify", "pretty print", "lint"],
  },
  longDescription: {
    es: "El JSON formatter valida sintaxis, corrige indentación visual y minifica cuando necesitas una versión compacta para producción. Es ideal para depurar respuestas de APIs, preparar archivos de configuración y revisar payloads complejos con una vista clara y sin enviar datos fuera del navegador.",
    en: "This JSON formatter validates syntax, fixes indentation for readability, and minifies output when you need compact production payloads. It is ideal for debugging API responses, preparing configuration files, and reviewing complex objects without sending data outside your browser.",
  },
  load: () => import("./JsonTool"),
};
