"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Clock } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";

type Unit = "s" | "ms";

function parseTs(s: string, unit: Unit): Date | null {
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  const d = new Date(unit === "s" ? n * 1000 : n);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseDate(s: string): Date | null {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function TimestampTool() {
  const [unit, setUnit] = useState<Unit>("s");
  const [tsInput, setTsInput] = useState(() =>
    Math.floor(Date.now() / 1000).toString(),
  );
  const [dateInput, setDateInput] = useState(() => new Date().toISOString());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const fromTs = useMemo(() => parseTs(tsInput, unit), [tsInput, unit]);
  const fromDate = useMemo(() => parseDate(dateInput), [dateInput]);

  const nowTs = unit === "s" ? Math.floor(now / 1000) : now;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Unit> value={unit} defaultValue="s" onValueChange={setUnit}>
          <TabsList>
            <TabsTrigger value="s">seconds</TabsTrigger>
            <TabsTrigger value="ms">milliseconds</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-3 font-mono text-[12.5px] text-muted-foreground">
          <Clock className="size-3.5" />
          now: <span className="tabular-nums text-foreground">{nowTs}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTsInput(String(nowTs));
              setDateInput(new Date(now).toISOString());
            }}
          >
            <RefreshCw />
            Use now
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Timestamp → Date */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-5">
          <label className="text-sm font-medium">Timestamp → Date</label>
          <Input
            value={tsInput}
            onChange={(e) => setTsInput(e.target.value)}
            invalid={tsInput !== "" && !fromTs}
            placeholder={unit === "s" ? "1700000000" : "1700000000000"}
            className="font-mono"
          />
          <dl className="grid gap-2 rounded-lg border border-border bg-background/50 p-3 font-mono text-[12.5px]">
            {(
              [
                ["ISO (UTC)", fromTs?.toISOString()],
                ["UTC", fromTs?.toUTCString()],
                ["Local", fromTs?.toString()],
                ["Relative", fromTs ? relative(fromTs.getTime(), now) : null],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex items-start gap-2">
                <dt className="w-20 shrink-0 text-muted-foreground">{k}</dt>
                <dd className="min-w-0 flex-1 break-all">{v || "—"}</dd>
                {v && <CopyButton value={v} />}
              </div>
            ))}
          </dl>
        </div>

        {/* Date → Timestamp */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/40 p-5">
          <label className="text-sm font-medium">Date → Timestamp</label>
          <Input
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            invalid={dateInput !== "" && !fromDate}
            placeholder="2025-01-15T12:00:00Z"
            className="font-mono"
          />
          <dl className="grid gap-2 rounded-lg border border-border bg-background/50 p-3 font-mono text-[12.5px]">
            {(
              [
                ["seconds", fromDate ? String(Math.floor(fromDate.getTime() / 1000)) : null],
                ["milliseconds", fromDate ? String(fromDate.getTime()) : null],
                ["ISO", fromDate?.toISOString()],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex items-start gap-2">
                <dt className="w-20 shrink-0 text-muted-foreground">{k}</dt>
                <dd className="min-w-0 flex-1 break-all">{v || "—"}</dd>
                {v && <CopyButton value={v} />}
              </div>
            ))}
          </dl>
        </div>
      </div>

    </div>
  );
}

function relative(target: number, now: number): string {
  const diff = target - now;
  const abs = Math.abs(diff);
  const units: [string, number][] = [
    ["y", 365 * 86400_000],
    ["mo", 30 * 86400_000],
    ["d", 86400_000],
    ["h", 3600_000],
    ["m", 60_000],
    ["s", 1000],
  ];
  for (const [label, ms] of units) {
    if (abs >= ms) {
      const n = Math.floor(abs / ms);
      return diff >= 0 ? `in ${n}${label}` : `${n}${label} ago`;
    }
  }
  return "just now";
}
