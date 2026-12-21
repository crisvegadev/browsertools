"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { countDiffLines, exceedsDiffLineCap, lineDiff, toSideBySideRows, type SideBySideRow } from "./logic";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { listenGlobalToolCommand } from "@/tools/shared/commandBus";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE_A = "name: browsertools\nversion: 1.0.0\nport: 3000\nfeatures:\n  - json\n  - base64";
const EXAMPLE_B = "name: browsertools\nversion: 1.1.0\nport: 3081\nfeatures:\n  - json\n  - base64\n  - diff";

type ViewMode = "unified" | "side-by-side";
type CompareType = "text" | "json" | "url" | "headers";

/** Trailing settling window for the derived pipeline (component scheduling, not diff logic). */
const DIFF_DEBOUNCE_MS = 250;

export default function DiffTool() {
  const t = useTranslations("common.diff");
  const tCommon = useTranslations("common");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  useToolExample(() => {
    setA(EXAMPLE_A);
    setB(EXAMPLE_B);
  });
  const [viewMode, setViewMode] = useState<ViewMode>("unified");
  const [compareType, setCompareType] = useState<CompareType>("text");
  const [copyFailed, setCopyFailed] = useState(false);
  // The whole derived pipeline — normalization, lineDiff, row shaping, output, counters — reads
  // `settled`, so a burst of edits costs at most one computation per settling window. Editors,
  // tabs and placeholders keep reading the immediate `a`/`b`/`compareType`.
  const [settled, setSettled] = useState({ a, b, compareType });

  useEffect(() => {
    const id = setTimeout(() => setSettled({ a, b, compareType }), DIFF_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [a, b, compareType]);

  const normalized = useMemo(
    () => normalizeInputs(settled.compareType, settled.a, settled.b),
    [settled],
  );
  const tooLarge = useMemo(
    () => exceedsDiffLineCap(countDiffLines(normalized.left), countDiffLines(normalized.right)),
    [normalized],
  );
  const rows = useMemo(
    () =>
      !tooLarge && (normalized.left || normalized.right)
        ? lineDiff(normalized.left, normalized.right)
        : [],
    [normalized.left, normalized.right, tooLarge],
  );
  const sideRows = useMemo(() => toSideBySideRows(rows), [rows]);
  const output = useMemo(() => rows.map((row) => (row.op === "add" ? `+ ${row.b}` : row.op === "del" ? `- ${row.a}` : `  ${row.a}`)).join("\n"), [rows]);

  const { added, removed, unchanged } = useMemo(() => {
    let added = 0, removed = 0, unchanged = 0;
    for (const r of rows) {
      if (r.op === "add") added++;
      else if (r.op === "del") removed++;
      else unchanged++;
    }
    return { added, removed, unchanged };
  }, [rows]);

  const clearTool = () => {
    setA("");
    setB("");
  };

  useEffect(() => {
    return listenGlobalToolCommand((command) => {
      if (command === "tool.clear") {
        clearTool();
      } else if (command === "tool.copy-output" && output) {
        void safeCopyToClipboard(output).then((ok) => {
          setCopyFailed(!ok);
          if (!ok) setTimeout(() => setCopyFailed(false), 2500);
        });
      }
    });
  }, [output]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<CompareType> value={compareType} defaultValue="text" onValueChange={setCompareType}>
          <TabsList className="h-8">
            <TabsTrigger value="text" className="h-6 px-2.5 text-[11px]">{t("text")}</TabsTrigger>
            <TabsTrigger value="json" className="h-6 px-2.5 text-[11px]">{t("json")}</TabsTrigger>
            <TabsTrigger value="url" className="h-6 px-2.5 text-[11px]">{t("url")}</TabsTrigger>
            <TabsTrigger value="headers" className="h-6 px-2.5 text-[11px]">{t("headers")}</TabsTrigger>
          </TabsList>
        </Tabs>
        {normalized.error && (
          <Badge variant="danger" size="sm">{normalized.error}</Badge>
        )}
        {copyFailed && <Badge variant="danger" size="sm">{tCommon("copyFailed")}</Badge>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="success" size="sm">+ {added} {t("added")}</Badge>
        <Badge variant="danger" size="sm">− {removed} {t("removed")}</Badge>
        <Badge variant="subtle" size="sm">= {unchanged} {t("unchanged")}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="flex h-8 items-center text-sm font-medium">{t("originalA")}</label>
          {compareType === "json" ? (
            <JsonCodeInput
              value={a}
              onChange={setA}
              placeholder={placeholderFor(compareType, "a")}
              className="min-h-[200px]"
            />
          ) : (
            <Textarea
              value={a}
              onChange={(e) => setA(e.target.value)}
              placeholder={placeholderFor(compareType, "a")}
              className="min-h-[200px]"
            />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className="flex h-8 items-center text-sm font-medium">{t("modifiedB")}</label>
          {compareType === "json" ? (
            <JsonCodeInput
              value={b}
              onChange={setB}
              placeholder={placeholderFor(compareType, "b")}
              className="min-h-[200px]"
            />
          ) : (
            <Textarea
              value={b}
              onChange={(e) => setB(e.target.value)}
              placeholder={placeholderFor(compareType, "b")}
              className="min-h-[200px]"
            />
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card/40">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2">
          <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {t("diff")}
          </div>
          <Tabs<ViewMode> value={viewMode} defaultValue="unified" onValueChange={setViewMode}>
            <TabsList className="h-8">
              <TabsTrigger value="unified" className="h-6 px-2.5 text-[11px]">
                {t("unified")}
              </TabsTrigger>
              <TabsTrigger value="side-by-side" className="h-6 px-2.5 text-[11px]">
                {t("sideBySide")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="max-h-[520px] overflow-auto font-mono text-[12.5px]">
          {tooLarge ? (
            <div className="p-6 text-center text-muted-foreground">{t("tooLarge")}</div>
          ) : rows.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">{t("noChanges")}</div>
          ) : viewMode === "unified" ? (
            <ol className="divide-y divide-border/50">
              {rows.map((r, i) => {
                const bg =
                  r.op === "add"
                    ? "bg-success/10"
                    : r.op === "del"
                      ? "bg-danger/10"
                      : "";
                const marker =
                  r.op === "add" ? "+" : r.op === "del" ? "−" : " ";
                const color =
                  r.op === "add"
                    ? "text-success"
                    : r.op === "del"
                      ? "text-danger"
                      : "text-muted-foreground";
                const text = r.op === "add" ? r.b : r.a;
                return (
                  <li key={`diff-${i}`} className={`flex gap-3 px-3 py-1 ${bg}`}>
                    <span className="w-10 shrink-0 text-right tabular-nums text-muted-foreground/60">
                      {r.la ?? ""}
                    </span>
                    <span className="w-10 shrink-0 text-right tabular-nums text-muted-foreground/60">
                      {r.lb ?? ""}
                    </span>
                    <span className={`w-4 shrink-0 ${color}`}>{marker}</span>
                    <span className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                      {text}
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <SideBySideDiff rows={sideRows} />
          )}
        </div>
      </div>
    </div>
  );
}

function placeholderFor(type: CompareType, side: "a" | "b") {
  if (type === "json") {
    return side === "a" ? '{"name":"Alice","role":"admin"}' : '{"name":"Alice","role":"viewer"}';
  }
  if (type === "url") {
    return side === "a"
      ? "https://example.com/v1/users?id=1&sort=asc"
      : "https://example.com/v2/users?id=2&sort=desc";
  }
  if (type === "headers") {
    return side === "a"
      ? "Content-Type: application/json\nCache-Control: no-store"
      : "Content-Type: application/json\nCache-Control: max-age=3600";
  }
  return side === "a" ? "paste original text…" : "paste modified text…";
}

function normalizeInputs(type: CompareType, a: string, b: string) {
  if (type === "text") return { left: a, right: b, error: null as string | null };

  if (type === "json") {
    try {
      const left = a.trim() ? JSON.stringify(sortKeysDeep(JSON.parse(a)), null, 2) : "";
      const right = b.trim() ? JSON.stringify(sortKeysDeep(JSON.parse(b)), null, 2) : "";
      return { left, right, error: null as string | null };
    } catch {
      return { left: a, right: b, error: "Invalid JSON in one of the inputs" };
    }
  }

  if (type === "url") {
    const left = normalizeUrl(a);
    const right = normalizeUrl(b);
    return {
      left: left.text,
      right: right.text,
      error: left.error || right.error || null,
    };
  }

  const left = normalizeHeaders(a);
  const right = normalizeHeaders(b);
  return { left, right, error: null as string | null };
}

function normalizeUrl(value: string) {
  const source = value.trim();
  if (!source) return { text: "", error: null as string | null };
  try {
    const u = new URL(source);
    const params = Array.from(u.searchParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `query.${k}: ${v}`);
    const lines = [
      `protocol: ${u.protocol.replace(":", "")}`,
      `host: ${u.host}`,
      `pathname: ${u.pathname}`,
      `hash: ${u.hash || "-"}`,
      ...params,
    ];
    return { text: lines.join("\n"), error: null as string | null };
  } catch {
    return { text: source, error: "Invalid URL in one of the inputs" };
  }
}

function normalizeHeaders(value: string) {
  if (!value.trim()) return "";
  const map = new Map<string, string>();
  for (const rawLine of value.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    map.set(key, val);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [k, sortKeysDeep(v)]);
    return Object.fromEntries(entries);
  }
  return value;
}

function SideBySideDiff({ rows }: { rows: SideBySideRow[] }) {
  return (
    <div>
      <div className="sticky top-0 z-[1] grid grid-cols-[1fr_1fr] border-b border-border bg-card/95 text-[11px] uppercase tracking-[0.1em] text-muted-foreground backdrop-blur">
        <div className="border-r border-border px-3 py-2">Original (A)</div>
        <div className="px-3 py-2">Modified (B)</div>
      </div>
      <ol className="divide-y divide-border/50">
        {rows.map((row, idx) => {
          const leftBg =
            row.kind === "del" || row.kind === "change" ? "bg-danger/10" : "";
          const rightBg =
            row.kind === "add" || row.kind === "change" ? "bg-success/10" : "";
          return (
            <li key={`diff-sb-${idx}`} className="grid grid-cols-[1fr_1fr]">
              <div className={`flex gap-3 border-r border-border px-3 py-1 ${leftBg}`}>
                <span className="w-10 shrink-0 text-right tabular-nums text-muted-foreground/60">
                  {row.left?.line ?? ""}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                  {row.left?.text ?? ""}
                </span>
              </div>
              <div className={`flex gap-3 px-3 py-1 ${rightBg}`}>
                <span className="w-10 shrink-0 text-right tabular-nums text-muted-foreground/60">
                  {row.right?.line ?? ""}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                  {row.right?.text ?? ""}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
