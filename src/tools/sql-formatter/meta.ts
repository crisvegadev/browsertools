import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "sql-formatter",
  id: "sql-formatter",
  category: "formatters",
  icon: "SQL",
  name: {
    es: "Formateador SQL",
    en: "SQL Formatter",
  },
  shortName: {
    es: "SQL",
    en: "SQL",
  },
  description: {
    es: "Embellece y formatea consultas SQL con indentación legible. 100% en el navegador.",
    en: "Beautify and format SQL queries with readable indentation. 100% in your browser.",
  },
  keywords: {
    es: ["sql", "formatear", "embellecer", "consulta", "query", "base de datos", "formateador sql", "formatear sql", "formateador de consultas sql", "embellecedor sql"],
    en: ["sql", "format", "beautify", "pretty", "query", "database", "sql formatter", "sql query formatter", "sql beautifier", "prettier sql", "format sql online"],
  },
  longDescription: {
    es: "Formatea consultas SQL para hacerlas más legibles con saltos de línea e indentación coherente en sentencias complejas. El formatter ayuda en debugging, code review y documentación de queries para PostgreSQL, MySQL u otros motores sin compartir datos sensibles.",
    en: "Format SQL queries into readable statements with clean line breaks and indentation for complex clauses. This formatter helps with debugging, code review, and query documentation for PostgreSQL, MySQL, and other engines without sharing sensitive data.",
  },
  seoTitle: {
    es: "Formateador SQL online – Embellece queries",
    en: "SQL Query Formatter – Beautify SQL Online",
  },
  seoDescription: {
    es: "Formateador de consultas SQL: embellece SQL con sangría limpia y palabras clave en mayúsculas, sin tocar las cadenas. Corre en tu navegador, sin subir nada.",
    en: "SQL query formatter: beautify one-line SQL with clean indentation and uppercase keywords, string literals kept intact. Runs in your browser, nothing uploaded.",
  },
  load: () => import("./SqlFormatterTool"),
};
