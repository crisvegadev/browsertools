import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "mime-type",
  id: "mime-type",
  category: "text",
  icon: "MIM",
  name: {
    es: "Buscador de MIME Type",
    en: "MIME Type Lookup",
  },
  shortName: {
    es: "MIME",
    en: "MIME",
  },
  description: {
    es: "Busca tipos MIME por extensión o extensiones por MIME. 100% en el navegador.",
    en: "Look up MIME types by extension or extensions by MIME. 100% in your browser.",
  },
  keywords: {
    es: ["mime", "tipo", "extensión", "content-type"],
    en: ["mime", "type", "extension", "content-type"],
  },
  longDescription: {
    es: "Los tipos MIME (también llamados Content-Type) le indican al navegador o servidor qué clase de archivo se está transfiriendo: image/png, application/json, text/css… Esta búsqueda bidireccional te ayuda a configurar cabeceras HTTP, sirve estático en nginx o S3, y validar subidas de archivos sin confiar solo en la extensión.",
    en: "MIME types (also called Content-Type) tell the browser or server what kind of file is being transferred: image/png, application/json, text/css… This bidirectional lookup helps you set HTTP headers, serve static files via nginx or S3, and validate file uploads without trusting the extension alone.",
  },
  load: () => import("./MimeTypeTool"),
};
