import * as React from "react";
import { cn } from "@/lib/cn";

type Size = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: Size;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  invalid?: boolean;
}

const sizeMap: Record<Size, string> = {
  sm: "h-8 text-[13px]",
  md: "h-9 text-sm",
  lg: "h-11 text-[15px]",
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, size = "md", leading, trailing, invalid, disabled, ...props },
    ref,
  ) => {
    return (
      <div
        className={cn(
          "relative flex items-center rounded-[10px] border bg-card/60 transition-[border-color,box-shadow]",
          "border-border-strong",
          "focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/25",
          invalid &&
            "border-danger/60 focus-within:border-danger focus-within:ring-danger/25",
          disabled && "pointer-events-none opacity-60",
        )}
      >
        {leading && (
          <span className="pointer-events-none flex h-full items-center pl-3 text-muted-foreground [&_svg]:size-4">
            {leading}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full bg-transparent px-3 text-foreground placeholder:text-muted-foreground/70 outline-none",
            leading && "pl-2",
            trailing && "pr-2",
            sizeMap[size],
            className,
          )}
          disabled={disabled}
          {...props}
        />
        {trailing && (
          <span className="flex h-full items-center pr-2 text-muted-foreground">
            {trailing}
          </span>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";
