"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Textarea } from "@/components/ui/Textarea";
import { generateLorem, type LoremUnit } from "./logic";

export default function LoremTool() {
  const t = useTranslations("common");
  const [unit, setUnit] = useState<LoremUnit>("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStart] = useState(true);
  const [seed, setSeed] = useState(0);
  const text = useMemo(() => generateLorem(unit, count, startWithLorem), [unit, count, startWithLorem, seed]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<LoremUnit> value={unit} defaultValue="paragraphs" onValueChange={setUnit}>
          <TabsList>
            <TabsTrigger value="paragraphs">{t("lorem.paragraphs")}</TabsTrigger>
            <TabsTrigger value="sentences">{t("lorem.sentences")}</TabsTrigger>
            <TabsTrigger value="words">{t("lorem.words")}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-3">
          <label className="text-[13px] text-muted-foreground">{t("count")}</label>
          <Input
            type="number"
            min={1}
            max={500}
            value={count}
            onChange={(e) => setCount(Number(e.target.value) || 1)}
            size="sm"
            className="w-20 text-center tabular-nums"
          />
          <Checkbox
            checked={startWithLorem}
            onChange={(e) => setStart(e.target.checked)}
            label={t("lorem.startWithLorem")}
          />
          <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
            <RefreshCw />
            {t("regenerate")}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex h-8 items-center justify-between">
          <label className="text-sm font-medium">{t("output")}</label>
          <div className="flex items-center gap-2">
            <Badge variant="subtle" size="sm" className="tabular-nums">
              {text.length} {t("chars")}
            </Badge>
            <CopyButton value={text} />
          </div>
        </div>
        <Textarea value={text} readOnly mono={false} className="min-h-[360px] text-[14px] leading-relaxed" />
      </div>
    </div>
  );
}
