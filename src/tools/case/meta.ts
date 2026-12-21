import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "case-converter",
  id: "case",
  category: "text",
  icon: "Aa",
  name: { es: "Conversor de Case", en: "Case Converter" },
  shortName: { es: "Case", en: "Case" },
  description: {
    es: "Convierte texto entre camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE y más.",
    en: "Convert text between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and more.",
  },
  keywords: {
    es: ["case", "camelcase", "snake", "kebab", "pascal", "constant", "convertir"],
    en: ["case", "camelcase", "snake", "kebab", "pascal", "constant", "convert"],
  },
  longDescription: {
    es: "El case converter transforma cadenas entre camelCase, PascalCase, snake_case, kebab-case y CONSTANT_CASE sin perder el contenido original. Es ideal para renombrar variables, preparar claves para APIs, generar slugs y mantener consistencia entre convenciones de frontend, backend y bases de datos.",
    en: "This case converter transforms strings between camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE without losing the original content. It is useful for renaming variables, preparing API keys, generating slugs, and keeping naming conventions consistent across frontend, backend, and databases.",
  },
  load: () => import("./CaseTool"),
};
