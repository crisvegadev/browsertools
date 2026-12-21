import type { Locale } from "@/i18n/config";
import type { ToolMetaPublic } from "@/tools/types";

export type SeoSection = {
  heading: string;
  paragraphs: string[];
  /** Optional code sample shown after the paragraphs (input, output, etc.). */
  example?: { label: string; code: string }[];
};

export type SeoContentEntry = {
  /** Extra paragraph shown after the tool's longDescription. */
  intro: string;
  /** Hand-written guide sections (what it does, examples, pitfalls). */
  sections?: SeoSection[];
  howTo: { name: string; text: string }[];
  faq: { question: string; answer: string }[];
};

/** Heading of the visible HowTo list and name of the HowTo JSON-LD. */
export function howToTitle(locale: Locale, toolName: string): string {
  return locale === "es" ? `Cómo usar ${toolName}` : `How to use ${toolName}`;
}

export type BilingualSeoContent = Record<Locale, SeoContentEntry>;

/**
 * Builds per-tool SEO content from registry metadata for tools that do not ship
 * hand-written content. The exact same strings are used for the visible section
 * and the FAQ/HowTo JSON-LD, keeping the required 1:1 parity everywhere.
 */
export function buildGenericSeoContent(
  tool: ToolMetaPublic,
  locale: Locale,
): SeoContentEntry {
  if (locale === "es") {
    return {
      intro:
        "Todo corre localmente en tu navegador: tus datos se procesan en tu dispositivo y nunca se suben a ningún servidor. Sin cuentas, sin registros, sin tracking.",
      howTo: [
        { name: "Abrí la tool", text: `Entrá a ${tool.name.es} en browsertools.dev.` },
        { name: "Pegá tu entrada", text: "Pegá tus datos y elegí las opciones que necesites." },
        { name: "Copiá el resultado", text: "Inspeccioná el output y copialo en un click." },
      ],
      faq: [
        {
          question: `¿Para qué sirve ${tool.name.es}?`,
          answer: tool.description.es,
        },
        {
          question: "¿Es gratis y privada?",
          answer:
            "Sí. Las tools de browsertools.dev corren en tu navegador y no envían tu contenido a ningún backend.",
        },
      ],
    };
  }
  return {
    intro:
      "Everything runs locally in your browser: your data is processed on your device and never uploaded to any server. No accounts, no sign-ups, no tracking.",
    howTo: [
      { name: "Open the tool", text: `Go to ${tool.name.en} on browsertools.dev.` },
      { name: "Paste your input", text: "Paste your data and choose options if needed." },
      { name: "Copy the result", text: "Inspect the output and copy it in one click." },
    ],
    faq: [
      {
        question: `What is ${tool.name.en} used for?`,
        answer: tool.description.en,
      },
      {
        question: "Is this tool free and private?",
        answer:
          "Yes. browsertools.dev tools run in your browser and do not send your content to a backend.",
      },
    ],
  };
}

/** JSON-LD fragment builders shared by tool and category pages. */
export function breadcrumbJsonLd(entries: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.path,
    })),
  };
}
