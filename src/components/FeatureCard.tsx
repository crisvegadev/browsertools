import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function FeatureCard({
  icon,
  title,
  description,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card/60 p-6 backdrop-blur-sm",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-14 size-32 rounded-full bg-brand/10 blur-3xl"
      />
      <div className="relative flex size-10 items-center justify-center rounded-[10px] border border-border-strong bg-gradient-to-br from-card to-muted text-brand [&_svg]:size-5">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
