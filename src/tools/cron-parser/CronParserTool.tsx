"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { parseCron } from "./logic";
import { describeCron, describeError, renderLines } from "./describe";

export function CronParserTool() {
  const t = useTranslations("tools.cron-parser");
  const [cron, setCron] = useState("0 0 * * *");
  const [explanation, setExplanation] = useState("");

  const EXAMPLES = [
    { expr: "0 0 * * *", descKey: "exampleDescs.midnight" },
    { expr: "0 9 * * 1-5", descKey: "exampleDescs.weekday9" },
    { expr: "*/5 * * * *", descKey: "exampleDescs.every5min" },
    { expr: "0 */6 * * *", descKey: "exampleDescs.every6h" },
  ] as const;

  /** Parse, then compose the explanation from message keys and parsed values. */
  const explain = (expr: string) => {
    const parsed = parseCron(expr);
    const lines = parsed.ok ? describeCron(parsed) : [describeError(parsed)];
    setExplanation(renderLines(lines, (key, values) => t(key, values)));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">{t("expression")}</label>
        <input
          value={cron}
          onChange={(e) => setCron(e.target.value)}
          onBlur={() => explain(cron)}
          placeholder="0 0 * * *"
          className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground focus-ring"
        />
        <p className="text-xs text-muted-foreground">{t("format")}</p>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">{t("explanation")}</h3>
        <div className="rounded-md border border-border bg-background p-3 font-mono text-sm whitespace-pre-wrap text-foreground">
          {explanation || t("placeholderEmpty")}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">{t("examples")}</h3>
        <div className="space-y-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.expr}
              onClick={() => {
                setCron(ex.expr);
                explain(ex.expr);
              }}
              className="block w-full rounded-md border border-border bg-background px-3 py-2 text-left text-sm hover:bg-muted transition-colors"
            >
              <code className="font-mono text-brand">{ex.expr}</code>
              <p className="text-xs text-muted-foreground">{t(ex.descKey)}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CronParserTool;
