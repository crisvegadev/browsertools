"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, min = 0, max = 100, value, ...props }, ref) => {
    const v = Number(value ?? 0);
    const m = Number(min);
    const M = Number(max);
    const pct = M === m ? 0 : ((v - m) / (M - m)) * 100;
    return (
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        value={value}
        className={cn(
          "h-2 w-full cursor-pointer appearance-none rounded-full bg-muted outline-none",
          "[&::-webkit-slider-thumb]:appearance-none",
          "[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:rounded-full",
          "[&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-brand-foreground/20",
          "[&::-webkit-slider-thumb]:shadow-[0_1px_2px_0_hsl(var(--brand)/0.5),0_0_0_4px_hsl(var(--brand)/0.15)]",
          "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand",
          "focus-visible:ring-2 focus-visible:ring-ring/60",
          className,
        )}
        style={{
          background: `linear-gradient(to right, hsl(var(--brand)) 0%, hsl(var(--brand)) ${pct}%, hsl(var(--muted)) ${pct}%, hsl(var(--muted)) 100%)`,
        }}
        {...props}
      />
    );
  },
);
Slider.displayName = "Slider";
