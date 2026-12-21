"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, RotateCw, AlertTriangle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/Button";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[browsertools] client error:", error);
    }
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="orb-brand left-1/2 top-1/4 size-[480px] -translate-x-1/2" />
        <div className="bg-grid absolute inset-0 opacity-40" />
      </div>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="flex max-w-md flex-col items-center gap-5 text-center">
          <span className="flex size-16 items-center justify-center rounded-full border border-danger/40 bg-danger/10 text-danger">
            <AlertTriangle className="size-7" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
          {error.digest ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              {t("digest")}: {error.digest}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Button variant="brand" size="lg" onClick={reset} className="gap-2">
              <RotateCw />
              {t("retry")}
            </Button>
            <Link href="/">
              <Button variant="ghost" size="lg" className="gap-2">
                <ArrowLeft />
                {t("home")}
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
