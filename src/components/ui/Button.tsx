import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-[10px] font-medium transition-[background,box-shadow,transform,color,border-color] duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50 select-none",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    "active:translate-y-px",
  ].join(" "),
  {
    variants: {
      variant: {
        brand: [
          "text-brand-foreground",
          "bg-gradient-to-b from-brand to-brand/90",
          "shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.2),0_1px_2px_0_hsl(var(--brand)/0.4),0_8px_24px_-8px_hsl(var(--brand)/0.6)]",
          "hover:brightness-[1.08]",
        ].join(" "),
        default: [
          "bg-foreground text-background",
          "shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.08),0_1px_2px_0_hsl(240_10%_0%/0.15)]",
          "hover:bg-foreground/90",
        ].join(" "),
        outline: [
          "border border-border-strong bg-card/40 text-foreground backdrop-blur-sm",
          "hover:border-border-strong hover:bg-muted/60",
        ].join(" "),
        ghost: "text-foreground hover:bg-muted",
        subtle:
          "bg-muted/60 text-foreground hover:bg-muted border border-border/50",
        danger:
          "bg-danger text-white hover:bg-danger/90 shadow-[0_1px_2px_0_hsl(var(--danger)/0.5)]",
        link: "text-brand underline-offset-4 hover:underline h-auto px-0",
      },
      size: {
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-4 text-sm",
        lg: "h-11 px-5 text-[15px]",
        xl: "h-12 px-6 text-base",
        icon: "h-9 w-9",
        iconSm: "h-8 w-8",
        iconLg: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
