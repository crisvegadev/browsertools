import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { DocShell } from "@/components/DocShell";
import type { Locale } from "@/i18n/config";
import { SUGGEST_TOOL_URL } from "@/lib/links";
import {
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_OG_IMAGE_WIDTH,
  absoluteUrl,
  buildLanguageAlternates,
} from "@/lib/seo";
import { CHANGELOG, CHANGELOG_COPY } from "./entries";

type LocaleParams = { locale: Locale };

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const { title, lede: description } = CHANGELOG_COPY[locale];
  const canonicalPath = locale === "es" ? "/es/changelog" : "/changelog";
  const ogImage = absoluteUrl(DEFAULT_OG_IMAGE_PATH);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: buildLanguageAlternates("/changelog"),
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

function formatDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const copy = CHANGELOG_COPY[locale];

  return (
    <DocShell path="changelog">
      <header className="space-y-3">
        <h1 className="font-mono text-[clamp(1.8rem,4vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.02em]">
          <span className="text-brand">$</span> git log{" "}
          <span className="text-foreground">--oneline</span>
        </h1>
        <p className="text-balance text-[15px] leading-relaxed text-muted-foreground">
          {copy.lede}
        </p>
        <a
          href={SUGGEST_TOOL_URL}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-block font-mono text-[13px] text-brand hover:underline"
        >
          {copy.suggest} →
        </a>
      </header>

      <ol className="mt-10 space-y-8 border-l border-border/60 pl-6">
        {CHANGELOG.map((entry) => (
          <li key={entry.date} className="relative">
            <span className="absolute -left-[29px] top-1.5 size-2.5 rounded-full bg-brand" />
            <time
              dateTime={entry.date}
              className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground"
            >
              {formatDate(entry.date, locale)}
            </time>
            <ul className="mt-3 space-y-2">
              {entry.items.map((item) => (
                <li
                  key={item.en}
                  className="flex gap-3 text-[14.5px] leading-relaxed text-foreground/85"
                >
                  <span className="shrink-0 font-mono text-brand">▸</span>
                  <span>{item[locale]}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </DocShell>
  );
}
