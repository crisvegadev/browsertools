"use client";

import { useMemo, useState } from "react";
import { Copy, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { generateUuids } from "./logic";

type Version = "v4" | "v7";
const clampCount = (value: number) => Math.min(Math.max(value, 1), 500);

export default function UuidTool() {
  const t = useTranslations("common");
  const [version, setVersion] = useState<Version>("v4");
  const [count, setCount] = useState(10);
  const items = useMemo(() => generateUuids(version, clampCount(count)), [version, count]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const collisionCount = items.length - new Set(items).size;

  async function copy(text: string, idx: number) {
    const copied = await safeCopyToClipboard(text);
    if (!copied) return;
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1200);
  }

  async function copyAll() {
    const copied = await safeCopyToClipboard(items.join("\n"));
    if (!copied) return;
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1500);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Version> value={version} defaultValue="v4" onValueChange={setVersion}>
          <TabsList>
            <TabsTrigger value="v4">UUID v4</TabsTrigger>
            <TabsTrigger value="v7">UUID v7</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <label className="text-[13px] text-muted-foreground">{t("count")}</label>
          <Input
            type="number"
            min={1}
            max={500}
            value={count}
            onChange={(e) => setCount(clampCount(Number(e.target.value) || 1))}
            size="sm"
            className="w-20 text-center tabular-nums"
          />
          <Button variant="brand" size="sm" onClick={copyAll}>
            {copiedAll ? <Check /> : <Copy />}
            {copiedAll ? t("copied") : t("copyAll")}
          </Button>
        </div>
      </div>

        <div className="rounded-xl border border-border bg-card/40">
          <div className="border-b border-border px-4 py-2 text-[12px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <Badge variant="subtle" size="sm" className="tabular-nums">
                {items.length} UUIDs
              </Badge>
              <Badge
                variant={collisionCount > 0 ? "danger" : "success"}
                size="sm"
                className="tabular-nums"
              >
                {collisionCount > 0 ? t("uuid.collisions", { count: collisionCount }) : t("uuid.noCollisions")}
              </Badge>
            </div>
          </div>
        <ul className="max-h-[520px] divide-y divide-border overflow-y-auto font-mono text-[13px]">
          {items.map((id, idx) => (
            <li
              key={id}
              className="group flex items-center justify-between gap-3 px-4 py-2 hover:bg-muted/40"
            >
              <span className="min-w-0 truncate">{id}</span>
              <button
                type="button"
                onClick={() => copy(id, idx)}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100"
                aria-label={t("copy")}
              >
                {copiedIdx === idx ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
                {copiedIdx === idx ? t("copied") : t("copy")}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
