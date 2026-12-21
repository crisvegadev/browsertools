import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function DocShell({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-tech-grid absolute inset-x-0 top-0 h-[420px] opacity-40" />
      </div>

      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 md:px-6 md:py-16">
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span className="text-muted-foreground/70">~</span>
            <span className="text-muted-foreground/40">/</span>
            <span className="text-foreground">{path}</span>
          </div>

          {children}
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
