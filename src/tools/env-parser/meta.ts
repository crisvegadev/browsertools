import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "env-parser",
  id: "env-parser",
  category: "text",
  icon: "⚙️",
  name: {
    es: "Analizador de Variables de Entorno",
    en: "Environment Variables Parser",
  },
  shortName: {
    es: "ENV",
    en: "ENV",
  },
  description: {
    es: "Analiza y valida archivos .env, 100% en tu navegador.",
    en: "Parse and validate .env files, 100% in your browser.",
  },
  keywords: {
    es: ["env", "environment", "variables", ".env"],
    en: ["env", "environment", "variables", ".env"],
  },
  longDescription: {
    es: "Los archivos .env guardan configuración por entorno (URLs de base de datos, claves de API, flags) fuera del código. Esta herramienta valida la sintaxis, detecta duplicados, expande referencias ${VAR} y muestra el resultado parseado como lo verían tu app o Docker, ayudándote a depurar variables mal escritas antes de desplegar.",
    en: "Dotenv (.env) files hold per-environment configuration — database URLs, API keys, feature flags — outside your source. This tool validates the syntax, flags duplicates, expands ${VAR} references and shows the parsed result the way your app or Docker would see it, helping you debug bad variables before deploying.",
  },
  load: () => import("./EnvParserTool"),
};
