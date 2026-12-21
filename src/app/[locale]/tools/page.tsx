import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ToolsExplorer } from "@/components/ToolsExplorer";
import { tools } from "@/tools/registry";
import { toPublicList, type ToolCategory } from "@/tools/types";
import { absoluteUrl, buildLanguageAlternates } from "@/lib/seo";

type Params = { locale: Locale };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const tHome = await getTranslations({ locale, namespace: "home" });
  const title = tHome("toolsTitle");
  const description = tHome("toolsSubtitle");
  const canonicalPath = locale === "es" ? "/es/tools" : "/tools";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates("/tools"),
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: absoluteUrl(canonicalPath),
    },
  };
}

export default async function ToolsPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [tHome, tCat] = await Promise.all([
    getTranslations("home"),
    getTranslations("categories"),
  ]);
  const publicTools = toPublicList(tools);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-tech-grid absolute inset-x-0 top-0 h-[680px] opacity-50" />
      </div>

      <SiteHeader />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-10 md:px-6 md:py-14">
        <header className="mb-8 space-y-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand">
            {"//"} {tHome("toolsTitle")}
          </span>
          <h1 className="text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-tight tracking-[-0.02em]">
            {tHome("toolsSubtitle")}
          </h1>
          <p className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
            {tHome("inventoryDescription")}
          </p>
        </header>

        <ToolsExplorer
          tools={publicTools}
          locale={locale}
          labels={{
            all: tHome("allCategory"),
            categories: {
              encoders: tCat("encoders"),
              generators: tCat("generators"),
              formatters: tCat("formatters"),
              text: tCat("text"),
            } as Record<ToolCategory, string>,
            searchPlaceholder: tHome("searchPlaceholder"),
            empty: tHome("searchEmpty"),
            resultsSingle: tHome("resultSingular"),
            resultsPlural: tHome("resultPlural"),
          }}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
