import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "cron-parser",
  id: "cron-parser",
  category: "text",
  icon: "⏰",
  name: {
    es: "Analizador de Cron",
    en: "Cron Expression Parser",
  },
  shortName: {
    es: "Cron",
    en: "Cron",
  },
  description: {
    es: "Analiza y explica expresiones cron, 100% en tu navegador.",
    en: "Parse and explain cron expressions, 100% in your browser.",
  },
  keywords: {
    es: ["cron", "scheduler", "crontab", "expresión"],
    en: ["cron", "scheduler", "crontab", "expression"],
  },
  longDescription: {
    es: "Las expresiones cron definen tareas programadas en servidores Unix y plataformas como GitHub Actions, Kubernetes o Vercel. Tienen 5 campos: minuto, hora, día del mes, mes y día de la semana (ej: \"0 */2 * * *\" = cada 2 horas). Esta herramienta traduce la expresión a lenguaje natural y te muestra las próximas ejecuciones para evitar sorpresas en producción.",
    en: "Cron expressions define scheduled tasks on Unix servers and platforms like GitHub Actions, Kubernetes or Vercel. They have 5 fields: minute, hour, day of month, month and day of week (e.g. \"0 */2 * * *\" = every 2 hours). This tool translates the expression into plain English and shows the next runs so you don't get surprised in production.",
  },
  load: () => import("./CronParserTool"),
};
