import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "number-base-converter",
  id: "numbase",
  category: "encoders",
  icon: "NUM",
  name: { es: "Conversor de bases numéricas", en: "Number Base Converter" },
  shortName: { es: "Bases", en: "Bases" },
  description: {
    es: "Convierte entre binario, octal, decimal y hexadecimal de forma instantánea.",
    en: "Convert between binary, octal, decimal and hexadecimal instantly.",
  },
  keywords: {
    es: ["base", "binario", "octal", "hex", "hexadecimal", "decimal", "convertir"],
    en: ["base", "binary", "octal", "hex", "hexadecimal", "decimal", "convert"],
  },
  longDescription: {
    es: "Los sistemas numéricos representan los mismos valores con distintos alfabetos: binario (0-1) para bits, octal (0-7) para permisos Unix, decimal (0-9) para humanos y hexadecimal (0-F) para colores, memoria y bytes. Esta herramienta convierte cualquier número entre las 4 bases a la vez, útil para debugging, bitmasks, colores CSS y protocolos de red.",
    en: "Number systems express the same value with different alphabets: binary (0-1) for bits, octal (0-7) for Unix permissions, decimal (0-9) for humans and hexadecimal (0-F) for colors, memory and bytes. This tool converts any number across all four bases at once — handy for debugging, bitmasks, CSS colors and network protocols.",
  },
  load: () => import("./NumBaseTool"),
};
