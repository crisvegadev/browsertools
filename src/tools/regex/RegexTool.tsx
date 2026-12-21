"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";

const FLAGS = [
  { key: "g", label: "g (global)" },
  { key: "i", label: "i (insensitive)" },
  { key: "m", label: "m (multiline)" },
  { key: "s", label: "s (dotall)" },
  { key: "u", label: "u (unicode)" },
  { key: "y", label: "y (sticky)" },
] as const;

const REGEX_WORKER_TIMEOUT_MS = 800;
const MAX_MATCHES = 500;

type MatchRow = { match: string; index: number; groups: string[] };

function evaluateRegexInWorker(
  pattern: string,
  flags: string,
  text: string,
): Promise<{ matches: MatchRow[]; error: string | null }> {
  return new Promise((resolve) => {
    if (typeof Worker === "undefined") {
      try {
        const regex = new RegExp(pattern, flags);
        const out: MatchRow[] = [];
        if (regex.global || regex.sticky) {
          for (const m of text.matchAll(regex)) {
            out.push({
              match: m[0],
              index: m.index ?? 0,
              groups: Array.from(m).slice(1).filter((g): g is string => g !== undefined),
            });
            if (out.length >= MAX_MATCHES) break;
          }
        } else {
          const m = regex.exec(text);
          if (m) {
            out.push({
              match: m[0],
              index: m.index ?? 0,
              groups: Array.from(m).slice(1).filter((g): g is string => g !== undefined),
            });
          }
        }
        resolve({ matches: out, error: null });
      } catch (e) {
        resolve({ matches: [], error: e instanceof Error ? e.message : "Regex error" });
      }
      return;
    }

    const workerCode = `
      self.onmessage = (event) => {
        const { pattern, flags, text, maxMatches } = event.data;
        try {
          const regex = new RegExp(pattern, flags);
          const out = [];
          if (regex.global || regex.sticky) {
            const iter = text.matchAll(regex);
            for (const m of iter) {
              out.push({
                match: m[0],
                index: m.index ?? 0,
                groups: Array.from(m).slice(1).filter((g) => g !== undefined),
              });
              if (out.length >= maxMatches) break;
            }
          } else {
            const m = regex.exec(text);
            if (m) {
              out.push({
                match: m[0],
                index: m.index ?? 0,
                groups: Array.from(m).slice(1).filter((g) => g !== undefined),
              });
            }
          }
          self.postMessage({ matches: out, error: null });
        } catch (error) {
          self.postMessage({ matches: [], error: error?.message ?? "Regex error" });
        }
      };
    `;

    const blob = new Blob([workerCode], { type: "application/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    const finish = (payload: { matches: MatchRow[]; error: string | null }) => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve(payload);
    };

    const timeout = window.setTimeout(() => {
      finish({ matches: [], error: "Regex execution timed out" });
    }, REGEX_WORKER_TIMEOUT_MS);

    worker.onmessage = (event: MessageEvent<{ matches: MatchRow[]; error: string | null }>) => {
      window.clearTimeout(timeout);
      finish(event.data);
    };
    worker.onerror = () => {
      window.clearTimeout(timeout);
      finish({ matches: [], error: "Regex execution failed" });
    };
    worker.postMessage({ pattern, flags, text, maxMatches: MAX_MATCHES });
  });
}

const SNIPPETS: Array<{
  name: string;
  pattern: string;
  text: string;
  flags: string;
}> = [
  {
    name: "Email",
    pattern: "\\b[\\w.%+-]+@[\\w.-]+\\.[A-Za-z]{2,}\\b",
    text: "alice@example.com, bad@, bob@test.org",
    flags: "g",
  },
  {
    name: "UUID v4",
    pattern:
      "\\b[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\b",
    text: "ok: 550e8400-e29b-41d4-a716-446655440000\nbad: 550e8400-e29b-11d4-a716-446655440000",
    flags: "gi",
  },
  {
    name: "URL",
    pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*",
    text: "See https://browsertools.dev and http://example.org/path?q=1",
    flags: "gi",
  },
  {
    name: "IPv4",
    pattern:
      "\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b",
    text: "valid: 192.168.0.1 invalid: 999.1.1.1",
    flags: "g",
  },
];

export default function RegexTool() {
  const [pattern, setPattern] = useState("(\\w+)@(\\w+\\.\\w+)");
  const [flags, setFlags] = useState<Record<string, boolean>>({ g: true, i: false, m: false, s: false, u: false, y: false });
  const [text, setText] = useState("contact me: alice@example.com or bob@test.org");

  const flagStr = useMemo(
    () => Object.keys(flags).filter((k) => flags[k]).join(""),
    [flags],
  );

  const { regex, error } = useMemo(() => {
    if (!pattern) return { regex: null, error: null as string | null };
    try {
      return { regex: new RegExp(pattern, flagStr), error: null };
    } catch (e) {
      return { regex: null, error: (e as Error).message };
    }
  }, [pattern, flagStr]);

  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    if (!regex || !text) {
      setMatches([]);
      setRuntimeError(null);
      return;
    }

    evaluateRegexInWorker(pattern, flagStr, text).then((result) => {
      if (cancelled) return;
      setMatches(result.matches);
      setRuntimeError(result.error);
    });

    return () => {
      cancelled = true;
    };
  }, [flagStr, pattern, regex, text]);

  const highlighted = useMemo(() => {
    if (!regex || !text || runtimeError || matches.length === 0) return [{ text, hit: false }];
    const segs: { text: string; hit: boolean }[] = [];
    let last = 0;
    for (const m of matches) {
      if (m.index > last) segs.push({ text: text.slice(last, m.index), hit: false });
      segs.push({ text: m.match, hit: true });
      last = m.index + m.match.length;
      if (m.match.length === 0) last++; // guard zero-width
    }
    if (last < text.length) segs.push({ text: text.slice(last), hit: false });
    return segs;
  }, [regex, runtimeError, text, matches]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        {SNIPPETS.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => {
              setPattern(s.pattern);
              setText(s.text);
              const next: Record<string, boolean> = {
                g: false, i: false, m: false, s: false, u: false, y: false,
              };
              for (const f of s.flags) next[f] = true;
              setFlags(next);
            }}
            className="rounded-[5px] border border-border-strong bg-card/40 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-4">
        <div className="flex items-center gap-2 font-mono text-sm">
          <span className="text-muted-foreground">/</span>
          <Input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            invalid={Boolean(error)}
            placeholder="pattern"
            className="font-mono"
          />
          <span className="text-muted-foreground">/{flagStr}</span>
        </div>
        <div className="flex flex-wrap gap-4">
          {FLAGS.map((f) => (
            <Checkbox
              key={f.key}
              checked={flags[f.key]}
              onChange={(e) => setFlags((x) => ({ ...x, [f.key]: e.target.checked }))}
              label={f.label}
            />
          ))}
        </div>
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">
            <AlertCircle className="size-4" />
            {error}
          </div>
        )}
        {runtimeError && (
          <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">
            <AlertCircle className="size-4" />
            {runtimeError}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex h-8 items-center justify-between">
          <label className="text-sm font-medium">Test string</label>
          <Badge variant={error || runtimeError ? "danger" : matches.length ? "success" : "subtle"} size="sm">
            {error || runtimeError ? "error" : `${matches.length} match${matches.length === 1 ? "" : "es"}`}
          </Badge>
        </div>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[160px]"
          placeholder="text to match against…"
        />
      </div>

      {/* Highlighted preview */}
      <div className="rounded-xl border border-border bg-card/40">
        <div className="border-b border-border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Highlighted
        </div>
        <div className="whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-relaxed">
          {highlighted.map((s, i) =>
            s.hit ? (
              <mark
                key={`hl-${i}`}
                className="rounded bg-brand/30 px-0.5 text-foreground"
              >
                {s.text}
              </mark>
            ) : (
              <span key={`hl-${i}`}>{s.text}</span>
            ),
          )}
        </div>
      </div>

      {matches.length > 0 && (
        <div className="rounded-xl border border-border bg-card/40">
          <div className="border-b border-border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Matches ({matches.length})
          </div>
          <ol className="max-h-[320px] divide-y divide-border/50 overflow-auto font-mono text-[12.5px]">
            {matches.slice(0, 200).map((m, i) => (
              <li key={`match-${i}-${m.index}`} className="flex items-start gap-3 px-4 py-2">
                <span className="w-8 shrink-0 text-right tabular-nums text-muted-foreground">#{i}</span>
                <span className="w-12 shrink-0 text-right tabular-nums text-muted-foreground">@{m.index}</span>
                <span className="min-w-0 flex-1 break-all">{m.match}</span>
                {m.groups.length > 0 && (
                  <span className="shrink-0 text-muted-foreground">
                    [{m.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(", ")}]
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
