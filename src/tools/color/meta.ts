import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "color-converter",
  id: "color",
  category: "formatters",
  icon: "CLR",
  name: { es: "Conversor de Color", en: "Color Converter" },
  shortName: { es: "Color", en: "Color" },
  description: {
    es: "Convierte colores entre HEX, RGB, HSL y HSV con preview en vivo. Sin servidores.",
    en: "Convert colors between HEX, RGB, HSL and HSV with live preview. No servers involved.",
  },
  keywords: {
    es: ["color", "hex", "rgb", "hsl", "hsv", "convertir", "picker"],
    en: ["color", "hex", "rgb", "hsl", "hsv", "convert", "picker"],
  },
  longDescription: {
    es: "Este conversor de color traduce valores entre HEX, RGB, HSL y HSV con vista previa en tiempo real para evitar errores visuales. Te ayuda a pasar colores entre diseño y código, ajustar tonos con precisión y obtener formatos listos para CSS, Tailwind, tokens de diseño o documentación.",
    en: "This color converter translates values between HEX, RGB, HSL, and HSV with real-time preview so you can avoid visual mistakes. It helps you move colors between design and code, fine-tune shades accurately, and get output ready for CSS, Tailwind, design tokens, or documentation.",
  },
  load: () => import("./ColorTool"),
};
