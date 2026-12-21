import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "curl-to-code",
  id: "curl-to-code",
  category: "formatters",
  icon: "C2C",
  name: {
    es: "cURL a código (fetch, axios, Python, Go)",
    en: "cURL to code (fetch, axios, Python, Go)",
  },
  shortName: {
    es: "cURL → Code",
    en: "cURL → Code",
  },
  description: {
    es: "Convierte comandos cURL en código fetch, axios, Python requests, Go net/http, HTTPie o Node.",
    en: "Convert cURL commands into fetch, axios, Python requests, Go net/http, HTTPie, or Node code.",
  },
  keywords: {
    es: ["curl a fetch", "curl a axios", "curl a python", "curl a go", "convertir curl", "generador http"],
    en: ["curl to fetch", "curl to axios", "curl to python requests", "curl to go", "curl to node", "curl converter", "curl to golang", "curl to python"],
  },
  longDescription: {
    es: "Pega cualquier comando cURL (incluso con continuaciones de línea y comillas mezcladas) y obtén código listo para usar en fetch, axios, Python requests, Go net/http, HTTPie y Node https. Entiende cabeceras, método, body JSON o form, autenticación básica y multipart.",
    en: "Paste any cURL command (even with line continuations and mixed quotes) and get ready-to-use code in fetch, axios, Python requests, Go net/http, HTTPie, and Node https. Understands headers, method, JSON or form bodies, basic auth, and multipart forms.",
  },
  seoTitle: {
    es: "cURL a código – curl a Go, axios, Python",
    en: "cURL to Code – curl to Go, axios, Python",
  },
  seoDescription: {
    es: "Convierte comandos curl a Go net/http, fetch, axios, Python requests, Node.js o HTTPie, y código a curl. Gratis y privado: corre en tu navegador.",
    en: "Convert curl commands to Go net/http, JavaScript fetch, axios, Python requests, Node.js or HTTPie, and code back to curl. Free and private: runs in your browser.",
  },
  load: () => import("./CurlToCodeTool"),
};
