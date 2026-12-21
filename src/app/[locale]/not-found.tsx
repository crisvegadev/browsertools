import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, Compass, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/Button";
import { tools } from "@/tools/registry";
import type { Locale } from "@/i18n/config";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function NotFound() {
  const t = await getTranslations("404");
  const locale = (await getLocale()) as Locale;
  const popular = tools.slice(0, 6);

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="orb-brand left-1/2 top-1/4 size-[480px] -translate-x-1/2" />
        <div className="bg-grid absolute inset-0 opacity-40" />
      </div>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="flex w-full max-w-2xl flex-col items-center gap-6 text-center">
          <span className="text-[96px] font-bold leading-none tracking-[-0.04em] text-gradient-brand">
            404
          </span>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="max-w-md text-sm text-muted-foreground">{t("description")}</p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/">
              <Button variant="brand" size="lg" className="gap-2">
                <ArrowLeft />
                {t("cta")}
              </Button>
            </Link>
            <Link href="/tools">
              <Button variant="ghost" size="lg" className="gap-2">
                <Compass />
                {t("browseCta")}
              </Button>
            </Link>
          </div>

          <p className="inline-flex items-center gap-2 text-[11px] text-muted-foreground">
            <Search className="size-3" />
            {t("searchHint")}
          </p>

          <div className="mt-6 w-full">
            <p className="mb-3 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              {t("suggestions")}
            </p>
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {popular.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="group flex items-center gap-2 rounded-lg border border-border-strong bg-background/60 px-3 py-2 text-left text-sm transition-colors hover:border-brand/50 hover:bg-muted"
                >
                  <span className="text-base leading-none">{tool.icon}</span>
                  <span className="truncate font-medium text-foreground group-hover:text-brand">
                    {tool.shortName[locale] ?? tool.name[locale]}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
