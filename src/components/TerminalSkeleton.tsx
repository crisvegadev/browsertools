export function TerminalSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border border-border-strong/60 bg-[hsl(220_12%_5%)] shadow-[0_30px_80px_-30px_hsl(var(--brand)/0.25),0_0_0_1px_hsl(var(--border-strong)/0.5)]">
      <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-[11px] text-white/40">
          ~/browsertools — zsh
        </span>
      </div>
      <div className="max-h-[440px] overflow-auto px-4 py-3">
        <div className="h-6 w-32 animate-pulse rounded bg-white/10" />
        <div className="mt-2 space-y-2">
            {[...Array(8)].map((_, i) => (
              <div key={`term-skel-${i}`} className="h-5 w-full animate-pulse rounded bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
