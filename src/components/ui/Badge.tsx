import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border font-medium tracking-tight no-select [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-border-strong bg-muted/50 text-foreground",
        outline: "border-border-strong bg-transparent text-muted-foreground",
        brand:
          "border-brand/30 bg-brand/10 text-brand dark:text-brand-glow",
        success: "border-success/30 bg-success/10 text-success",
        danger: "border-danger/30 bg-danger/10 text-danger",
        subtle: "border-border/60 bg-subtle text-muted-foreground",
      },
      size: {
        sm: "h-5 px-2 text-[10.5px]",
        md: "h-6 px-2.5 text-[11.5px]",
        lg: "h-7 px-3 text-xs",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Badge.displayName = "Badge";
