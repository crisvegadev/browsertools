"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { Button } from "./ui/Button";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";

export function LocaleToggle() {
  const locale = useLocale() as Locale;
  const t = useTranslations("nav");

  const next: Locale = locale === "es" ? "en" : "es";

  function onClick() {
    const prefixRe = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);
    const withoutLocale = window.location.pathname.replace(prefixRe, "") || "/";
    const target =
      next === routing.defaultLocale
        ? withoutLocale
        : `/${next}${withoutLocale === "/" ? "" : withoutLocale}`;
    document.cookie = `NEXT_LOCALE=${next}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    window.location.assign(target + window.location.search + window.location.hash);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t("toggleLocale")}
      onClick={onClick}
      className="gap-1.5 px-2.5"
    >
      <Languages />
      <span className="text-[11px] font-semibold uppercase tracking-wider">
        {locale}
      </span>
    </Button>
  );
}
