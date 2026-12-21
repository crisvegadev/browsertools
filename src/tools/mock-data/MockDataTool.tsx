"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import {
  FIELD_TYPE_OPTIONS,
  type FieldSpec,
  type FieldType,
  generateRows,
  rowsToCsv,
  rowsToSqlInsert,
} from "./logic";

type OutputFormat = "json" | "csv" | "sql";

const DEFAULT_FIELDS: FieldSpec[] = [
  { name: "id", type: "uuid" },
  { name: "name", type: "fullName" },
  { name: "email", type: "email" },
  { name: "age", type: "integer", min: 18, max: 80 },
  { name: "active", type: "bool" },
];

export default function MockDataTool() {
  const [fields, setFields] = useState<FieldSpec[]>(DEFAULT_FIELDS);
  const [count, setCount] = useState(10);
  const [seed, setSeed] = useState("seed-1");
  const [format, setFormat] = useState<OutputFormat>("json");
  const [tableName, setTableName] = useState("rows");

  const output = useMemo(() => {
    const rows = generateRows({ count, seed, fields });
    if (format === "json") return JSON.stringify(rows, null, 2);
    if (format === "csv") return rowsToCsv(rows);
    return rowsToSqlInsert(tableName || "rows", rows);
  }, [fields, count, seed, format, tableName]);

  const updateField = (i: number, patch: Partial<FieldSpec>) => {
    setFields((prev) => prev.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  };
  const removeField = (i: number) => setFields((prev) => prev.filter((_, idx) => idx !== i));
  const addField = () =>
    setFields((prev) => [...prev, { name: `field${prev.length + 1}`, type: "word" }]);

  const showMinMax = (t: FieldType) => t === "integer" || t === "float";
  const showChoices = (t: FieldType) => t === "oneOf";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span className="text-brand">⟩</span> rows
          <Input
            type="number"
            min={0}
            max={10000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value) || 0)}
            className="h-7 w-20 font-mono text-[12px]"
          />
        </label>
        <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          seed
          <Input
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            className="h-7 w-32 font-mono text-[12px]"
          />
        </label>
        <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
          {(["json", "csv", "sql"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                format === f
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        {format === "sql" ? (
          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
            table
            <Input
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="h-7 w-32 font-mono text-[12px]"
            />
          </label>
        ) : null}
      </div>

      <p className="text-xs text-muted-foreground">
        Need an API to test generated data?{" "}
        <a
          href="https://justapi.dev"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-brand underline decoration-dotted underline-offset-2 hover:opacity-90"
        >
          try justapi.dev
        </a>
      </p>

      <div className="flex flex-col gap-2 rounded-md border border-border-strong bg-background/40 p-3">
        <div className="mb-1 grid grid-cols-12 gap-2 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          <span className="col-span-3">field</span>
          <span className="col-span-4">type</span>
          <span className="col-span-4">options</span>
          <span className="col-span-1" />
        </div>
        {fields.map((f, i) => (
          <div key={`field-${i}`} className="grid grid-cols-12 items-center gap-2">
            <Input
              value={f.name}
              onChange={(e) => updateField(i, { name: e.target.value })}
              className="col-span-3 h-8 font-mono text-[12px]"
              placeholder="name"
            />
            <select
              value={f.type}
              onChange={(e) => updateField(i, { type: e.target.value as FieldType })}
              className="col-span-4 h-8 rounded-md border border-border-strong bg-background px-2 text-xs"
            >
              {FIELD_TYPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="col-span-4 flex items-center gap-2">
              {showMinMax(f.type) ? (
                <>
                  <Input
                    type="number"
                    value={f.min ?? ""}
                    onChange={(e) =>
                      updateField(i, {
                        min: e.target.value === "" ? undefined : Number(e.target.value),
                      })
                    }
                    placeholder="min"
                    className="h-8 font-mono text-[12px]"
                  />
                  <Input
                    type="number"
                    value={f.max ?? ""}
                    onChange={(e) =>
                      updateField(i, {
                        max: e.target.value === "" ? undefined : Number(e.target.value),
                      })
                    }
                    placeholder="max"
                    className="h-8 font-mono text-[12px]"
                  />
                </>
              ) : showChoices(f.type) ? (
                <Input
                  value={(f.choices ?? []).join(",")}
                  onChange={(e) =>
                    updateField(i, {
                      choices: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="a,b,c"
                  className="h-8 font-mono text-[12px]"
                />
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => removeField(i)}
              className="col-span-1 h-8 rounded border border-border px-2 text-xs text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addField}
          className="mt-1 self-start rounded border border-dashed border-border-strong px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          + add field
        </button>
      </div>

      <div className="relative">
        <Textarea
          value={output}
          readOnly
          className="min-h-[320px] font-mono text-[12.5px]"
          placeholder="—"
        />
        {output && (
          <div className="absolute right-2 top-2">
            <CopyButton value={output} />
          </div>
        )}
      </div>
    </div>
  );
}
