"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { analyze } from "./logic";

export default function RegexExplainerTool() {
  const [pattern, setPattern] = useState("^(?<year>\\d{4})-(\\d{2})-(\\d{2})$");
  const [flags, setFlags] = useState("g");
  const [test, setTest] = useState("2025-04-23\n2026-01-01\nnot-a-date");

  const result = useMemo(() => analyze(pattern, flags, test), [pattern, flags, test]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 font-mono text-[13px]">
        <span className="text-muted-foreground">/</span>
        <Input
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          className="h-9 min-w-[240px] flex-1 font-mono text-[13px]"
          placeholder="pattern"
        />
        <span className="text-muted-foreground">/</span>
        <Input
          value={flags}
          onChange={(e) => setFlags(e.target.value.replace(/[^gimsuyd]/g, ""))}
          className="h-9 w-24 font-mono text-[13px]"
          placeholder="flags"
        />
      </div>

      {!result.valid && result.error ? (
        <div className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
          {result.error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">Tokens</label>
          <div className="flex flex-col gap-1 rounded-md border border-border-strong bg-background/60 p-2 max-h-[360px] overflow-auto">
            {result.tokens.length === 0 ? (
              <span className="text-[12px] text-muted-foreground">—</span>
            ) : (
              result.tokens.map((t) => (
                <div
                  key={t.start}
                  className="flex items-start gap-3 border-b border-border/40 py-1 last:border-b-0"
                >
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[12px] text-brand">
                    {t.raw}
                  </code>
                  <span className="text-[12.5px] text-foreground">{t.explanation}</span>
                </div>
              ))
            )}
          </div>

          {result.flags.length > 0 && (
            <>
              <label className="text-sm font-medium text-muted-foreground mt-2">Flags</label>
              <div className="flex flex-col gap-1 rounded-md border border-border-strong bg-background/60 p-2">
                {result.flags.map((f) => (
                  <div key={f.flag} className="flex items-center gap-2 text-[12.5px]">
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-brand">
                      {f.flag}
                    </code>
                    <span>{f.explanation}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">Test string</label>
          <Textarea
            value={test}
            onChange={(e) => setTest(e.target.value)}
            className="min-h-[180px] font-mono text-[13px]"
          />
          <label className="text-sm font-medium text-muted-foreground">
            Matches{" "}
            {result.matches ? (
              <span className="font-mono text-[11px] text-muted-foreground">
                ({result.matches.length})
              </span>
            ) : null}
          </label>
          <div className="flex flex-col gap-1 rounded-md border border-border-strong bg-background/60 p-2 min-h-[120px]">
            {result.matches && result.matches.length > 0 ? (
              result.matches.map((m) => (
                <code
                  key={m}
                  className="rounded bg-brand/10 px-1.5 py-0.5 font-mono text-[12.5px] text-brand"
                >
                  {m || "(empty match)"}
                </code>
              ))
            ) : (
              <span className="text-[12px] text-muted-foreground">no matches</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
