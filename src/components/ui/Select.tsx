"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, disabled, ...props }, ref) => {
    return (
      <div
        className={cn(
          "relative inline-flex h-9 items-center rounded-[10px] border border-border-strong bg-card/60 transition-[border-color,box-shadow]",
          "focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/25",
          disabled && "pointer-events-none opacity-60",
        )}
      >
        <select
          ref={ref}
          disabled={disabled}
          className={cn(
            "h-full w-full cursor-pointer appearance-none bg-transparent pl-3 pr-8 text-sm text-foreground outline-none",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
        />
      </div>
    );
  },
);
Select.displayName = "Select";
