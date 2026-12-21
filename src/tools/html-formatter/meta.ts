import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "html-formatter",
  id: "html-formatter",
  category: "formatters",
  icon: "HTM",
  name: {
    es: "Formateador HTML",
    en: "HTML Formatter",
  },
  shortName: {
    es: "HTML",
    en: "HTML",
  },
  description: {
    es: "Embellece y aplica sangría a código HTML. 100% en el navegador.",
    en: "Beautify and indent HTML code. 100% in your browser.",
  },
  keywords: {
    es: ["html", "formatear", "embellecer", "indentar", "pretty"],
    en: ["html", "format", "beautify", "indent", "pretty"],
  },
  longDescription: {
    es: "Formatea HTML desordenado en un documento legible con sangría consistente para facilitar revisión, mantenimiento y debugging. Este beautifier es útil al inspeccionar snippets, plantillas o respuestas de APIs y te permite copiar un resultado limpio listo para editar o versionar.",
    en: "Format messy HTML into readable, consistently indented markup for easier review, maintenance, and debugging. This beautifier is useful when inspecting snippets, templates, or API responses and gives you clean output ready to edit or commit.",
  },
  load: () => import("./HtmlFormatterTool"),
};
