import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "compose-validator",
  id: "compose-validator",
  category: "formatters",
  icon: "DOC",
  name: {
    es: "Validador de Docker Compose + interpolador .env",
    en: "Docker Compose validator + .env interpolator",
  },
  shortName: {
    es: "Compose check",
    en: "Compose check",
  },
  description: {
    es: "Interpola variables de entorno en un docker-compose.yml y valida la estructura y referencias.",
    en: "Interpolates environment variables into a docker-compose.yml and validates structure and references.",
  },
  keywords: {
    es: [
      "docker",
      "docker-compose",
      "compose",
      "yaml",
      "env",
      "dotenv",
      "validar",
      "interpolacion",
    ],
    en: [
      "docker",
      "docker-compose",
      "compose",
      "yaml",
      "env",
      "dotenv",
      "validator",
      "interpolation",
    ],
  },
  longDescription: {
    es: "Pega tu docker-compose.yml y un .env: el validador sustituye ${VAR}, ${VAR:-default} y $VAR usando la semántica oficial de Compose, muestra las variables faltantes y reporta problemas comunes: servicios sin image/build, depends_on inválidos, puertos sospechosos, campo `version` obsoleto y más.",
    en: "Paste your docker-compose.yml and a .env: the validator substitutes ${VAR}, ${VAR:-default} and $VAR using official Compose semantics, shows missing variables and reports common issues: services missing image/build, invalid depends_on, suspicious ports, obsolete `version` field and more.",
  },
  load: () => import("./ComposeValidatorTool"),
};
