import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "text-stats",
  id: "text-stats",
  category: "text",
  icon: "STA",
  name: {
    es: "Estadísticas de Texto",
    en: "Text Statistics",
  },
  shortName: {
    es: "Stats",
    en: "Stats",
  },
  description: {
    es: "Cuenta caracteres, palabras, líneas y tiempo de lectura. 100% en el navegador.",
    en: "Count characters, words, lines and reading time. 100% in your browser.",
  },
  keywords: {
    es: ["texto", "contador", "palabras", "caracteres", "lectura"],
    en: ["text", "counter", "words", "characters", "reading"],
  },
  longDescription: {
    es: "Obtén estadísticas de texto en segundos: número de caracteres, palabras, líneas, párrafos y tiempo estimado de lectura. Es útil para contenido SEO, publicaciones en redes, newsletters y validación de límites en formularios o plataformas con restricciones de longitud.",
    en: "Get text statistics in seconds: character, word, line, and paragraph counts plus estimated reading time. It is useful for SEO content, social media posts, newsletters, and validating limits in forms or platforms with strict length constraints.",
  },
  load: () => import("./TextStatsTool"),
};
