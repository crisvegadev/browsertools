import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "url-parser",
  id: "url-parser",
  category: "formatters",
  icon: "URL",
  name: { es: "Parser de URL", en: "URL Parser" },
  shortName: { es: "URL parse", en: "URL parse" },
  description: {
    es: "Descompón una URL en protocolo, host, path, query y hash con parámetros legibles.",
    en: "Break down a URL into protocol, host, path, query and hash with readable params.",
  },
  keywords: {
    es: ["url", "parser", "query", "params", "host", "path", "inspect"],
    en: ["url", "parser", "query", "params", "host", "path", "inspect"],
  },
  longDescription: {
    es: "Una URL está formada por protocolo, host, puerto, ruta, query string y hash, y cada una de esas piezas puede tener parámetros codificados. Esta herramienta la descompone pieza a pieza y decodifica los parámetros ?key=value, útil para depurar redirecciones OAuth, links de campañas con UTMs o callbacks de webhooks.",
    en: "A URL is made of protocol, host, port, path, query string and hash — and each of those pieces may hold encoded parameters. This tool breaks the URL apart piece by piece and decodes ?key=value parameters, handy for debugging OAuth redirects, campaign links with UTMs or webhook callbacks.",
  },
  load: () => import("./UrlParserTool"),
};
