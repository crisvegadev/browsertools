import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "css-minifier",
  id: "css-minifier",
  category: "formatters",
  icon: "CSS",
  name: {
    es: "Minificador CSS",
    en: "CSS Minifier",
  },
  shortName: {
    es: "CSS Min",
    en: "CSS Min",
  },
  description: {
    es: "Minifica CSS eliminando espacios innecesarios, 100% en tu navegador.",
    en: "Minify CSS by removing unnecessary whitespace, 100% in your browser.",
  },
  keywords: {
    es: ["css", "minify", "minifier", "minificador", "minificar css", "minificador css", "minify css", "css minifier", "comprimir css"],
    en: ["css", "minify", "minifier", "minify css", "css minifier", "css minify", "minify css online", "css compressor", "minimize css"],
  },
  longDescription: {
    es: "El minificador CSS reduce el peso de tus estilos eliminando espacios, saltos y formato innecesario sin cambiar el resultado visual. Es útil para optimizar rendimiento web, mejorar Core Web Vitals y generar archivos CSS compactos listos para producción desde el navegador.",
    en: "This CSS minifier reduces stylesheet size by removing whitespace, line breaks, and unnecessary formatting without changing visual output. It helps optimize web performance, improve Core Web Vitals, and generate production-ready compact CSS directly in the browser.",
  },
  seoTitle: {
    es: "Minificador CSS online – Minifica CSS al instante",
    en: "CSS Minifier Online – Minify CSS Instantly",
  },
  seoDescription: {
    es: "Minifica CSS online gratis: quita comentarios y espacios sin cambiar tus estilos. Ve cuánto se reduce el archivo. Todo en tu navegador, sin subir nada.",
    en: "Minify CSS online for free: strip comments and whitespace without changing your styles, and see how much smaller the file gets. Runs in your browser, no upload.",
  },
  load: () => import("./CssMinifierTool"),
};
