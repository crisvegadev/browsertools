import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "json-path",
  id: "json-path",
  category: "formatters",
  icon: "JPT",
  name: {
    es: "Evaluador JSONPath",
    en: "JSONPath Evaluator",
  },
  shortName: {
    es: "JPath",
    en: "JPath",
  },
  description: {
    es: "Consulta JSON con expresiones tipo $.a.b[0].c. 100% en el navegador.",
    en: "Query JSON with $.a.b[0].c style expressions. 100% in your browser.",
  },
  keywords: {
    es: ["json", "jsonpath", "query", "consulta", "path", "jsonpath online", "evaluador jsonpath", "consulta json", "ruta json"],
    en: ["json", "jsonpath", "query", "path", "dot", "jsonpath online", "jsonpath evaluator", "json path finder", "jsonpath tester", "jsonpath query"],
  },
  longDescription: {
    es: "JSONPath es a JSON lo que XPath es a XML: un mini lenguaje para extraer valores de documentos anidados con expresiones como $.users[0].email o $.items[*].price. Útil para probar selectores antes de usarlos en jq, en reglas de transformación o al consumir APIs con respuestas profundamente anidadas.",
    en: "JSONPath is to JSON what XPath is to XML: a tiny query language to pluck values from nested documents with expressions like $.users[0].email or $.items[*].price. Handy for testing selectors before using them in jq, in transformation rules or when consuming APIs with deeply nested responses.",
  },
  seoTitle: {
    es: "JSONPath online – Prueba expresiones JSONPath",
    en: "JSONPath Online – Test JSONPath Expressions",
  },
  seoDescription: {
    es: "Prueba expresiones JSONPath en línea contra tu JSON y ve los resultados al instante. Ejemplos de sintaxis incluidos. Privado: corre en tu navegador.",
    en: "Test JSONPath expressions online against your JSON and see the matches instantly. Syntax examples included. Private: evaluated in your browser, no upload.",
  },
  load: () => import("./JsonPathTool"),
};
