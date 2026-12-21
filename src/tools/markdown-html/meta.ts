import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "markdown-to-html",
  id: "markdown-html",
  category: "formatters",
  icon: "MD",
  name: {
    es: "Editor Markdown",
    en: "Markdown Editor",
  },
  shortName: {
    es: "MD Editor",
    en: "MD Editor",
  },
  description: {
    es: "Escribe Markdown con vista previa en vivo y salida HTML, todo en tu navegador.",
    en: "Write Markdown with live preview and HTML output, entirely in your browser.",
  },
  keywords: {
    es: ["markdown", "editor", "preview", "html", "md", "vista previa"],
    en: ["markdown", "editor", "preview", "html", "md", "live"],
  },
  longDescription: {
    es: "Editor Markdown orientado a vista previa: escribe, revisa cómo renderiza (títulos, listas, código, enlaces, citas) y copia el HTML generado al instante. Ideal para documentaciones, README y contenido técnico antes de publicarlo.",
    en: "Preview-first Markdown editor: write, inspect rendered output (headings, lists, code, links, quotes), and copy generated HTML instantly. Great for README files, docs, and technical content before publishing.",
  },
  load: () => import("./MarkdownHtmlTool"),
};
