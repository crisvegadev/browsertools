"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

export function XmlFormatterTool() {
  const t = useTranslations("tools.xml-formatter");
  const [xml, setXml] = useState(
    '<?xml version="1.0"?><root><item id="1"><name>Tool</name></item></root>'
  );
  const [error, setError] = useState("");

  const formatted = useMemo(() => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xml, "application/xml");

      if (doc.getElementsByTagName("parsererror").length > 0) {
        throw new Error("Invalid XML");
      }

      const serializer = new XMLSerializer();
      let result = serializer.serializeToString(doc);

      result = result.replace(/></g, ">\n<");
      let indent = 0;
      const lines = result.split("\n");
      result = lines
        .map((line) => {
          if (line.startsWith("</")) indent--;
          const out = "  ".repeat(Math.max(0, indent)) + line.trim();
          if (line.startsWith("<") && !line.startsWith("</") && !line.endsWith("/>")) {
            indent++;
          }
          return out;
        })
        .join("\n");

      return { ok: true as const, value: result };
    } catch {
      return { ok: false as const, value: xml };
    }
  }, [xml]);

  useEffect(() => {
    setError(formatted.ok ? "" : t("invalid"));
  }, [formatted, t]);

  const copy = () => safeCopyToClipboard(formatted.value);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            {t("input")}
          </label>
          <textarea
            value={xml}
            onChange={(e) => setXml(e.target.value)}
            placeholder={t.raw("placeholder") as string}
            className="h-64 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder-muted-foreground focus-ring"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            {t("output")}
          </label>
          <div className="relative">
            <textarea
              value={formatted.value}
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
        </div>
      </div>
    </div>
  );
}

export default XmlFormatterTool;
