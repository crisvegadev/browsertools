import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { tools } from "@/tools/registry";
import { toPublicList } from "@/tools/types";
import type { Locale } from "@/i18n/config";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/Button";
import { HeroSearch } from "@/components/HeroSearch";
import { TerminalWindow } from "@/components/TerminalWindow";
import { TerminalSkeleton } from "@/components/TerminalSkeleton";
import { ToolsPrefetch } from "@/components/ToolsPrefetch";
import { absoluteUrl, buildLanguageAlternates } from "@/lib/seo";

type LocaleParams = { locale: Locale };

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const [tSite, tHome] = await Promise.all([
    getTranslations({ locale, namespace: "site" }),
    getTranslations({ locale, namespace: "home" }),
  ]);
  const title = tSite("homeTitle");
  const canonicalPath = locale === "es" ? "/es" : "/";

  return {
    title: { absolute: title },
    description: tSite("homeDescription"),
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates("/"),
    },
    keywords: [
      "dev tools",
      "web developer tools",
      "base64 online",
      "jwt decoder",
      "json formatter",
      "regex tester",
      "uuid generator",
      "herramientas para desarrolladores",
    ],
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [tSite, tHome, tCat] = await Promise.all([
    getTranslations("site"),
    getTranslations("home"),
    getTranslations("categories"),
  ]);

  const totalTools = tools.length;
  const totalCategories = new Set(tools.map((t) => t.category)).size;
  const publicTools = toPublicList(tools);
  const encodersCount = publicTools.filter((t) => t.category === "encoders").length;
  const generatorsCount = publicTools.filter((t) => t.category === "generators").length;
  const formattersCount = publicTools.filter((t) => t.category === "formatters").length;
  const textCount = publicTools.filter((t) => t.category === "text").length;
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: tSite("name"),
    url: absoluteUrl("/"),
    description: tSite("description"),
    inLanguage: locale,
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Developer tools catalog",
    itemListElement: publicTools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name[locale],
      description: tool.description[locale],
      url: absoluteUrl(`/${tool.slug}`),
    })),
  };
  const websiteJsonLdSafe = JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c");
  const itemListJsonLdSafe = JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c");

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-tech-grid absolute inset-x-0 top-0 h-[680px] opacity-50" />
        <div
          className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(closest-side, hsl(var(--brand)/0.18), transparent 70%)",
            filter: "blur(8px)",
          }}
        />
      </div>

      <SiteHeader />
      <ToolsPrefetch slugs={publicTools.map((tool) => tool.slug)} />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative mx-auto w-full max-w-[1280px] px-4 pb-10 pt-10 md:px-6 md:pb-14 md:pt-16">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            {/* LEFT */}
            <div className="flex min-w-0 flex-col items-start gap-5 pt-2">
              <h1 className="animate-fade-in-up text-balance text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] [animation-delay:60ms] min-h-[6rem]">
                <span className="text-foreground">{tHome("titleLead")}</span>{" "}
                <span className="font-mono text-brand">
                  {tHome("titleAccent")}
                </span>{" "}
                <span className="text-foreground">{tHome("titleTrail")}</span>
              </h1>

              <p className="animate-fade-in-up max-w-xl text-balance text-[14.5px] leading-relaxed text-muted-foreground [animation-delay:140ms] min-h-[3rem]">
                {tHome("subtitle")}
              </p>

              <div className="animate-fade-in-up relative z-20 w-full [animation-delay:200ms]">
                <HeroSearch
                  tools={publicTools}
                  locale={locale}
                  placeholder={tHome("searchPlaceholder")}
                  emptyLabel={tHome("searchEmpty")}
                  viewLabel={tHome("searchEnter")}
                  kbdTip={tHome("searchNav")}
                />
              </div>

              <div className="animate-fade-in-up flex flex-wrap items-center gap-2 [animation-delay:260ms]">
                <Link href="/tools">
                  <Button variant="brand" size="md" className="gap-2 pr-3.5 font-mono text-[13px]">
                    {tHome("ctaPrimary")}
                    <ArrowRight />
                  </Button>
                </Link>
              </div>

              {/* spec-sheet */}
              <dl className="mt-4 grid w-full max-w-md grid-cols-4 gap-x-4 gap-y-2 border-t border-border pt-4 font-mono text-[11px]">
                {[
                  { k: totalTools.toString(), v: tHome("stats.tools") },
                  { k: totalCategories.toString(), v: tHome("stats.categories") },
                  { k: "0", v: tHome("stats.tracking") },
                  { k: "0", v: tHome("stats.dependencies") },
                ].map((s) => (
                  <div key={s.v} className="flex flex-col gap-0.5">
                    <dt className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {s.v}
                    </dt>
                    <dd className="tabular-nums text-brand">{s.k}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* RIGHT — terminal */}
            <div className="animate-fade-in-up relative min-w-0 [animation-delay:180ms]">
              <Suspense fallback={<TerminalSkeleton />}>
                <TerminalWindow tools={publicTools} locale={locale} />
              </Suspense>
            </div>
          </div>
        </section>

        {/* MANIFESTO — replaces Bento */}
        <section
          id="why"
          className="mx-auto w-full max-w-[1280px] scroll-mt-20 px-4 py-20 md:px-6 md:py-24"
        >
          <div className="grid items-start gap-10 lg:grid-cols-[260px_1fr] lg:gap-16">
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand">
                {"//"} {tHome("featuresTitle")}
              </span>
              <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-tight tracking-[-0.02em]">
                {tHome("featuresSubtitle")}
              </h2>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
                {[
                  { k: "local", t: tHome("features.client"), d: tHome("features.clientDesc") },
                  { k: "fast", t: tHome("features.open"), d: tHome("features.openDesc") },
                  { k: "free", t: tHome("features.free"), d: tHome("features.freeDesc") },
                  { k: "nolock", t: tHome("features.noLock"), d: tHome("features.noLockDesc") },
                  { k: "offline", t: tHome("features.offline"), d: tHome("features.offlineDesc") },
                  { k: "kbd", t: tHome("features.kbd"), d: tHome("features.kbdDesc") },
                ].map((f) => (
                <li key={f.k} className="group relative bg-background p-5 transition-colors hover:bg-muted/40">
                  <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                    <span className="text-brand">[{f.k}]</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <h3 className="text-[14px] font-semibold tracking-tight">{f.t}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                    {f.d}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* TOOLS INVENTORY */}
        <section
          id="tools"
          className="mx-auto w-full max-w-[1280px] scroll-mt-20 px-4 py-8 md:px-6 md:py-12"
        >
          <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand">
                {"//"} {tHome("inventoryTitle")}
              </span>
              <h2 className="text-[clamp(1.5rem,2.8vw,2rem)] font-bold tracking-[-0.02em]">
                {tHome("inventorySubtitle")}
              </h2>
              <p className="text-[14px] leading-relaxed text-muted-foreground">
                {tHome("inventoryDescription")}
              </p>
            </div>
            <Link href="/tools">
              <Button variant="brand" size="md" className="gap-2 font-mono text-[13px]">
                {tHome("exploreAll")}
                <ArrowRight />
              </Button>
            </Link>
          </header>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: totalTools.toString(), label: tHome("stats.tools") },
              { value: totalCategories.toString(), label: tHome("stats.categories") },
              { value: "0", label: tHome("stats.tracking") },
              { value: "0", label: tHome("stats.dependencies") },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-md border border-border bg-card/40 px-4 py-4 backdrop-blur-sm"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </p>
                <p className="mt-2 font-mono text-2xl text-brand tabular-nums">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-mono text-muted-foreground">
            <Link href="/category/encoders" className="rounded border border-border px-2 py-1 hover:text-brand">{tCat("encoders")}: {encodersCount}</Link>
            <Link href="/category/generators" className="rounded border border-border px-2 py-1 hover:text-brand">{tCat("generators")}: {generatorsCount}</Link>
            <Link href="/category/formatters" className="rounded border border-border px-2 py-1 hover:text-brand">{tCat("formatters")}: {formattersCount}</Link>
            <Link href="/category/text" className="rounded border border-border px-2 py-1 hover:text-brand">{tCat("text")}: {textCount}</Link>
          </div>
        </section>

      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: websiteJsonLdSafe }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: itemListJsonLdSafe }}
      />
      <SiteFooter />
    </div>
  );
}
