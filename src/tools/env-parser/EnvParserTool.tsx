"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { envToJSON, parseEnv } from "./logic";

export function EnvParserTool() {
  const t = useTranslations("tools.env-parser");
  const [env, setEnv] = useState(`DATABASE_URL=postgres://user:pass@localhost:5432/db
API_KEY=sk-1234567890abcdefghijk
NODE_ENV=production
DEBUG=false`);

  const { entries: parsed, duplicates } = useMemo(() => parseEnv(env), [env]);
  const json = useMemo(() => envToJSON(parsed), [parsed]);

  const copyJSON = () => safeCopyToClipboard(json);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">{t("input")}</label>
        <textarea
          value={env}
          onChange={(e) => setEnv(e.target.value)}
          placeholder={t("placeholder")}
          className="h-40 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground focus-ring"
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">
          {t("parsed")} ({parsed.length})
        </h3>
        <div className="rounded-md border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted">
              <tr>
                <th className="px-3 py-2 text-left font-medium">{t("key")}</th>
                <th className="px-3 py-2 text-left font-medium">{t("value")}</th>
                <th className="px-3 py-2 text-left font-medium">{t("type")}</th>
              </tr>
            </thead>
            <tbody>
              {parsed.map((item) => (
                <tr key={item.key} className="border-b border-border hover:bg-muted/50">
                  <td className="px-3 py-2 font-mono text-brand">{item.key}</td>
                  <td className="px-3 py-2 font-mono text-xs break-all max-w-xs">{item.value}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{item.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {duplicates.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {t("duplicates", { keys: duplicates.join(", ") })}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">{t("jsonOutput")}</label>
        <div className="relative">
          <textarea
            value={json}
            readOnly
            className="h-40 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
          />
          <button
            type="button"
            onClick={copyJSON}
            className="absolute right-2 top-2 rounded bg-muted px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/80 transition-colors"
          >
            {t("copy")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EnvParserTool;
