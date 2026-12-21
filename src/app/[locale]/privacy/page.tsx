import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnalyticsOptOut } from "@/components/AnalyticsOptOut";
import { DocShell } from "@/components/DocShell";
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
  const t = await getTranslations({ locale, namespace: "privacy" });
  const title = t("title");
  const description = t("lede");
  const canonicalPath = locale === "es" ? "/es/privacy" : "/privacy";
  const ogImage = absoluteUrl(DEFAULT_OG_IMAGE_PATH);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates("/privacy"),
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

export default async function PrivacyPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const processing = t.raw("processing") as string[];

  const updated = new Date("2026-12-21").toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <DocShell path="privacy">
      <header className="space-y-3">
        <h1 className="font-mono text-[clamp(1.8rem,4vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.02em]">
          <span className="text-brand">$</span> cat{" "}
          <span className="text-foreground">privacy.md</span>
        </h1>
        <p className="text-balance text-[15px] leading-relaxed text-muted-foreground">
          {t("lede")}
        </p>
        <div className="font-mono text-[11.5px] text-muted-foreground/70">
          {t("updated")}: {updated}
        </div>
      </header>

      <Section title={t("dataTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("dataNone")}
        </p>
      </Section>

      <Section title={t("processingTitle")}>
        <ul className="space-y-2.5">
          {processing.map((line, idx) => (
            <li
              key={`processing-${idx}`}
              className="flex gap-3 text-[14.5px] leading-relaxed text-foreground/85"
            >
              <span className="shrink-0 font-mono text-brand">▸</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("cookiesTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("cookies")}
        </p>
      </Section>

      <Section title={t("analyticsTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("analytics")}
        </p>
        <AnalyticsOptOut />
      </Section>

      <Section title={t("thirdPartyTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("thirdParty")}
        </p>
      </Section>

      <Section title={t("rightsTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("rights")}
        </p>
      </Section>

      <Section title={t("changesTitle")}>
        <p className="text-[14.5px] leading-relaxed text-foreground/85">
          {t("changes")}
        </p>
      </Section>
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
