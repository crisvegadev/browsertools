import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "lorem-ipsum-generator",
  id: "lorem",
  category: "generators",
  icon: "LOR",
  name: { es: "Generador de Lorem Ipsum", en: "Lorem Ipsum Generator" },
  shortName: { es: "Lorem", en: "Lorem" },
  description: {
    es: "Genera texto de relleno en palabras, frases o párrafos. Rápido y local.",
    en: "Generate filler text in words, sentences or paragraphs. Fast and local.",
  },
  keywords: {
    es: ["lorem", "ipsum", "placeholder", "texto relleno", "mockup"],
    en: ["lorem", "ipsum", "placeholder", "filler", "mockup"],
  },
  longDescription: {
    es: "Genera texto Lorem Ipsum por palabras, frases o párrafos para maquetar interfaces, probar layouts y poblar prototipos. El generador permite producir contenido de relleno rápidamente para diseño, UX writing y validación visual sin depender de fuentes externas.",
    en: "Generate Lorem Ipsum text by words, sentences, or paragraphs to mock interfaces, test layouts, and fill prototypes. This generator gives you placeholder content quickly for design, UX writing, and visual validation without relying on external sources.",
  },
  load: () => import("./LoremTool"),
};
