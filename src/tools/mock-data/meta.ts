import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "mock-data",
  id: "mock-data",
  category: "generators",
  icon: "MCK",
  name: {
    es: "Generador de datos mock",
    en: "Mock data generator",
  },
  shortName: {
    es: "Mock Data",
    en: "Mock Data",
  },
  description: {
    es: "Genera datos de prueba reproducibles en JSON, CSV o SQL con campos configurables.",
    en: "Generate reproducible fake data as JSON, CSV, or SQL with configurable fields.",
  },
  keywords: {
    es: [
      "generador mock",
      "datos de prueba",
      "faker",
      "fixture",
      "seed",
      "csv",
      "sql insert",
      "generador de datos mock",
      "datos mock",
      "datos falsos",
      "alternativa a mockaroo",
    ],
    en: [
      "mock data",
      "fake data",
      "test fixture",
      "faker",
      "seeded",
      "csv generator",
      "sql insert generator",
      "mock data generator",
      "mock data set",
      "fake data generator",
      "mockaroo alternative",
    ],
  },
  longDescription: {
    es: "Crea conjuntos de datos realistas para pruebas definiendo columnas con tipos: UUID, nanoid, nombres, correos, teléfonos, lorem, enteros, flotantes, fechas, IPv4, URLs y más. Usa una semilla para resultados reproducibles y exporta como JSON, CSV o SQL INSERT listo para pegar.",
    en: "Create realistic test datasets by defining columns with types: UUID, nanoid, names, emails, phones, lorem, integers, floats, dates, IPv4, URLs, and more. Use a seed for reproducible output and export as JSON, CSV, or paste-ready SQL INSERT statements.",
  },
  seoTitle: {
    es: "Generador de datos mock – JSON, CSV, SQL",
    en: "Mock Data Generator – JSON, CSV & SQL",
  },
  seoDescription: {
    es: "Generador de datos mock gratis: define campos con tipo y obtén datos falsos reproducibles en JSON, CSV o SQL INSERT. Se genera en tu navegador, sin subir nada.",
    en: "Free mock data generator: define typed fields and get reproducible fake data as JSON, CSV or SQL INSERT. Generated in your browser, no sign-up, no upload.",
  },
  load: () => import("./MockDataTool"),
};
