"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { createUrlSyncer, readUrlParams } from "@/tools/shared/urlState";
import { listenGlobalToolCommand } from "@/tools/shared/commandBus";

interface Ops {
  trim: boolean;
  dropEmpty: boolean;
  dedupe: boolean;
  sort: "none" | "asc" | "desc";
  reverse: boolean;
  caseInsensitiveDedupe: boolean;
}

function process(input: string, o: Ops): string {
  let lines = input.split(/\r?\n/);
  if (o.trim) lines = lines.map((l) => l.trim());
  if (o.dropEmpty) lines = lines.filter((l) => l.length > 0);
  if (o.dedupe) {
    const seen = new Set<string>();
    lines = lines.filter((l) => {
      const k = o.caseInsensitiveDedupe ? l.toLowerCase() : l;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  if (o.sort !== "none") {
    lines = [...lines].sort((a, b) => a.localeCompare(b));
    if (o.sort === "desc") lines.reverse();
  }
  if (o.reverse) lines = [...lines].reverse();
  return lines.join("\n");
}

export default function TextLinesTool() {
  const [input, setInput] = useState("banana\napple\ncherry\napple\n\nBANANA\ndate");
  const hydratedFromUrl = useRef(false);
  const [ops, setOps] = useState<Ops>({
    trim: true,
    dropEmpty: true,
    dedupe: true,
    sort: "asc",
    reverse: false,
    caseInsensitiveDedupe: false,
  });

  const output = useMemo(() => process(input, ops), [input, ops]);

  useEffect(() => {
    const p = readUrlParams(["i", "tr", "de", "du", "so", "rv", "ci"]);
    if (p.i) setInput(p.i);
    setOps((prev) => ({
      trim: p.tr ? p.tr === "1" : prev.trim,
      dropEmpty: p.de ? p.de === "1" : prev.dropEmpty,
      dedupe: p.du ? p.du === "1" : prev.dedupe,
      sort: p.so === "none" || p.so === "asc" || p.so === "desc" ? p.so : prev.sort,
      reverse: p.rv ? p.rv === "1" : prev.reverse,
      caseInsensitiveDedupe: p.ci ? p.ci === "1" : prev.caseInsensitiveDedupe,
    }));
    hydratedFromUrl.current = true;
  }, []);

  const urlSync = useMemo(
    () => createUrlSyncer({ consumer: "text-lines", payloadParams: ["i"] }),
    [],
  );

  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    urlSync.sync({
      i: input || null,
      tr: ops.trim ? null : "0",
      de: ops.dropEmpty ? null : "0",
      du: ops.dedupe ? "1" : null,
      so: ops.sort === "asc" ? null : ops.sort,
      rv: ops.reverse ? "1" : null,
      ci: ops.caseInsensitiveDedupe ? "1" : null,
    });
    return () => urlSync.cancel();
  }, [input, ops, urlSync]);

  const inLines = input.split(/\r?\n/).length;
  const outLines = output ? output.split(/\r?\n/).length : 0;

  const toggle = <K extends keyof Ops>(k: K, v: Ops[K]) =>
    setOps((o) => ({ ...o, [k]: v }));

  const applyPreset = (preset: "clean" | "sort-unique" | "reverse-keep") => {
    if (preset === "clean") {
      setOps({
        trim: true,
        dropEmpty: true,
        dedupe: false,
        sort: "none",
        reverse: false,
        caseInsensitiveDedupe: false,
      });
    } else if (preset === "sort-unique") {
      setOps({
        trim: true,
        dropEmpty: true,
        dedupe: true,
        sort: "asc",
        reverse: false,
        caseInsensitiveDedupe: true,
      });
    } else {
      setOps({
        trim: false,
        dropEmpty: false,
        dedupe: false,
        sort: "none",
        reverse: true,
        caseInsensitiveDedupe: false,
      });
    }
  };

  const pipeline = [
    ops.trim ? "trim" : null,
    ops.dropEmpty ? "drop-empty" : null,
    ops.dedupe ? (ops.caseInsensitiveDedupe ? "dedupe-ci" : "dedupe") : null,
    ops.sort !== "none" ? `sort-${ops.sort}` : null,
    ops.reverse ? "reverse" : null,
  ]
    .filter(Boolean)
    .join(" -> ");

  const clearTool = () => setInput("");

  useEffect(() => {
    return listenGlobalToolCommand((command) => {
      if (command === "tool.clear") {
        clearTool();
      } else if (command === "tool.copy-output" && output) {
        safeCopyToClipboard(output);
      }
    });
  }, [output]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <span className="text-muted-foreground">
          <span className="text-brand">⟩</span> ops
        </span>
        {[
          { k: "trim" as const, label: "trim" },
          { k: "dropEmpty" as const, label: "drop empty" },
          { k: "dedupe" as const, label: "dedupe" },
          { k: "reverse" as const, label: "reverse" },
          { k: "caseInsensitiveDedupe" as const, label: "case-insensitive dedupe" },
        ].map((f) => {
          const active = ops[f.k];
          return (
            <button
              key={f.k}
              type="button"
              onClick={() => toggle(f.k, !active)}
              className={`rounded-[4px] border px-2 py-1 transition-colors ${
                active
                  ? "border-brand bg-brand/10 text-brand"
                  : "border-border-strong text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          );
        })}
        <span className="ml-3 text-muted-foreground">sort</span>
        {(["none", "asc", "desc"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => toggle("sort", s)}
            className={`rounded-[4px] border px-2 py-1 transition-colors ${
              ops.sort === s
                ? "border-brand bg-brand/10 text-brand"
                : "border-border-strong text-muted-foreground hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
        <span className="ml-3 text-muted-foreground">presets</span>
        <button
          type="button"
          onClick={() => applyPreset("clean")}
          className="rounded-[4px] border border-border-strong px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          clean
        </button>
        <button
          type="button"
          onClick={() => applyPreset("sort-unique")}
          className="rounded-[4px] border border-border-strong px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          sort+unique
        </button>
        <button
          type="button"
          onClick={() => applyPreset("reverse-keep")}
          className="rounded-[4px] border border-border-strong px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          reverse keep
        </button>
      </div>
      <div className="font-mono text-[11px] text-muted-foreground">
        pipeline: {pipeline || "none"}
        <button
          type="button"
          onClick={() => safeCopyToClipboard(window.location.href)}
          className="ml-3 rounded-[4px] border border-border-strong px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          share
        </button>
        <button
          type="button"
          onClick={clearTool}
          className="ml-2 rounded-[4px] border border-border-strong px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          clear
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            input · {inLines} lines
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[260px]"
            placeholder="one line per row…"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            <span>output · {outLines} lines</span>
            {output && <CopyButton value={output} />}
          </div>
          <Textarea
            value={output}
            readOnly
            className="min-h-[260px]"
            placeholder="—"
          />
        </div>
      </div>

    </div>
  );
}
