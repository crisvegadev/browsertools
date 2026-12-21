import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DocShell } from "@/components/DocShell";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import {
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_OG_IMAGE_WIDTH,
  absoluteUrl,
  buildLanguageAlternates,
} from "@/lib/seo";

type LocaleParams = { locale: Locale };

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const title = t("title");
  const description = t("lede");
  const canonicalPath = locale === "es" ? "/es/about" : "/about";
  const ogImage = absoluteUrl(DEFAULT_OG_IMAGE_PATH);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates("/about"),
    },
    openGraph: {
      type: "article",
      url: absoluteUrl(canonicalPath),
      title,
      description,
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
    robots: { index: true, follow: true },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const why = t.raw("why") as string[];
  const how = t.raw("how") as string[];

  return (
    <DocShell path="about">
      <header className="space-y-3">
        <h1 className="font-mono text-[clamp(1.8rem,4vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.02em]">
          <span className="text-brand">$</span> cat{" "}
          <span className="text-foreground">about.md</span>
        </h1>
        <p className="text-balance text-[15px] leading-relaxed text-muted-foreground">
          {t("lede")}
        </p>
      </header>

      <Section title={t("whyTitle")}>
        <ul className="space-y-2.5">
          {why.map((line, idx) => (
            <li
              key={`why-${idx}`}
              className="flex gap-3 text-[14.5px] leading-relaxed text-foreground/85"
            >
              <span className="shrink-0 font-mono text-brand">▸</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("howTitle")}>
        <ul className="space-y-2.5">
          {how.map((line, idx) => (
            <li
              key={`how-${idx}`}
              className="flex gap-3 text-[14.5px] leading-relaxed text-foreground/85"
            >
              <span className="shrink-0 font-mono text-brand">▸</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("trackingTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("tracking")}
        </p>
      </Section>

      <Section title={t("authorTitle")}>
        <div className="rounded border border-border/60 bg-muted/20 p-4 font-mono text-[13px]">
          <div className="text-foreground/90">{t("authorLine")}</div>
          <a
            href="https://crisvega.dev"
            target="_blank"
            rel="noreferrer noopener"
            className="mt-1 inline-flex items-center gap-1.5 text-brand hover:underline"
          >
            → {t("authorSite")}
          </a>
        </div>
      </Section>

      <Section title={t("thanksTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("thanks")}
        </p>
      </Section>

      <div className="pt-2">
        <Link
          href="/#tools"
          className="inline-flex items-center gap-1.5 rounded border border-border-strong/60 bg-muted/20 px-4 py-2 font-mono text-[13px] text-foreground transition-colors hover:border-brand/60 hover:text-brand"
        >
          {t("cta")}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </DocShell>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-mono text-[13px] text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}
