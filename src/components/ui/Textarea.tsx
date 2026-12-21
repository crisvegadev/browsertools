import * as React from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  mono?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, mono = true, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-[10px] border bg-card/60 px-3.5 py-3 text-sm",
        "border-border-strong",
        "placeholder:text-muted-foreground/60 text-foreground outline-none",
        "transition-[border-color,box-shadow]",
        "focus:border-ring/60 focus:ring-2 focus:ring-ring/25",
        invalid &&
          "border-danger/60 focus:border-danger focus:ring-danger/25",
        mono && "font-mono text-[13px] leading-relaxed",
        "resize-y",
        className,
      )}
      spellCheck={false}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
