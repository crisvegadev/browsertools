import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "regex-explainer",
  id: "regex-explainer",
  category: "text",
  icon: "RGX",
  name: {
    es: "Explicador de expresiones regulares",
    en: "Regex explainer",
  },
  shortName: {
    es: "Regex explain",
    en: "Regex explain",
  },
  description: {
    es: "Descompone una regex token por token y muestra qué hace cada parte con ejemplos vivos.",
    en: "Breaks a regex down token by token and shows what every part does with live matches.",
  },
  keywords: {
    es: [
      "regex",
      "expresion regular",
      "regexp",
      "explicador",
      "tokens",
      "depurar",
      "lookahead",
      "lookbehind",
    ],
    en: [
      "regex",
      "regular expression",
      "regexp",
      "explainer",
      "tokens",
      "debug",
      "lookahead",
      "lookbehind",
    ],
  },
  longDescription: {
    es: "Pega una regex y mira cada token explicado en español claro: clases de caracteres, cuantificadores, grupos (captura, no-captura, con nombre, lookahead/lookbehind) y flags. Prueba contra un texto para ver matches en vivo.",
    en: "Paste a regex and see each token explained in plain English: character classes, quantifiers, groups (capturing, non-capturing, named, lookahead/lookbehind) and flags. Test against a string to see live matches.",
  },
  load: () => import("./RegexExplainerTool"),
};
