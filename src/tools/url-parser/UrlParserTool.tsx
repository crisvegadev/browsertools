"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";

interface Parsed {
  protocol: string;
  username?: string;
  password?: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  params: [string, string][];
}

function parse(value: string): Parsed | null {
  try {
    const u = new URL(value);
    const params = Array.from(u.searchParams.entries());
    return {
      protocol: u.protocol.replace(":", ""),
      username: u.username || undefined,
      password: u.password || undefined,
      host: u.host,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash,
      origin: u.origin,
      params,
    };
  } catch {
    return null;
  }
}

export default function UrlParserTool() {
  const [value, setValue] = useState(
    "https://user:pass@api.example.com:8443/v1/users?id=42&sort=name#top",
  );
  const [compareValue, setCompareValue] = useState("");
  const info = useMemo(() => parse(value), [value]);
  const compareInfo = useMemo(
    () => (compareValue.trim() ? parse(compareValue) : null),
    [compareValue],
  );

  const rows: { k: string; v: string }[] = info
    ? [
        { k: "origin", v: info.origin },
        { k: "protocol", v: info.protocol },
        info.username ? { k: "username", v: info.username } : null,
        info.password ? { k: "password", v: info.password } : null,
        { k: "host", v: info.host },
        { k: "hostname", v: info.hostname },
        info.port ? { k: "port", v: info.port } : null,
        { k: "pathname", v: info.pathname },
        { k: "search", v: info.search },
        info.hash ? { k: "hash", v: info.hash } : null,
      ].filter(Boolean) as { k: string; v: string }[]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="URL A (base)"
          invalid={value.length > 0 && !info}
          className="font-mono"
        />
        <Input
          value={compareValue}
          onChange={(e) => setCompareValue(e.target.value)}
          placeholder="URL B (optional compare)"
          invalid={compareValue.length > 0 && !compareInfo}
          className="font-mono"
        />
      </div>

      {!info ? (
        <div className="rounded-md border border-dashed border-border bg-card/20 px-3 py-6 text-center font-mono text-[12.5px] text-muted-foreground">
          invalid URL
        </div>
      ) : (
        <>
          <div className="divide-y divide-border/60 rounded-md border border-border bg-card/40 font-mono text-[13px]">
            {rows.map((r) => (
              <div
                key={r.k}
                className="grid grid-cols-[120px_1fr_auto] items-center gap-3 px-3 py-2"
              >
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  {r.k}
                </span>
                <span className="min-w-0 truncate break-all text-foreground/90">
                  {r.v}
                </span>
                <CopyButton value={r.v} />
              </div>
            ))}
          </div>

          <div>
            <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              query params · {info.params.length}
            </div>
            {info.params.length === 0 ? (
              <div className="rounded-md border border-dashed border-border bg-card/20 px-3 py-4 text-center font-mono text-[12px] text-muted-foreground">
                no params
              </div>
            ) : (
              <div className="divide-y divide-border/60 rounded-md border border-border bg-card/40 font-mono text-[13px]">
                {info.params.map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[160px_1fr_auto] items-center gap-3 px-3 py-2"
                  >
                    <span className="truncate text-brand">{k}</span>
                    <span className="min-w-0 truncate break-all text-foreground/90">
                      {v}
                    </span>
                    <CopyButton value={v} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {compareValue.trim() && compareInfo && (
            <QueryDiff a={info.params} b={compareInfo.params} />
          )}
        </>
      )}
    </div>
  );
}

function QueryDiff({ a, b }: { a: [string, string][]; b: [string, string][] }) {
  const mapA = new Map(a.map(([k, v]) => [k, v]));
  const mapB = new Map(b.map(([k, v]) => [k, v]));
  const keys = Array.from(new Set([...mapA.keys(), ...mapB.keys()])).sort();

  const rows = keys.map((key) => {
    const av = mapA.get(key);
    const bv = mapB.get(key);
    if (av === undefined && bv !== undefined) return { key, kind: "added" as const, a: "", b: bv };
    if (av !== undefined && bv === undefined) return { key, kind: "removed" as const, a: av, b: "" };
    if (av !== bv) return { key, kind: "changed" as const, a: av ?? "", b: bv ?? "" };
    return { key, kind: "same" as const, a: av ?? "", b: bv ?? "" };
  });

  const added = rows.filter((r) => r.kind === "added").length;
  const removed = rows.filter((r) => r.kind === "removed").length;
  const changed = rows.filter((r) => r.kind === "changed").length;

  return (
    <div>
      <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        query diff · +{added} / −{removed} / ~{changed}
      </div>
      <div className="divide-y divide-border/60 rounded-md border border-border bg-card/40 font-mono text-[12.5px]">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[140px_1fr_1fr] gap-3 px-3 py-2">
            <span className="truncate text-brand">{r.key}</span>
            <span
              className={
                r.kind === "removed" || r.kind === "changed"
                  ? "truncate text-danger"
                  : "truncate text-muted-foreground"
              }
            >
              {r.a}
            </span>
            <span
              className={
                r.kind === "added" || r.kind === "changed"
                  ? "truncate text-success"
                  : "truncate text-muted-foreground"
              }
            >
              {r.b}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
