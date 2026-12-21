import type { Locale } from "@/i18n/config";

type Text = Record<Locale, string>;

export interface ChangelogEntry {
  /** ISO date (YYYY-MM-DD) of the release. */
  date: string;
  items: Text[];
}

/** Newest first. Add an entry for each release that users can notice. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-21",
    items: [
      {
        es: "El código ahora es abierto (MIT): puedes comprobar en GitHub que nada sale de tu navegador.",
        en: "The code is now open source (MIT): you can check on GitHub that nothing leaves your browser.",
      },
      {
        es: "Las analíticas ya no registran parámetros de la URL, respetan Do Not Track y se pueden desactivar desde Privacidad.",
        en: "Analytics no longer record URL parameters, honor Do Not Track and can be turned off from Privacy.",
      },
      {
        es: "Nueva página de novedades y enlace para sugerir herramientas.",
        en: "New changelog page and a link to suggest tools.",
      },
      {
        es: "Generador de llaves rediseñado: opciones agrupadas y con nombre, par generado al abrir, botones para descargar cada llave y textos en español.",
        en: "Redesigned key pair generator: grouped, labeled options, a pair ready on load, download buttons for each key and translated copy.",
      },
    ],
  },
  {
    date: "2026-12-14",
    items: [
      {
        es: "Contenido de ayuda y títulos de búsqueda revisados para 15 herramientas, el inicio y las categorías.",
        en: "Reviewed help content and search titles for 15 tools, the home page and categories.",
      },
    ],
  },
  {
    date: "2026-11-04",
    items: [
      {
        es: "cURL to Code interpreta comandos reales y genera código que se puede ejecutar.",
        en: "cURL to Code parses real-world commands and emits runnable code.",
      },
      {
        es: "El resaltado de JSON ya no escapa dos veces los & en URLs.",
        en: "JSON highlighting no longer double-escapes & in URLs.",
      },
    ],
  },
  {
    date: "2026-10-29",
    items: [
      {
        es: "Correcciones en CSV ↔ JSON, conversor de bases, slugify, conversor de unidades, parser de .env y string escape.",
        en: "Fixes in CSV ↔ JSON, number base converter, slugify, unit converter, .env parser and string escape.",
      },
    ],
  },
  {
    date: "2026-09-08",
    items: [
      {
        es: "El formateador de JSON guarda snapshots con nombre y detecta caracteres invisibles copiados.",
        en: "The JSON formatter saves named snapshots and detects invisible copied characters.",
      },
      {
        es: "API Request Builder guarda colecciones de peticiones en tu navegador.",
        en: "API Request Builder saves request collections in your browser.",
      },
    ],
  },
  {
    date: "2026-09-03",
    items: [
      {
        es: "Mejoras de rendimiento: diff, editor de JSON y sincronización con la URL responden más rápido con entradas grandes.",
        en: "Performance: diff, the JSON editor and URL sync stay fast with large inputs.",
      },
      {
        es: "Correcciones en cron parser, CSS minifier, SQL formatter, HTML entities, Markdown y portapapeles.",
        en: "Fixes in the cron parser, CSS minifier, SQL formatter, HTML entities, Markdown and clipboard.",
      },
    ],
  },
  {
    date: "2026-04-24",
    items: [
      {
        es: "11 herramientas nuevas, modo inverso código → cURL y vista de imágenes en API Request Builder.",
        en: "11 new tools, a reverse code → cURL mode and inline images in API Request Builder.",
      },
    ],
  },
];

export const CHANGELOG_COPY: Record<Locale, { title: string; lede: string; suggest: string }> = {
  es: {
    title: "Novedades",
    lede: "Lo que cambió en browsertools.dev, de lo más reciente a lo más antiguo.",
    suggest: "¿Te falta una herramienta? Sugiérela en GitHub",
  },
  en: {
    title: "Changelog",
    lede: "What changed in browsertools.dev, newest first.",
    suggest: "Missing a tool? Suggest it on GitHub",
  },
};
