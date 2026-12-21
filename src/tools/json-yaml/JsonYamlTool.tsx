"use client";

import { useMemo, useState } from "react";
import YAML from "js-yaml";
import { useTranslations } from "next-intl";
import { ArrowLeftRight, Eraser, FileText } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";

type Dir = "json-to-yaml" | "yaml-to-json";

export default function JsonYamlTool() {
  const t = useTranslations("common");
  const [dir, setDir] = useState<Dir>("json-to-yaml");
  const [input, setInput] = useState("");

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      if (dir === "json-to-yaml") {
        const data = JSON.parse(input);
        return { output: YAML.dump(data, { indent: 2, lineWidth: 120 }), error: null };
      }
      const data = YAML.load(input);
      return { output: JSON.stringify(data, null, 2), error: null };
    } catch (e) {
      return { output: "", error: (e as Error).message };
    }
  }, [input, dir]);

  const swap = () => {
    if (!output || error) return;
    setInput(output);
    setDir((d) => (d === "json-to-yaml" ? "yaml-to-json" : "json-to-yaml"));
  };

  const inLabel = dir === "json-to-yaml" ? "JSON" : "YAML";
  const outLabel = dir === "json-to-yaml" ? "YAML" : "JSON";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Dir> value={dir} defaultValue="json-to-yaml" onValueChange={setDir}>
          <TabsList>
            <TabsTrigger value="json-to-yaml">JSON → YAML</TabsTrigger>
            <TabsTrigger value="yaml-to-json">YAML → JSON</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={swap} disabled={!output || Boolean(error)}>
            <ArrowLeftRight />
            {t("swap")}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
            <Eraser />
            {t("clear")}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex min-h-[360px] flex-col gap-2">
          <div className="flex h-8 items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium">
              <FileText className="size-4 text-muted-foreground" />
              {inLabel}
            </label>
            <Badge variant={error ? "danger" : "subtle"} size="sm" className="tabular-nums">
              {error ? "invalid" : `${input.length} chars`}
            </Badge>
          </div>
          {dir === "json-to-yaml" ? (
            <JsonCodeInput
              value={input}
              onChange={setInput}
              invalid={Boolean(error)}
              placeholder='{"name": "browsertools", "private": true}'
              className="flex-1 min-h-[320px]"
            />
          ) : (
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              invalid={Boolean(error)}
              placeholder={"name: browsertools\nprivate: true"}
              className="flex-1 min-h-[320px]"
            />
          )}
        </div>
        <div className="flex min-h-[360px] flex-col gap-2">
          <div className="flex h-8 items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium">
              <FileText className="size-4 text-muted-foreground" />
              {outLabel}
            </label>
            <div className="flex items-center gap-2">
              <Badge variant="subtle" size="sm" className="tabular-nums">
                {output.length} chars
              </Badge>
              <CopyButton value={output} />
            </div>
          </div>
          <Textarea
            value={error ?? output}
            readOnly
            invalid={Boolean(error)}
            className="flex-1 min-h-[320px]"
            placeholder="—"
          />
        </div>
      </div>
    </div>
  );
}
