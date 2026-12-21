import * as React from "react";
import { cn } from "@/lib/cn";

export function LogoMark({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-[7px]",
        "bg-[conic-gradient(from_220deg_at_50%_50%,hsl(var(--brand))_0%,hsl(var(--accent))_40%,hsl(var(--brand-glow))_70%,hsl(var(--brand))_100%)]",
        "shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.25),0_2px_6px_-1px_hsl(var(--brand)/0.5)]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-[1.5px] rounded-[6px] bg-background/10 backdrop-blur-[1px]"
        aria-hidden
      />
      <svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox="0 0 24 24"
        fill="none"
        className="relative"
      >
        <path
          d="M6 5h7a4 4 0 0 1 3.2 6.4A4.5 4.5 0 0 1 13 19H6V5Z"
          stroke="white"
          strokeWidth="2.2"
          strokeLinejoin="round"
          fill="white"
          fillOpacity="0.95"
        />
      </svg>
    </span>
  );
}

export function Logo({
  size = 28,
  showWordmark = true,
  className,
}: {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark size={size} />
      {showWordmark && (
        <span className="flex items-baseline gap-0.5 text-[15px] font-semibold tracking-tight">
          <span className="text-foreground">browsertools</span>
          <span className="text-muted-foreground/70">.dev</span>
        </span>
      )}
    </span>
  );
}
