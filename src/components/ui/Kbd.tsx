import * as React from "react";
import { cn } from "@/lib/cn";

export function Kbd({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] border border-border-strong bg-card/80 px-1 font-sans text-[10.5px] font-medium text-muted-foreground shadow-[inset_0_-1px_0_0_hsl(var(--border-strong))]",
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}
