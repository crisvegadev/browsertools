"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { parseCidr } from "./logic";

export default function CidrTool() {
  const [value, setValue] = useState("192.168.1.0/24");
  const info = useMemo(() => parseCidr(value), [value]);

  const rows: { k: string; v: string | number }[] = info
    ? [
        { k: "cidr", v: info.cidr },
        { k: "network", v: info.network },
        { k: "broadcast", v: info.broadcast },
        { k: "first host", v: info.firstHost },
        { k: "last host", v: info.lastHost },
        { k: "mask", v: info.mask },
        { k: "wildcard", v: info.wildcard },
        { k: "binary mask", v: info.binaryMask },
        { k: "total", v: info.totalHosts.toLocaleString() },
        { k: "usable hosts", v: info.usableHosts.toLocaleString() },
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
        <span className="text-brand">⟩</span>
        <span>ipv4 / prefix</span>
      </div>

      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="10.0.0.0/24"
        invalid={value.length > 0 && !info}
        className="font-mono"
      />

      {!info ? (
        <div className="rounded-md border border-dashed border-border bg-card/20 px-3 py-6 text-center font-mono text-[12.5px] text-muted-foreground">
          invalid cidr — expected e.g. <span className="text-foreground">10.0.0.0/24</span>
        </div>
      ) : (
        <div className="divide-y divide-border/60 rounded-md border border-border bg-card/40 font-mono text-[13px]">
          {rows.map((r) => (
            <div
              key={r.k}
              className="grid grid-cols-[140px_1fr_auto] items-center gap-3 px-3 py-2"
            >
              <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                {r.k}
              </span>
              <span className="truncate text-foreground/90">{r.v}</span>
              <CopyButton value={String(r.v)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
