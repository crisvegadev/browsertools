import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "log-formatter",
  id: "log-formatter",
  category: "formatters",
  icon: "LOG",
  name: {
    es: "Log Formatter",
    en: "Log Formatter",
  },
  shortName: {
    es: "Logs",
    en: "Logs",
  },
  description: {
    es: "Formatea logs crudos, detecta JSON embebido y muestra estructura con filtros rápidos.",
    en: "Format raw logs, detect embedded JSON, and inspect structure with quick filters.",
  },
  keywords: {
    es: [
      "log formatter",
      "formatear logs",
      "json lines",
      "laravel logs",
      "pino logs",
      "winston logs",
      "analizar logs",
      "formateador de logs",
      "embellecedor de logs",
      "pino logs formatter",
    ],
    en: [
      "log formatter",
      "pretty logs",
      "json lines parser",
      "laravel logs",
      "node logs",
      "pino formatter",
      "winston formatter",
      "logs formatter",
      "log beautifier",
      "json log formatter",
    ],
  },
  longDescription: {
    es: "Log Formatter convierte logs desordenados en salida legible con parseo automático de JSON line, bloques JSON embebidos y formatos comunes de Laravel, Pino y Winston. Incluye filtro por key/valor, resaltado de timestamps y niveles, vista colapsable tipo devtools, y clean mode para eliminar ruido repetitivo de metadata.",
    en: "Log Formatter turns noisy logs into readable output with automatic parsing for JSON lines, embedded JSON blocks, and common Laravel, Pino, and Winston formats. It includes key/value filters, timestamp and level highlighting, collapsible devtools-like inspection, and a clean mode to remove repeated metadata noise.",
  },
  seoTitle: {
    es: "Formateador de logs – JSON, Laravel, Pino",
    en: "Log Formatter – Pretty JSON & Laravel Logs",
  },
  seoDescription: {
    es: "Formateador de logs: da formato a JSON lines y logs de Pino, Laravel y Winston, con filtros y modo clean. Corre en tu navegador: tus logs nunca se suben.",
    en: "Log formatter and beautifier: pretty-print JSON lines, Pino, Laravel and Winston logs with filters and clean mode. Runs in your browser, logs never uploaded.",
  },
  load: () => import("./LogFormatterTool"),
};

