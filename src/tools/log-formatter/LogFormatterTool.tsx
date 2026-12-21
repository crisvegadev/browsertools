"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

type LogLevel = "error" | "warn" | "info" | "debug" | "trace" | "unknown";

type ParsedEntry = {
  id: string;
  raw: string;
  source: "json-line" | "embedded-json" | "laravel" | "winston" | "plain";
  timestamp?: string;
  level: LogLevel;
  message?: string;
  data?: unknown;
  parseError?: string;
};

const SAMPLE_LOGS = `[2026-04-22 12:12:01] production.ERROR: Payment failed {"order_id":443,"amount":89.9,"gateway":{"name":"stripe","retry":2},"pid":9231}
{"level":30,"time":"2026-04-22T18:12:02.012Z","msg":"request completed","req":{"method":"GET","url":"/api/users"},"res":{"statusCode":200},"pid":9231,"hostname":"api-1"}
info: worker heartbeat {"queue":"emails","processed":245,"ts":"2026-04-22T18:12:03.500Z","pid":9231}
2026-04-22T18:12:04.322Z app=web level=warn message="cache miss" key=user_443
`;

const COMMON_CLEAN_KEYS = new Set(["pid", "hostname", "service", "env", "context", "app"]);
const TIMESTAMP_REGEX =
  /(\d{4}-\d{2}-\d{2}[T ][0-2]\d:[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+\-][0-2]\d:[0-5]\d)?)/;

function makeId(index: number) {
  return `entry-${index}`;
}

function parseLogLevel(input: unknown): LogLevel {
  if (typeof input === "number") {
    if (input >= 50) return "error";
    if (input >= 40) return "warn";
    if (input >= 30) return "info";
    if (input >= 20) return "debug";
    return "trace";
  }
  const value = String(input ?? "").toLowerCase();
  if (value.includes("error")) return "error";
  if (value.includes("warn")) return "warn";
  if (value.includes("info")) return "info";
  if (value.includes("debug")) return "debug";
  if (value.includes("trace")) return "trace";
  return "unknown";
}

function extractEmbeddedJson(text: string): unknown | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  const chunk = text.slice(start, end + 1);
  try {
    return JSON.parse(chunk);
  } catch {
    return null;
  }
}

function stripRepeatedTimestamp(raw: string, knownTimestamp?: string): string {
  if (!raw) return raw;
  if (knownTimestamp && raw.includes(knownTimestamp)) {
    return raw.replace(knownTimestamp, "").replace(/^[\s\-:]+/, "").trim();
  }
  return raw.replace(TIMESTAMP_REGEX, "").replace(/^[\s\-:]+/, "").trim();
}

function getObjectKey(
  value: Record<string, unknown>,
  keys: string[],
): string | undefined {
  for (const k of keys) {
    const found = value[k];
    if (found !== undefined && found !== null && found !== "") return String(found);
  }
  return undefined;
}

function parseLine(line: string, index: number): ParsedEntry {
  const trimmed = line.trim();
  if (!trimmed) {
    return {
      id: makeId(index),
      raw: line,
      source: "plain",
      level: "unknown",
      message: "",
    };
  }

  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      return {
        id: makeId(index),
        raw: line,
        source: "json-line",
        timestamp: getObjectKey(obj, ["time", "timestamp", "@timestamp", "ts"]),
        level: parseLogLevel(obj.level),
        message: getObjectKey(obj, ["msg", "message", "event"]),
        data: obj,
      };
    }
  } catch {
    // continue with heuristics
  }

  const laravelMatch = trimmed.match(
    /^\[([^\]]+)\]\s+[a-z0-9_-]+\.([A-Z]+):\s*(.*)$/i,
  );
  if (laravelMatch) {
    const [, timestamp, level, messagePart] = laravelMatch;
    const embedded = extractEmbeddedJson(messagePart);
    return {
      id: makeId(index),
      raw: line,
      source: "laravel",
      timestamp,
      level: parseLogLevel(level),
      message: messagePart,
      data: embedded ?? undefined,
    };
  }

  const winstonMatch = trimmed.match(/^(error|warn|info|debug|trace)\s*[:|-]\s*(.*)$/i);
  if (winstonMatch) {
    const [, level, messagePart] = winstonMatch;
    const embedded = extractEmbeddedJson(messagePart);
    return {
      id: makeId(index),
      raw: line,
      source: "winston",
      timestamp: messagePart.match(TIMESTAMP_REGEX)?.[1],
      level: parseLogLevel(level),
      message: messagePart,
      data: embedded ?? undefined,
    };
  }

  const embedded = extractEmbeddedJson(trimmed);
  if (embedded) {
    return {
      id: makeId(index),
      raw: line,
      source: "embedded-json",
      timestamp: trimmed.match(TIMESTAMP_REGEX)?.[1],
      level: "unknown",
      message: trimmed,
      data: embedded,
    };
  }

  const timestamp = trimmed.match(TIMESTAMP_REGEX)?.[1];
  return {
    id: makeId(index),
    raw: line,
    source: "plain",
    timestamp,
    level: trimmed.toLowerCase().includes("error") ? "error" : "unknown",
    message: trimmed,
    parseError: trimmed.includes("{") ? "Malformed JSON fragment" : undefined,
  };
}

function collectPaths(
  value: unknown,
  keyPaths: string[],
  values: string[],
  base = "$",
) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectPaths(item, keyPaths, values, `${base}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    Object.entries(value as Record<string, unknown>).forEach(([key, child]) => {
      const path = `${base}.${key}`;
      keyPaths.push(path.toLowerCase());
      collectPaths(child, keyPaths, values, path);
    });
    return;
  }
  values.push(String(value).toLowerCase());
}

function omitCommonNoise(value: unknown, cleanMode: boolean): unknown {
  if (!cleanMode) return value;
  if (Array.isArray(value)) return value.map((item) => omitCommonNoise(item, cleanMode));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (COMMON_CLEAN_KEYS.has(key)) continue;
      out[key] = omitCommonNoise(child, cleanMode);
    }
    return out;
  }
  return value;
}

function levelClass(level: LogLevel): string {
  if (level === "error") return "bg-danger/20 text-danger";
  if (level === "warn") return "bg-amber-500/20 text-amber-600 dark:text-amber-300";
  if (level === "info") return "bg-success/20 text-success";
  if (level === "debug") return "bg-brand/20 text-brand";
  if (level === "trace") return "bg-muted text-muted-foreground";
  return "bg-muted text-muted-foreground";
}

function JsonTree({
  name,
  value,
  depth,
}: {
  name: string;
  value: unknown;
  depth: number;
}) {
  const [collapsed, setCollapsed] = useState(depth > 1);

  if (!value || typeof value !== "object") {
    return (
      <div className="font-mono text-[12px]">
        <span className="text-brand">{name}</span>
        <span className="text-muted-foreground">: </span>
        <span className="text-foreground/90">{String(value)}</span>
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries = isArray
    ? (value as unknown[]).map((item, idx) => [String(idx), item] as const)
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="font-mono text-[12px]">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="mr-1 rounded border border-border px-1 text-[10px] text-muted-foreground hover:text-foreground"
      >
        {collapsed ? "+" : "−"}
      </button>
      <span className="text-brand">{name}</span>
      <span className="text-muted-foreground">
        : {isArray ? `Array(${entries.length})` : `Object(${entries.length})`}
      </span>
      {!collapsed && (
        <div className="mt-1 space-y-1 border-l border-border/70 pl-3">
          {entries.map(([k, v]) => (
            <JsonTree key={k} name={k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function LogFormatterTool() {
  const t = useTranslations("tools.log-formatter");
  const [input, setInput] = useState(SAMPLE_LOGS);
  const [keyFilter, setKeyFilter] = useState("");
  const [valueFilter, setValueFilter] = useState("");
  const [cleanMode, setCleanMode] = useState(false);

  const parsed = useMemo(() => {
    return input
      .split(/\r?\n/)
      .map((line, index) => parseLine(line, index))
      .filter((entry) => entry.raw.trim() !== "");
  }, [input]);

  const filtered = useMemo(() => {
    const keyNeedle = keyFilter.trim().toLowerCase();
    const valueNeedle = valueFilter.trim().toLowerCase();
    return parsed.filter((entry) => {
      const normalizedData = omitCommonNoise(entry.data, cleanMode);
      const keyPaths: string[] = [];
      const values: string[] = [];
      collectPaths(normalizedData, keyPaths, values);
      const hayRaw = [
        entry.raw.toLowerCase(),
        entry.message?.toLowerCase() ?? "",
        entry.timestamp?.toLowerCase() ?? "",
      ];
      const keyPass =
        !keyNeedle ||
        keyPaths.some((path) => path.includes(keyNeedle)) ||
        hayRaw.some((part) => part.includes(keyNeedle));
      const valuePass =
        !valueNeedle ||
        values.some((val) => val.includes(valueNeedle)) ||
        hayRaw.some((part) => part.includes(valueNeedle));
      return keyPass && valuePass;
    });
  }, [cleanMode, keyFilter, parsed, valueFilter]);

  const prettyOutput = useMemo(() => {
    return filtered
      .map((entry) => {
        const cleanedData = omitCommonNoise(entry.data, cleanMode);
        const cleanMessage = cleanMode
          ? stripRepeatedTimestamp(entry.message ?? entry.raw, entry.timestamp)
          : entry.message ?? entry.raw;
        const head = [
          entry.timestamp ? `[${entry.timestamp}]` : "",
          entry.level !== "unknown" ? entry.level.toUpperCase() : "",
          cleanMessage,
        ]
          .filter(Boolean)
          .join(" ");
        if (cleanedData && typeof cleanedData === "object") {
          return `${head}\n${JSON.stringify(cleanedData, null, 2)}`;
        }
        return head;
      })
      .join("\n\n");
  }, [cleanMode, filtered]);

  const clearTool = () => {
    setInput("");
    setKeyFilter("");
    setValueFilter("");
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <Input
          value={keyFilter}
          onChange={(e) => setKeyFilter(e.target.value)}
          placeholder={t("filterByKey")}
        />
        <Input
          value={valueFilter}
          onChange={(e) => setValueFilter(e.target.value)}
          placeholder={t("filterByValue")}
        />
        <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={cleanMode}
            onChange={(e) => setCleanMode(e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          {t("cleanMode")}
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded border border-border px-2 py-1">
          {t("detected")}: {filtered.length}/{parsed.length}
        </span>
        <button
          type="button"
          onClick={clearTool}
          className="rounded border border-border px-2 py-1 transition-colors hover:text-foreground"
        >
          {t("clear")}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">{t("input")}</label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[360px] font-mono text-[12.5px]"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{t("prettyOutput")}</label>
            <CopyButton value={prettyOutput} />
          </div>
          <Textarea
            value={prettyOutput}
            readOnly
            className="min-h-[360px] font-mono text-[12.5px]"
            placeholder="—"
          />
        </div>
      </div>

      <div className="rounded-md border border-border bg-card/40">
        <div className="border-b border-border px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {t("inspector")}
        </div>
        <div className="max-h-[480px] space-y-2 overflow-auto p-3">
          {filtered.length === 0 ? (
            <div className="text-sm text-muted-foreground">{t("noMatches")}</div>
          ) : (
            filtered.map((entry) => {
              const cleanData = omitCommonNoise(entry.data, cleanMode);
              const message = cleanMode
                ? stripRepeatedTimestamp(entry.message ?? entry.raw, entry.timestamp)
                : entry.message ?? entry.raw;
              return (
                <div key={entry.id} className="rounded-md border border-border/70 bg-background/70 p-2">
                  <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className={`rounded px-1.5 py-0.5 ${levelClass(entry.level)}`}>
                      {entry.level.toUpperCase()}
                    </span>
                    {entry.timestamp && (
                      <span className="rounded border border-brand/40 bg-brand/10 px-1.5 py-0.5 text-brand">
                        {entry.timestamp}
                      </span>
                    )}
                    <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">
                      {entry.source}
                    </span>
                    {entry.parseError && (
                      <span className="rounded border border-danger/60 bg-danger/10 px-1.5 py-0.5 text-danger">
                        {entry.parseError}
                      </span>
                    )}
                  </div>
                  <div
                    className={`mb-2 font-mono text-[12px] ${
                      entry.level === "error" ? "text-danger" : "text-foreground/90"
                    }`}
                  >
                    {message || "—"}
                  </div>
                  {cleanData && typeof cleanData === "object" ? (
                    <JsonTree name="$" value={cleanData} depth={0} />
                  ) : (
                    <div className="font-mono text-[12px] text-muted-foreground">{entry.raw}</div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        {t("supportedFormats")}
      </div>
    </div>
  );
}
