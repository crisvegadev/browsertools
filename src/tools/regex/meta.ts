import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "regex-tester",
  id: "regex",
  category: "text",
  icon: "REX",
  name: { es: "Probador de Regex", en: "Regex Tester" },
  shortName: { es: "Regex", en: "Regex" },
  description: {
    es: "Prueba expresiones regulares con resaltado de coincidencias y grupos, todo en cliente.",
    en: "Test regular expressions with live match and group highlighting, all client-side.",
  },
  keywords: {
    es: ["regex", "regexp", "expresión regular", "patrón", "match"],
    en: ["regex", "regexp", "regular expression", "pattern", "match"],
  },
  longDescription: {
    es: "Prueba expresiones regulares sobre texto real con resaltado de coincidencias y grupos capturados para iterar patrones más rápido. Este tester de regex facilita depuración de validaciones, búsquedas complejas y reemplazos usados en JavaScript, backend y pipelines de datos.",
    en: "Test regular expressions against real text with highlighted matches and captured groups to iterate patterns faster. This regex tester makes it easier to debug validations, advanced searches, and replacements used in JavaScript, backend services, and data pipelines.",
  },
  load: () => import("./RegexTool"),
};
