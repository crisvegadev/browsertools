import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import { CircleHelp } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getTool, tools } from "@/tools/registry";
import { ToolSeoContent, getSeoContent } from "@/components/ToolSeoContent";
import { breadcrumbJsonLd, buildGenericSeoContent, howToTitle } from "@/tools/seo";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_OG_IMAGE_WIDTH,
  absoluteUrl,
  buildLanguageAlternates,
} from "@/lib/seo";
import { LoadExampleButton } from "@/components/LoadExampleButton";

type ToolParams = { locale: Locale; slug: string };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    tools.map((t) => ({ locale, slug: t.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ToolParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const tool = getTool(slug);
  if (!tool) return {};
  const title = tool.seoTitle?.[locale] ?? tool.name[locale];
  const description = tool.seoDescription?.[locale] ?? tool.description[locale];
  const basePath = `/${slug}`;
  const canonicalPath = locale === "es" ? `/es${basePath}` : basePath;
  const canonicalUrl = absoluteUrl(canonicalPath);
  const ogImage = absoluteUrl(DEFAULT_OG_IMAGE_PATH);
  const ogLocale = locale === "es" ? "es_ES" : "en_US";
  const ogAltLocale = locale === "es" ? "en_US" : "es_ES";

  return {
    title,
    description,
    keywords: tool.keywords[locale],
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates(basePath),
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonicalUrl,
      locale: ogLocale,
      alternateLocale: [ogAltLocale],
      images: [
        {
          url: ogImage,
          width: DEFAULT_OG_IMAGE_WIDTH,
          height: DEFAULT_OG_IMAGE_HEIGHT,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<ToolParams>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("common");
  const tool = getTool(slug);
  if (!tool) notFound();

  const ToolComponent = dynamic(tool.load);
    // Tools that opt out of the "Related tools" footer to maximize workspace.
    const HIDE_RELATED_TOOLS = new Set(["json-formatter"]);
    const relatedTools = HIDE_RELATED_TOOLS.has(tool.slug)
      ? []
      : tools
          .filter((t) => t.category === tool.category && t.slug !== tool.slug)
          .slice(0, 5);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name[locale],
    description: tool.description[locale],
    url: absoluteUrl(locale === "es" ? `/es/${tool.slug}` : `/${tool.slug}`),
    inLanguage: locale,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  // Escape `<` to prevent `</script>` breakout if metadata ever becomes dynamic.
  // Structured data must mirror the visible content 1:1; data without matching
  // visible content is discounted by search engines. Tools with hand-written
  // content use it; all others use the same registry-derived strings the
  // collapsed section renders.
  const seo = getSeoContent(tool.slug)?.[locale] ?? buildGenericSeoContent(tool, locale);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: seo.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: howToTitle(locale, tool.name[locale]),
    description: tool.longDescription?.[locale] || tool.description[locale],
    step: seo.howTo.map((step) => ({
      "@type": "HowToStep",
      name: step.name,
      text: step.text,
    })),
  };

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: tool.name[locale],
    url: absoluteUrl(locale === "es" ? `/es/${tool.slug}` : `/${tool.slug}`),
    description: tool.description[locale],
    inLanguage: locale,
    keywords: tool.keywords[locale].join(", "),
    isPartOf: {
      "@type": "WebSite",
      name: "browsertools.dev",
      url: absoluteUrl("/"),
    },
  };

  const toolBasePath = `/${tool.slug}`;
  const toolCanonical = absoluteUrl(locale === "es" ? `/es${toolBasePath}` : toolBasePath);
  const categoryBasePath = `/category/${tool.category}`;
  const categoryCanonical = absoluteUrl(locale === "es" ? `/es${categoryBasePath}` : categoryBasePath);
  const crumbsJsonLd = breadcrumbJsonLd([
    { name: "browsertools.dev", path: absoluteUrl(locale === "es" ? "/es" : "/") },
    { name: tool.category, path: categoryCanonical },
    { name: tool.name[locale], path: toolCanonical },
  ]);

  const jsonLdSafe = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
  const faqJsonLdSafe = JSON.stringify(faqJsonLd).replace(/</g, "\\u003c");
  const howToJsonLdSafe = JSON.stringify(howToJsonLd).replace(/</g, "\\u003c");
  const breadcrumbSafe = JSON.stringify(crumbsJsonLd).replace(/</g, "\\u003c");
  const webPageJsonLdSafe = JSON.stringify(webPageJsonLd).replace(/</g, "\\u003c");

  return (
    <article className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-[92rem] flex-col gap-3">
      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <Link href="/" className="text-muted-foreground/70 hover:text-foreground">
          ~
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <h1 className="text-foreground">{tool.name[locale]}</h1>
        {tool.hasExample ? <LoadExampleButton /> : null}
      </div>

      <section className="relative">
        <div className="relative">
          <ToolComponent />
          <details className="group absolute -bottom-10 right-3 z-10">
            <summary className="inline-flex size-9 list-none items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
              <CircleHelp className="size-4" />
              <span className="sr-only">{t("toolHelp.title")}</span>
            </summary>
            <div className="absolute bottom-12 right-0 w-80 max-w-[calc(100vw-2rem)] rounded-md border border-border bg-card/95 p-4 shadow-[0_24px_64px_-16px_hsl(240_10%_0%/0.4)] backdrop-blur-xl">
              <h2 className="text-base font-semibold tracking-tight sm:text-lg">{t("toolHelp.title")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {tool.longDescription?.[locale] || tool.description[locale]}
              </p>
            </div>
          </details>
        </div>
      </section>

      <ToolSeoContent tool={tool} locale={locale} />

      {relatedTools.length > 0 ? (
        <section className="mt-auto border-t border-border pt-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground">
            <span className="uppercase tracking-[0.14em] text-muted-foreground/80">
              Related tools:
            </span>
            {relatedTools.map((item, idx) => (
              <span key={item.slug} className="inline-flex items-center">
                {idx > 0 ? <span className="mr-2 text-muted-foreground/40">·</span> : null}
                <Link
                  href={`/${item.slug}`}
                  className="text-muted-foreground transition-colors hover:text-brand"
                >
                  {item.name[locale]}
                </Link>
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSafe }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: breadcrumbSafe }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLdSafe }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: howToJsonLdSafe }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: webPageJsonLdSafe }}
      />
    </article>
  );
}
