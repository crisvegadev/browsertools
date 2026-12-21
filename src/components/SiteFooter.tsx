import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "./ui/Logo";
import { REPO_URL, SUGGEST_TOOL_URL } from "@/lib/links";

export function SiteFooter() {
  const tNav = useTranslations("nav");
  const tFooter = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-background/60">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-center gap-3">
          <Logo size={26} />
          <span className="text-[12px] text-muted-foreground">
            {tFooter("privacyNote")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted-foreground">
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            {tNav("privacy")}
          </Link>
          <Link href="/about" className="transition-colors hover:text-foreground">
            {tNav("about")}
          </Link>
          <Link href="/changelog" className="transition-colors hover:text-foreground">
            {tNav("changelog")}
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-foreground"
          >
            {tNav("sourceCode")}
          </a>
          <a
            href={SUGGEST_TOOL_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="transition-colors hover:text-foreground"
          >
            {tNav("suggestTool")}
          </a>
          <span>© {year} browsertools.dev</span>
          <span>
            {tFooter("madeWith").replace(/crisvegadev$/, "")}
            <a
              href="https://crisvega.dev"
              target="_blank"
              rel="noreferrer noopener"
              className="font-mono text-foreground hover:text-brand hover:underline"
            >
              crisvegadev
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
