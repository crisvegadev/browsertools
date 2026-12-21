"use client";

import { useEffect, useDeferredValue, useMemo, useRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { highlightJsonToHtml } from "@/tools/shared/jsonHighlight";

type JsonCodeInputProps = {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  invalid?: boolean;
  readOnly?: boolean;
  onKeyDown?: TextareaHTMLAttributes<HTMLTextAreaElement>["onKeyDown"];
};

function countLines(value: string): number {
  if (!value) return 1;
  return value.split("\n").length;
}

export function JsonCodeInput({
  value,
  onChange,
  placeholder,
  className,
  invalid,
  readOnly = false,
  onKeyDown,
}: JsonCodeInputProps) {
  // Highlighting and the gutter are derived work: they read the deferred value so a
  // keystroke never pays for a full parse/regex pass plus gutter rebuild inline. The
  // textarea below stays on the immediate `value`, so typing is never delayed and the
  // derivation always converges to the final text within one deferred render.
  const deferred = useDeferredValue(value);
  const lineCount = useMemo(() => countLines(deferred), [deferred]);
  const highlighted = useMemo(() => highlightJsonToHtml(deferred), [deferred]);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const codeRef = useRef<HTMLPreElement | null>(null);

  const syncScroll = (target: HTMLTextAreaElement) => {
    if (gutterRef.current) gutterRef.current.scrollTop = target.scrollTop;
    if (codeRef.current) {
      codeRef.current.scrollTop = target.scrollTop;
      codeRef.current.scrollLeft = target.scrollLeft;
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Browsers do not fire `scroll` on textareas when the scroll is caused by
  // caret/selection movement (drag-select, arrow keys, focus jumps), so the
  // `onScroll` sync alone lets the highlighted <pre> drift out of view. While
  // focused, drive the sync from a rAF loop that compares against the real
  // applied offsets — never against shadow state — so a write clamped by a
  // not-yet-rendered <pre> (deferred highlight) is retried on a later frame
  // until it converges.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    let raf = 0;

    const tick = () => {
      const pre = codeRef.current;
      if (pre && (pre.scrollTop !== el.scrollTop || pre.scrollLeft !== el.scrollLeft)) {
        pre.scrollTop = el.scrollTop;
        pre.scrollLeft = el.scrollLeft;
      }
      const gutter = gutterRef.current;
      if (gutter) {
        const max = Math.max(0, gutter.scrollHeight - gutter.clientHeight);
        const target = Math.min(el.scrollTop, max);
        if (gutter.scrollTop !== target) gutter.scrollTop = target;
      }
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(tick);
    };
    const stop = () => cancelAnimationFrame(raf);

    el.addEventListener("focus", start);
    el.addEventListener("blur", stop);
    return () => {
      stop();
      el.removeEventListener("focus", start);
      el.removeEventListener("blur", stop);
    };
  }, []);


  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-[10px] border bg-card/60",
        "border-border-strong",
        "transition-[border-color,box-shadow]",
        "focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/25",
        invalid && "border-danger/60 focus-within:border-danger focus-within:ring-danger/25",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          ref={gutterRef}
          className="absolute inset-y-0 left-0 w-10 overflow-hidden border-r border-border/70 bg-background/30 text-right font-mono text-[11px] leading-relaxed text-muted-foreground/70"
          aria-hidden
        >
          <div className="px-1.5 py-3">
            {Array.from({ length: lineCount }, (_, index) => (
              <div key={`line-${index}`} className="h-[1.45rem]">
                {index + 1}
              </div>
            ))}
          </div>
        </div>
        <pre
          ref={codeRef}
          className="m-0 h-full overflow-y-scroll overflow-x-hidden whitespace-pre-wrap px-3.5 py-3 pl-12 font-mono text-[13px] leading-relaxed [&_*]:select-text"
          dangerouslySetInnerHTML={{ __html: highlighted || "&nbsp;" }}
          aria-hidden
        />
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={(e) => syncScroll(e.currentTarget)}
        placeholder={placeholder}
        readOnly={readOnly}
        spellCheck={false}
        className={cn(
          "relative z-10 h-full min-h-[160px] w-full resize-none overflow-y-scroll bg-transparent px-3.5 py-3 pl-12 font-mono text-[13px] leading-relaxed",
          // selection:text-transparent is required: without an explicit ::selection color, the
          // browser paints the selected glyphs with its default color, revealing the
          // textarea text "ghost" on top of the syntax-highlighted <pre> layer behind.
          "text-transparent caret-foreground selection:bg-brand/25 selection:text-transparent",
          "outline-none placeholder:text-transparent",
        )}
      />
    </div>
  );
}
