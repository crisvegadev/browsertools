import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { GlobalNavHotkeys } from "@/components/GlobalNavHotkeys";
import { GlobalCommandPalette } from "@/components/GlobalCommandPalette";
import { Providers } from "@/components/Providers";
import { PwaRegister } from "@/components/PwaRegister";
import { tools } from "@/tools/registry";
import { toPublicList } from "@/tools/types";
import {
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_OG_IMAGE_WIDTH,
  absoluteUrl,
  buildLanguageAlternates,
} from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
  preload: true,
});

const jetMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  preload: true,
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site");
  const locale = await getLocale();
  const title = `${t("tagline")}`;
  const description = t("description");
  const ogImage = absoluteUrl(DEFAULT_OG_IMAGE_PATH);
  const ogLocale = locale === "es" ? "es_ES" : "en_US";
  const ogAltLocale = locale === "es" ? "en_US" : "es_ES";

  return {
    metadataBase: new URL(absoluteUrl("/")),
    title: {
      default: title,
      template: `%s · ${t("name")}`,
    },
    description,
    applicationName: t("name"),
    category: "Developer tools",
    authors: [{ name: "crisvegadev", url: "https://crisvega.dev" }],
    creator: "crisvegadev",
    publisher: "crisvegadev",
    keywords: [
      "developer tools",
      "online tools",
      "privacy-first tools",
      "base64 decoder",
      "jwt decoder",
      "json formatter",
      "hash generator",
    ],
    alternates: {
      canonical: locale === "es" ? "/es" : "/",
      languages: buildLanguageAlternates("/"),
    },
    openGraph: {
      type: "website",
      siteName: t("name"),
      title,
      description,
      url: absoluteUrl(locale === "es" ? "/es" : "/"),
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
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    referrer: "origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    icons: {
      icon: [
        { url: "/favicon.png", type: "image/png", sizes: "64x64" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/manifest.webmanifest",
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  const catalog = toPublicList(tools);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${jetMono.variable}`}
    >
      <head>
        <Script
          defer
          src="https://analytics.crisvega.dev/script.js"
          data-website-id="5bf4d3ad-1db2-4bc9-a914-bbeff9acd387"
          data-domains="browsertools.dev,www.browsertools.dev"
          data-exclude-search="true"
          data-exclude-hash="true"
          data-do-not-track="true"
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>
          <PwaRegister />
          <NextIntlClientProvider locale={locale} messages={messages}>
            <GlobalNavHotkeys />
            <GlobalCommandPalette tools={catalog} />
            {children}
          </NextIntlClientProvider>
        </Providers>
      </body>
    </html>
  );
}
