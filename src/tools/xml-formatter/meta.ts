import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "xml-formatter",
  id: "xml-formatter",
  category: "formatters",
  icon: "XML",
  name: {
    es: "Formateador XML",
    en: "XML Formatter",
  },
  shortName: {
    es: "XML",
    en: "XML",
  },
  description: {
    es: "Formatea y valida XML con indentación automática, 100% en tu navegador.",
    en: "Format and validate XML with automatic indentation, 100% in your browser.",
  },
  keywords: {
    es: ["xml", "formatter", "validator", "format"],
    en: ["xml", "formatter", "validator"],
  },
  longDescription: {
    es: "Formatea XML y valida su estructura para encontrar errores de sintaxis y mejorar legibilidad en documentos extensos. Es útil en integraciones SOAP, feeds, sitemaps y configuraciones donde una indentación clara acelera análisis y mantenimiento.",
    en: "Format XML and validate structure to detect syntax errors and improve readability in large documents. It is useful for SOAP integrations, feeds, sitemaps, and configuration files where clear indentation speeds up analysis and maintenance.",
  },
  load: () => import("./XmlFormatterTool"),
};
