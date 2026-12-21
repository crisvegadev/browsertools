import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "csv-json",
  id: "csv-json",
  category: "formatters",
  icon: "CSV",
  name: {
    es: "CSV ⇄ JSON",
    en: "CSV ⇄ JSON",
  },
  shortName: {
    es: "CSV",
    en: "CSV",
  },
  description: {
    es: "Convierte entre CSV y JSON en ambas direcciones. 100% en el navegador.",
    en: "Convert between CSV and JSON in both directions. 100% in your browser.",
  },
  keywords: {
    es: ["csv", "json", "convertir", "tabla", "datos"],
    en: ["csv", "json", "convert", "table", "data"],
  },
  longDescription: {
    es: "Convierte CSV a JSON y JSON a CSV con un flujo bidireccional pensado para APIs, hojas de cálculo y migraciones de datos. Esta herramienta interpreta filas y columnas rápidamente para validar estructuras, limpiar datasets y exportar formatos compatibles sin enviar información a servidores.",
    en: "Convert CSV to JSON and JSON to CSV with a bidirectional workflow designed for APIs, spreadsheets, and data migrations. The tool parses rows and columns quickly so you can validate structures, clean datasets, and export compatible formats without sending data to servers.",
  },
  load: () => import("./CsvJsonTool"),
};
