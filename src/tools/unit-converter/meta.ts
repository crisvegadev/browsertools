import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "unit-converter",
  id: "unit-converter",
  category: "generators",
  icon: "⚖️",
  name: {
    es: "Convertidor de Unidades",
    en: "Unit Converter",
  },
  shortName: {
    es: "Unidades",
    en: "Units",
  },
  description: {
    es: "Convierte entre diferentes unidades de medida al instante, 100% en tu navegador.",
    en: "Convert between different units of measurement instantly, 100% in your browser.",
  },
  keywords: {
    es: ["unidades", "converter", "conversion", "medidas"],
    en: ["units", "converter", "conversion"],
  },
  longDescription: {
    es: "Convierte unidades de medida entre sistemas con resultados inmediatos para cálculos de ingeniería, estudio y uso diario. El convertidor te ayuda a pasar valores de longitud, peso, temperatura u otras magnitudes sin errores manuales y con una interfaz rápida.",
    en: "Convert measurement units across systems with instant results for engineering calculations, study tasks, and everyday use. The unit converter helps you switch values for length, weight, temperature, and other quantities without manual conversion mistakes.",
  },
  load: () => import("./UnitConverterTool"),
};
