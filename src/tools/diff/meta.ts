import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "text-diff",
  id: "diff",
  category: "text",
  hasExample: true,
  icon: "DIF",
  name: { es: "Diff de Texto", en: "Text Diff" },
  shortName: { es: "Diff", en: "Diff" },
  description: {
    es: "Compara dos textos línea a línea, todo en el navegador. Sin envíos al servidor.",
    en: "Compare two texts line by line in your browser. Nothing is sent to any server.",
  },
  keywords: {
    es: ["comparador de textos", "diff de texto", "comparar textos", "diferencias de texto", "texto", "cambios", "lcs"],
    en: ["text diff", "text compare", "compare text", "diff checker", "text differences", "changes", "lcs"],
  },
  longDescription: {
    es: "Este comparador de textos detecta diferencias línea por línea y te muestra con claridad qué cambió entre dos versiones de contenido. Es útil para revisar documentación, prompts, configuraciones, contratos o código pegado, y funciona completamente local para mantener tus datos privados.",
    en: "This text diff checker highlights line-by-line differences so you can quickly see what changed between two content versions. It is useful for reviewing documentation, prompts, configs, contracts, or pasted code, and it runs fully local to keep your data private.",
  },
  load: () => import("./DiffTool"),
};
