import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";
import { absoluteUrl, buildLanguageAlternates } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/tools/seo";
import { toPublicList, type ToolCategory } from "@/tools/types";
import { tools } from "@/tools/registry";

type Params = { locale: Locale; category: ToolCategory };

const categories: ToolCategory[] = ["encoders", "generators", "formatters", "text"];

const CATEGORY_SEO: Record<ToolCategory, Record<Locale, { title: string; description: string }>> = {
  formatters: {
    en: {
      title: "Code Formatters – JSON, SQL, YAML, XML",
      description:
        "Free online formatters and converters: JSON, SQL, YAML, XML and HTML formatters, curl to code, CSV to JSON, CSS minifier and more. 100% in your browser.",
    },
    es: {
      title: "Formateadores de código – JSON, SQL, YAML",
      description:
        "Formateadores y conversores gratis: JSON, SQL, YAML, XML y HTML, curl a código, CSV a JSON, minificador CSS y más. Todo corre en tu navegador.",
    },
  },
  encoders: {
    en: {
      title: "Encoders & Decoders – Base64, JWT, Base85",
      description:
        "Encode and decode online: Base64, URL, HTML entities, JWT, Base32, Base58 and Base85, plus HMAC and string escaping. Free and private, in your browser.",
    },
    es: {
      title: "Codificadores – Base64, JWT, URL y Base85",
      description:
        "Codifica y decodifica en línea: Base64, URL, entidades HTML, JWT, Base32, Base58 y Base85, además de HMAC y escape de cadenas. Gratis, en tu navegador.",
    },
  },
  generators: {
    en: {
      title: "Generators – UUID, Passwords, Hashes",
      description:
        "Dev generators: UUID and Nano ID, passwords, SHA-2 hashes, mock data, RSA and Ed25519 keypairs, QR codes, .gitignore and chmod values. In your browser.",
    },
    es: {
      title: "Generadores – UUID, contraseñas, hashes",
      description:
        "Generadores gratis para devs: UUID y Nano ID, contraseñas, hashes SHA-2, datos mock, pares de llaves, códigos QR, .gitignore y chmod. En tu navegador.",
    },
  },
  text: {
    en: {
      title: "Text Tools – Regex, Diff, Cron, Slugify",
      description:
        "Free text tools for developers: regex tester and explainer, text diff, cron parser, slugify, case converter, user agent parser and more. In your browser.",
    },
    es: {
      title: "Herramientas de texto – Regex, diff, cron",
      description:
        "Herramientas de texto gratis para devs: probador y explicador de regex, diff de texto, cron, slugify, conversor de mayúsculas, user agent y más.",
    },
  },
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    categories.map((category) => ({ locale, category }))
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, category } = await params;
  setRequestLocale(locale);
  if (!categories.includes(category)) return {};

  // Hand-written per category: the tool names people search for, kept
  // within ~60 chars (title + " · browsertools.dev") and ~155 chars.
  const { title, description } = CATEGORY_SEO[category][locale];
  const basePath = `/category/${category}`;
  const canonicalPath = locale === "es" ? `/es${basePath}` : basePath;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates(basePath),
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(canonicalPath),
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { locale, category } = await params;
  setRequestLocale(locale);

  if (!categories.includes(category)) notFound();

  const tCat = await getTranslations("categories");
  const categoryName = tCat(category);
  const publicTools = toPublicList(tools).filter((t) => t.category === category);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-12 md:px-6">
      <div className="mb-8 space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand">Category</p>
        <h1 className="text-3xl font-bold tracking-tight">{categoryName}</h1>
        <p className="text-sm text-muted-foreground">{publicTools.length} tools in this category.</p>
      </div>

      <ul className="divide-y divide-border rounded-md border border-border bg-card/40">
        {publicTools.map((tool) => (
          <li key={tool.slug}>
            <Link
              href={`/${tool.slug}`}
              className="block px-4 py-3 transition-colors hover:bg-muted/40"
            >
              <p className="font-mono text-[13px] font-semibold text-foreground">{tool.name[locale]}</p>
              <p className="mt-1 text-xs text-muted-foreground">{tool.description[locale]}</p>
            </Link>
          </li>
        ))}
      </ul>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "browsertools.dev", path: absoluteUrl(locale === "es" ? "/es" : "/") },
              {
                name: categoryName,
                path: absoluteUrl(locale === "es" ? `/es/category/${category}` : `/category/${category}`),
              },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
