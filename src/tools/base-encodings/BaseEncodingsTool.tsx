"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { BASE_KINDS, type BaseKind, decode, encode } from "./logic";

type Mode = "encode" | "decode";

export default function BaseEncodingsTool() {
  const [kind, setKind] = useState<BaseKind>("base58");
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState("hello world");

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      return {
        output: mode === "encode" ? encode(kind, input) : decode(kind, input),
        error: "",
      };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : "Failed" };
    }
  }, [input, kind, mode]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
          {(["encode", "decode"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                mode === m
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="inline-flex flex-wrap rounded-md border border-border-strong bg-background/60 p-0.5">
          {BASE_KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              onClick={() => setKind(k.value)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                kind === k.value
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">
            {mode === "encode" ? "Plain text" : `${kind} input`}
          </label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[260px] font-mono text-[13px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">
              {mode === "encode" ? `${kind} output` : "Decoded"}
            </label>
            {output && <CopyButton value={output} />}
          </div>
          {error ? (
            <div className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </div>
          ) : null}
          <Textarea
            value={output}
            readOnly
            placeholder="—"
            className="min-h-[260px] font-mono text-[13px]"
          />
        </div>
      </div>
    </div>
  );
}
