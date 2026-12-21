import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "css-units",
  id: "css-units",
  category: "formatters",
  icon: "CSS",
  name: {
    es: "Conversor de unidades CSS",
    en: "CSS units converter",
  },
  shortName: {
    es: "CSS Units",
    en: "CSS Units",
  },
  description: {
    es: "Convierte entre px, rem, em, pt, pc, in, cm, mm y % con tamaño de fuente raíz y padre configurables.",
    en: "Convert between px, rem, em, pt, pc, in, cm, mm, and % with configurable root and parent font sizes.",
  },
  keywords: {
    es: [
      "px a rem",
      "rem a px",
      "em",
      "pt a px",
      "unidades css",
      "conversor css",
      "conversor de unidades css",
      "unidades de tamaño de fuente css",
      "px a em",
      "cm a px",
    ],
    en: [
      "px to rem",
      "rem to px",
      "em",
      "pt to px",
      "css units",
      "css converter",
      "css unit converter",
      "css font size units",
      "px to em",
      "cm to px",
    ],
  },
  longDescription: {
    es: "Convierte cualquier valor CSS entre px, rem, em, pt, pc, in, cm, mm y porcentaje. Ajusta el tamaño de fuente raíz (para rem) y el tamaño del padre (para em y %). Ideal para diseño responsivo, CSS impreso y migraciones entre sistemas de design.",
    en: "Convert any CSS value between px, rem, em, pt, pc, in, cm, mm, and percent. Configure the root font size (for rem) and the parent size (for em and %). Ideal for responsive design, print CSS, and design system migrations.",
  },
  seoTitle: {
    es: "Conversor de unidades CSS – px, rem y em",
    en: "CSS Unit Converter – px, rem, em, pt",
  },
  seoDescription: {
    es: "Conversor de unidades CSS: pasa px a rem, em, %, pt, cm o mm con tamaño raíz y padre ajustables. Gratis y en tu navegador, sin instalar ni subir nada.",
    en: "CSS unit converter: convert px to rem, em, %, pt, cm and mm with your own root and parent font sizes. Free, runs entirely in your browser, nothing uploaded.",
  },
  load: () => import("./CssUnitsTool"),
};
