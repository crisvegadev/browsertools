export function ToolsGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={`skeleton-${i}`}
          className="h-[280px] animate-pulse rounded-lg border border-border bg-muted/40"
        />
      ))}
    </div>
  );
}
