"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { parseUA } from "./logic";

export default function UserAgentTool() {
  const t = useTranslations("tools.user-agent");
  const [ua, setUa] = useState("");

  useEffect(() => {
    if (typeof navigator !== "undefined") setUa(navigator.userAgent);
  }, []);

  const parsed = useMemo(() => (ua ? parseUA(ua) : null), [ua]);

  const rows: Array<[string, string]> = parsed
    ? [
        [t("browser"), `${parsed.browser.name} ${parsed.browser.version}`.trim()],
        [t("os"), `${parsed.os.name} ${parsed.os.version}`.trim()],
        [
          t("device"),
          [parsed.device.type, parsed.device.vendor, parsed.device.model]
            .filter(Boolean)
            .join(" · "),
        ],
        [t("engine"), `${parsed.engine.name} ${parsed.engine.version}`.trim()],
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("input")}</label>
        <textarea
          value={ua}
          onChange={(e) => setUa(e.target.value)}
          className="h-24 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs focus-ring"
        />
      </div>

      {parsed && (
        <div className="rounded-md border border-border overflow-hidden">
          <table className="w-full text-sm">
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k} className="border-b border-border last:border-0">
                  <td className="px-3 py-2 font-medium w-40 text-muted-foreground">{k}</td>
                  <td className="px-3 py-2 font-mono">{v || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
