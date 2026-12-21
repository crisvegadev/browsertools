"use client";

import { Github, Menu } from "lucide-react";
import { Suspense, lazy } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "./ui/Logo";
import { Button } from "./ui/Button";
import { REPO_URL } from "@/lib/links";
import { cn } from "@/lib/cn";

const ThemeToggle = lazy(() =>
  import("./ThemeToggle").then((m) => ({ default: m.ThemeToggle }))
);
const LocaleToggle = lazy(() =>
  import("./LocaleToggle").then((m) => ({ default: m.LocaleToggle }))
);

export function SiteHeader({
  onMenuClick,
  showMenu = false,
}: {
  onMenuClick?: () => void;
  showMenu?: boolean;
}) {
  const tNav = useTranslations("nav");

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60"
    >
      <div
        className={cn(
          "mx-auto flex h-14 w-full items-center gap-3 px-4",
          // Tool pages span the full width so the logo lines up with the sidebar.
          showMenu ? "max-w-none" : "max-w-[1400px] md:px-6",
        )}
      >
        {showMenu && (
          <Button
            variant="ghost"
            size="iconSm"
            aria-label={tNav("menu")}
            onClick={onMenuClick}
            className="lg:hidden"
          >
            <Menu />
          </Button>
        )}

        <Link
          href="/"
          aria-label="browsertools.dev"
          className="flex items-center rounded-md focus-ring"
        >
          <Logo size={26} />
        </Link>

        <div className="ml-auto flex items-center gap-1">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={tNav("sourceCode")}
            title={tNav("sourceCode")}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-ring [&_svg]:size-4"
          >
            <Github />
          </a>
          <Suspense fallback={null}>
            <LocaleToggle />
          </Suspense>
          <Suspense fallback={null}>
            <ThemeToggle />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
