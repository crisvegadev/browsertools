"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, checked, ...props }, ref) => {
    const reactId = React.useId();
    const inputId = id ?? reactId;
    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex cursor-pointer select-none items-center gap-2 text-[13px] text-foreground",
          props.disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden
            className={cn(
              "size-4 rounded-[5px] border border-border-strong bg-card/50 transition-colors",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-ring/60",
              "peer-checked:border-brand peer-checked:bg-brand",
            )}
          />
          <Check
            aria-hidden
            className={cn(
              "pointer-events-none absolute size-3 text-brand-foreground opacity-0 transition-opacity",
              checked && "opacity-100",
            )}
            strokeWidth={3}
          />
        </span>
        {label !== undefined && <span>{label}</span>}
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";
