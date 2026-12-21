import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "slugify",
  id: "slugify",
  category: "text",
  icon: "SLG",
  name: { es: "Slugify", en: "Slugify" },
  shortName: { es: "Slug", en: "Slug" },
  description: {
    es: "Convierte texto en slugs URL-safe: minúsculas, sin acentos, con separadores.",
    en: "Turn text into URL-safe slugs: lowercased, de-accented, with separators.",
  },
  keywords: {
    es: ["slug", "slugify", "url", "kebab", "snake", "seo", "generador de slug", "slug url", "slugify string", "slugify javascript", "qué es slugify"],
    en: ["slug", "slugify", "url", "kebab", "snake", "seo", "slugify string", "slugify javascript", "javascript slugify string", "what is slugify", "slug generator", "url slug"],
  },
  longDescription: {
    es: "Convierte frases en slugs limpios para URLs amigables, removiendo acentos, caracteres especiales y espacios innecesarios. Esta herramienta es útil para SEO on-page, rutas de blogs, e-commerce y generación de identificadores legibles consistentes entre idiomas.",
    en: "Convert phrases into clean slugs for friendly URLs by removing accents, special characters, and extra spaces. This tool is useful for on-page SEO, blog routes, e-commerce URLs, and generating readable identifiers consistently across languages.",
  },
  seoTitle: {
    es: "Slugify online – Genera slugs para URLs",
    en: "Slugify Online – URL Slug Generator",
  },
  seoDescription: {
    es: "Slugify online: convierte cualquier texto en un slug para URLs, sin acentos ni símbolos, con separador a elegir. Gratis y en tu navegador, sin subir nada.",
    en: "Slugify any string online: turn titles into clean URL slugs without accents or symbols, with -, _ or . separators. Free, runs in your browser, no upload.",
  },
  load: () => import("./SlugifyTool"),
};
