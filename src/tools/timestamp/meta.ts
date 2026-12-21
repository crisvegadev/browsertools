import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "timestamp-converter",
  id: "timestamp",
  category: "formatters",
  icon: "TS",
  name: { es: "Conversor de Timestamp", en: "Timestamp Converter" },
  shortName: { es: "Timestamp", en: "Timestamp" },
  description: {
    es: "Convierte entre Unix timestamp y fecha humana (ISO, UTC, local) al instante.",
    en: "Convert between Unix timestamp and human-readable date (ISO, UTC, local) instantly.",
  },
  keywords: {
    es: ["timestamp", "unix", "epoch", "fecha", "iso", "utc", "convertir"],
    en: ["timestamp", "unix", "epoch", "date", "iso", "utc", "convert"],
  },
  longDescription: {
    es: "Convierte Unix timestamp (epoch) a fecha legible y viceversa para depurar logs, eventos y APIs con precisión. El conversor muestra formatos ISO, UTC y hora local para evitar confusiones de zona horaria al trabajar con sistemas distribuidos.",
    en: "Convert Unix timestamps (epoch) to human-readable dates and back for accurate debugging of logs, events, and APIs. The converter displays ISO, UTC, and local time formats to prevent timezone confusion in distributed systems.",
  },
  load: () => import("./TimestampTool"),
};
