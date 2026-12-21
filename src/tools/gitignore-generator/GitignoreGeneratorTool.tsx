"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { buildGitignore, groupByCategory } from "./logic";

const CATEGORY_LABELS: Record<string, string> = {
  language: "Languages",
  framework: "Frameworks",
  os: "Operating Systems",
  editor: "Editors",
  tool: "Tools",
};

const CATEGORY_ORDER = ["language", "framework", "os", "editor", "tool"];

export default function GitignoreGeneratorTool() {
  const groups = useMemo(() => groupByCategory(), []);
  const [selected, setSelected] = useState<Set<string>>(
    new Set(["node", "macos", "vscode", "env"]),
  );

  const output = useMemo(() => buildGitignore([...selected]), [selected]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clear = () => setSelected(new Set());

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-muted-foreground">
          {selected.size} selected
        </span>
        <button
          type="button"
          onClick={clear}
          className="text-[11px] text-muted-foreground hover:text-foreground"
        >
          clear
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3 max-h-[480px] overflow-auto rounded-md border border-border-strong bg-background/60 p-3">
          {CATEGORY_ORDER.map((cat) => {
            const items = groups[cat];
            if (!items) return null;
            return (
              <div key={cat} className="flex flex-col gap-1.5">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {CATEGORY_LABELS[cat] ?? cat}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((t) => {
                    const on = selected.has(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggle(t.id)}
                        className={`rounded-md border px-2 py-1 text-[12px] transition-colors ${
                          on
                            ? "border-brand/60 bg-brand/15 text-brand"
                            : "border-border-strong bg-background/60 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">.gitignore</label>
            {output && <CopyButton value={output} />}
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="— pick templates on the left —"
            className="min-h-[480px] font-mono text-[12.5px]"
          />
        </div>
      </div>
    </div>
  );
}
