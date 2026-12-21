import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "gitignore-generator",
  id: "gitignore-generator",
  category: "generators",
  icon: "GIT",
  name: {
    es: "Generador de .gitignore",
    en: ".gitignore generator",
  },
  shortName: {
    es: ".gitignore",
    en: ".gitignore",
  },
  description: {
    es: "Combina plantillas curadas por lenguaje, framework y herramienta para armar tu .gitignore.",
    en: "Combine curated language, framework and tool templates to build your .gitignore.",
  },
  keywords: {
    es: [
      "gitignore",
      "git",
      "plantilla",
      "node",
      "python",
      "go",
      "rust",
      "docker",
      "terraform",
      "macos",
      "windows",
    ],
    en: [
      "gitignore",
      "git",
      "template",
      "node",
      "python",
      "go",
      "rust",
      "docker",
      "terraform",
      "macos",
      "windows",
    ],
  },
  longDescription: {
    es: "Selecciona lenguajes, frameworks, sistemas operativos y herramientas para generar un archivo .gitignore completo al instante. Incluye plantillas para Node, Python, Go, Rust, Java, .NET, Next.js, Django, Rails, Terraform, Docker, macOS, Windows, VS Code y más. Todo offline en tu navegador.",
    en: "Pick languages, frameworks, operating systems and tools to build a complete .gitignore instantly. Includes templates for Node, Python, Go, Rust, Java, .NET, Next.js, Django, Rails, Terraform, Docker, macOS, Windows, VS Code and more. All offline in your browser.",
  },
  load: () => import("./GitignoreGeneratorTool"),
};
