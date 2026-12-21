"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { minifyCss } from "./logic";

export function CssMinifierTool() {
  const t = useTranslations("tools.css-minifier");
  const [css, setCss] = useState(
    `body {
  margin: 0;
  padding: 0;
  font-family: Arial, sans-serif;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}`
  );

  const minified = useMemo(() => minifyCss(css), [css]);

  const sizeBefore = new Blob([css]).size;
  const sizeAfter = new Blob([minified]).size;
  const savings = ((1 - sizeAfter / sizeBefore) * 100).toFixed(1);

  const copy = () => safeCopyToClipboard(minified);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            {t("input")}
          </label>
          <textarea
            value={css}
            onChange={(e) => setCss(e.target.value)}
            placeholder={t("placeholder")}
            className="h-64 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder-muted-foreground focus-ring"
          />
          <p className="text-xs text-muted-foreground">
            {t("size")}: {sizeBefore} bytes
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            {t("output")}
          </label>
          <div className="relative">
            <textarea
              value={minified}
              readOnly
              className="h-64 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
            />
            <button
              type="button"
              onClick={copy}
              className="absolute right-2 top-2 rounded bg-muted px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/80 transition-colors"
            >
              {t("copy")}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("size")}: {sizeAfter} bytes ({savings}% {t("saved")})
          </p>
        </div>
      </div>
    </div>
  );
}

export default CssMinifierTool;
