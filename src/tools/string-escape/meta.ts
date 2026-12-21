import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "string-escape",
  id: "string-escape",
  category: "encoders",
  icon: "ESC",
  name: {
    es: "Escape de strings multi-lenguaje",
    en: "Multi-language string escape",
  },
  shortName: {
    es: "Escape strings",
    en: "String Escape",
  },
  description: {
    es: "Escapa y desescapa texto para JSON, HTML, XML, URL, SQL, JavaScript, Python, CSV, shell y regex.",
    en: "Escape and unescape text for JSON, HTML, XML, URL, SQL, JavaScript, Python, CSV, shell, and regex.",
  },
  keywords: {
    es: [
      "escape json",
      "escape html",
      "escape sql",
      "escape shell",
      "escape regex",
      "desescapar",
      "csv",
    ],
    en: [
      "escape json",
      "escape html",
      "escape sql",
      "shell escape",
      "regex escape",
      "unescape",
      "csv escape",
    ],
  },
  longDescription: {
    es: "Pega texto y obtén la versión escapada para múltiples contextos: JSON, HTML, XML, URL (completa y por componente), SQL (comillas simples), JavaScript, Python, CSV y shell (comillas simples o dobles). También soporta operación inversa para desescapar strings pegadas desde logs o fuentes externas.",
    en: "Paste text and get the escaped version for multiple contexts: JSON, HTML, XML, URL (full and component), SQL (single-quote), JavaScript, Python, CSV, and shell (single or double quoted). Also supports the inverse operation to unescape strings pasted from logs or external sources.",
  },
  load: () => import("./StringEscapeTool"),
};
