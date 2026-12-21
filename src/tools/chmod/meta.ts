import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "chmod-calculator",
  id: "chmod",
  category: "generators",
  icon: "CHM",
  name: { es: "Calculadora chmod / Permisos Unix", en: "chmod / Unix Permissions" },
  shortName: { es: "chmod", en: "chmod" },
  description: {
    es: "Convierte entre notación simbólica (rwxr-xr--) y octal (755) de permisos Unix.",
    en: "Convert between symbolic (rwxr-xr--) and octal (755) Unix file permissions.",
  },
  keywords: {
    es: ["chmod", "permisos", "unix", "linux", "octal", "symbolic", "rwx", "calculadora chmod", "generador chmod", "chmod 755", "chmod 644", "chmod calculator"],
    en: ["chmod", "permissions", "unix", "linux", "octal", "symbolic", "rwx", "chmod calculator", "chmod generator", "chmod 755", "chmod 644", "file permissions calculator"],
  },
  longDescription: {
    es: "En sistemas Unix/Linux cada archivo tiene permisos para lectura (r), escritura (w) y ejecución (x) aplicados a usuario, grupo y otros. Esta calculadora traduce entre la notación simbólica (rwxr-xr--) y la forma numérica octal (755) usada por el comando chmod, evitando errores cuando modificas permisos por SSH o en scripts.",
    en: "On Unix/Linux systems every file has read (r), write (w) and execute (x) permissions for user, group and others. This calculator translates between the symbolic notation (rwxr-xr--) and the numeric octal form (755) used by the chmod command, preventing mistakes when changing permissions over SSH or in scripts.",
  },
  seoTitle: {
    es: "Calculadora chmod – Permisos octal y rwx",
    en: "Chmod Calculator – Octal & Symbolic",
  },
  seoDescription: {
    es: "Calculadora chmod: marca lectura, escritura y ejecución y obtén el valor octal, la cadena rwx y el comando chmod. Funciona en tu navegador, sin registro.",
    en: "Chmod calculator: tick read, write and execute to get the octal value, rwx string and chmod command, with presets like 644 and 755. Runs in your browser.",
  },
  load: () => import("./ChmodTool"),
};
