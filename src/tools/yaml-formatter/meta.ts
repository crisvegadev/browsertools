import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "yaml-formatter",
  id: "yaml-formatter",
  category: "formatters",
  icon: "YML",
  name: {
    es: "Formateador YAML",
    en: "YAML Formatter",
  },
  shortName: {
    es: "YAML",
    en: "YAML",
  },
  description: {
    es: "Valida, embellece y ordena archivos YAML. 100% en el navegador.",
    en: "Validate, beautify and sort YAML files. 100% in your browser.",
  },
  keywords: {
    es: ["yaml", "yml", "formatear", "validar", "ordenar"],
    en: ["yaml", "yml", "format", "validate", "sort"],
  },
  longDescription: {
    es: "Valida y formatea YAML con estructura consistente para archivos de configuración en CI/CD, Docker, Kubernetes y frameworks modernos. Este formatter te ayuda a detectar errores de indentación, ordenar contenido y mantener plantillas más claras y mantenibles.",
    en: "Validate and format YAML with consistent structure for configuration files used in CI/CD, Docker, Kubernetes, and modern frameworks. This formatter helps detect indentation errors, organize content, and keep templates clearer and easier to maintain.",
  },
  load: () => import("./YamlFormatterTool"),
};
