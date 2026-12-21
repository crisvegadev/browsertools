import type { ToolMeta } from "../types";
import { API_TOOL_SLUG } from "./network-policy";

export const meta: ToolMeta = {
  slug: API_TOOL_SLUG,
  id: "api-request-builder",
  category: "formatters",
  icon: "API",
  name: {
    es: "API Request Builder",
    en: "API Request Builder",
  },
  shortName: {
    es: "API Req",
    en: "API Req",
  },
  description: {
    es: "Mini cliente HTTP para probar requests con método, headers, body JSON y respuesta formateada.",
    en: "Mini HTTP client to test requests with method, headers, JSON body, and formatted response.",
  },
  keywords: {
    es: [
      "api request builder",
      "probar api",
      "cliente http",
      "postman online",
      "peticiones http",
      "curl visual",
      "request json",
    ],
    en: [
      "api request builder",
      "http client",
      "api tester",
      "postman alternative",
      "rest client",
      "send json request",
      "inspect response",
    ],
  },
  longDescription: {
    es: "API Request Builder te permite enviar peticiones GET, POST, PUT y DELETE con headers y body JSON desde el navegador. Incluye status, headers y body pretty para inspección rápida, y colecciones opcionales en localStorage para guardar requests frecuentes. Ideal para debugging de endpoints REST sin instalar herramientas pesadas.",
    en: "API Request Builder lets you send GET, POST, PUT, and DELETE requests with headers and JSON body directly from the browser. It includes status, response headers, and pretty body output for quick inspection, plus optional localStorage collections to save frequent requests. Ideal for REST endpoint debugging without installing heavy tooling.",
  },
  load: () => import("./ApiRequestTool"),
};

