import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "text-lines",
  id: "text-lines",
  category: "text",
  icon: "LNS",
  name: { es: "Utilidades de líneas", en: "Line Utilities" },
  shortName: { es: "Líneas", en: "Lines" },
  description: {
    es: "Ordena, deduplica, invierte o cuenta líneas de cualquier bloque de texto.",
    en: "Sort, dedupe, reverse or count lines of any text block.",
  },
  keywords: {
    es: ["líneas", "lines", "ordenar", "deduplicar", "invertir", "contar", "trim"],
    en: ["lines", "sort", "dedupe", "unique", "reverse", "count", "trim"],
  },
  longDescription: {
    es: "Procesa bloques de texto línea por línea para ordenar, eliminar duplicados, invertir o contar rápidamente sin hojas de cálculo. Estas utilidades son prácticas para limpiar listas, preparar entradas para scripts, normalizar datasets y ahorrar tiempo en tareas repetitivas.",
    en: "Process text blocks line by line to sort, dedupe, reverse, or count quickly without spreadsheets. These line utilities are practical for cleaning lists, preparing script inputs, normalizing datasets, and saving time on repetitive text operations.",
  },
  load: () => import("./TextLinesTool"),
};
