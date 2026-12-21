"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

type Perm = { r: boolean; w: boolean; x: boolean };
type Role = "owner" | "group" | "others";
type Preset = { value: string; label: string; hint: string };

const ROLES: Role[] = ["owner", "group", "others"];

function toOctal(p: Perm): number {
  return (p.r ? 4 : 0) + (p.w ? 2 : 0) + (p.x ? 1 : 0);
}

function symbolic(p: Perm): string {
  return `${p.r ? "r" : "-"}${p.w ? "w" : "-"}${p.x ? "x" : "-"}`;
}

export default function ChmodTool() {
  const [perms, setPerms] = useState<Record<Role, Perm>>({
    owner: { r: true, w: true, x: false },
    group: { r: true, w: false, x: false },
    others: { r: true, w: false, x: false },
  });

  const octal = ROLES.map((r) => toOctal(perms[r])).join("");
  const sym = ROLES.map((r) => symbolic(perms[r])).join("");
  const chmodCmd = `chmod ${octal}`;

  const toggle = (role: Role, bit: keyof Perm) =>
    setPerms((p) => ({ ...p, [role]: { ...p[role], [bit]: !p[role][bit] } }));

  const setPreset = (preset: string) => {
    const digits = preset.split("").map(Number);
    if (digits.length !== 3 || digits.some((d) => d < 0 || d > 7)) return;
    const toPerm = (d: number): Perm => ({
      r: (d & 4) === 4,
      w: (d & 2) === 2,
      x: (d & 1) === 1,
    });
    setPerms({
      owner: toPerm(digits[0]),
      group: toPerm(digits[1]),
      others: toPerm(digits[2]),
    });
  };

  const presets: Preset[] = [
    { value: "400", label: "400", hint: "Read-only owner. Common for private .pem keys." },
    { value: "444", label: "444", hint: "Read-only for everyone." },
    { value: "600", label: "600", hint: "Owner read/write only. Good for secrets files." },
    { value: "644", label: "644", hint: "Owner write, everyone read. Typical file default." },
    { value: "700", label: "700", hint: "Owner full access only. Private scripts/dirs." },
    { value: "750", label: "750", hint: "Owner full, group read/exec, others none." },
    { value: "755", label: "755", hint: "Owner full, everyone read/exec. Common for binaries." },
    { value: "775", label: "775", hint: "Owner/group full, others read/exec. Shared team dirs." },
    { value: "777", label: "777", hint: "Read/write/exec everyone. Usually unsafe." },
  ];
  const activePreset = presets.find((p) => p.value === octal);

  return (
    <div className="flex flex-col gap-5">
      {/* Grid of checkboxes */}
      <div className="overflow-hidden rounded-md border border-border bg-card/30 font-mono text-[12.5px]">
        <div className="grid grid-cols-[100px_repeat(3,1fr)] border-b border-border/60 bg-muted/30 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <div className="px-3 py-2">role</div>
          <div className="px-3 py-2 text-center">read</div>
          <div className="px-3 py-2 text-center">write</div>
          <div className="px-3 py-2 text-center">exec</div>
        </div>
        {ROLES.map((r) => (
          <div
            key={r}
            className="grid grid-cols-[100px_repeat(3,1fr)] border-b border-border/60 last:border-0"
          >
            <div className="px-3 py-2.5 text-muted-foreground">{r}</div>
            {(["r", "w", "x"] as const).map((bit) => {
              const on = perms[r][bit];
              return (
                <button
                  key={bit}
                  type="button"
                  onClick={() => toggle(r, bit)}
                  className={`mx-auto my-1 inline-flex size-7 items-center justify-center rounded-[4px] border transition-colors ${
                    on
                      ? "border-brand bg-brand/15 text-brand"
                      : "border-border-strong bg-card/60 text-muted-foreground hover:text-foreground"
                  }`}
                  aria-pressed={on}
                  aria-label={`${r} ${bit}`}
                >
                  {on ? bit : "-"}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
        <span className="text-muted-foreground">presets</span>
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => setPreset(p.value)}
            title={p.hint}
            className={`rounded-[4px] border px-2 py-1 transition-colors ${
              octal === p.value
                ? "border-brand bg-brand/10 text-brand"
                : "border-border-strong text-muted-foreground hover:border-brand/50 hover:text-foreground"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="font-mono text-[11px] text-muted-foreground">
        {activePreset ? activePreset.hint : "Custom permissions selected."}
      </div>

      {/* Outputs */}
      <div className="grid gap-2 font-mono text-[13px] md:grid-cols-3">
        {[
          { k: "octal", v: octal },
          { k: "symbolic", v: sym },
          { k: "command", v: chmodCmd },
        ].map((o) => (
          <div
            key={o.k}
            className="flex items-center justify-between gap-2 rounded-md border border-border bg-card/40 px-3 py-2.5"
          >
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {o.k}
              </div>
              <div className="truncate text-foreground">{o.v}</div>
            </div>
            <CopyButton value={o.v} />
          </div>
        ))}
      </div>
    </div>
  );
}
