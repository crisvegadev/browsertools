import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "html-entities-encode-decode",
  id: "html-entities",
  category: "encoders",
  hasExample: true,
  icon: "HTM",
  name: { es: "HTML Entities Encoder / Decoder", en: "HTML Entities Encoder / Decoder" },
  shortName: { es: "HTML", en: "HTML" },
  description: {
    es: "Codifica y decodifica entidades HTML (&amp;, &lt;, &gt;…) directamente en tu navegador.",
    en: "Encode and decode HTML entities (&amp;, &lt;, &gt;…) directly in your browser.",
  },
  keywords: {
    es: ["html", "entidades", "escape", "html entities", "codificar html"],
    en: ["html", "entities", "escape", "html entities", "encode"],
  },
  longDescription: {
    es: "Las entidades HTML escapan caracteres especiales (como <, >, & o comillas) para que el navegador los muestre como texto literal en lugar de interpretarlos como marcado. Imprescindible para evitar XSS al renderizar contenido de usuarios, embeber snippets de código en artículos o exportar datos a HTML sin romper el layout.",
    en: "HTML entities escape special characters (like <, >, & or quotes) so the browser shows them as literal text instead of interpreting them as markup. Essential to prevent XSS when rendering user content, embedding code snippets in articles or exporting data to HTML without breaking the layout.",
  },
  load: () => import("./HtmlEntitiesTool"),
};
