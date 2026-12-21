"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { createUrlSyncer, readUrlParams } from "@/tools/shared/urlState";
import { listenGlobalToolCommand } from "@/tools/shared/commandBus";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";
import { csvToJson, jsonToCsv, parseCsv, resolveDelimiter } from "./logic";

type Mode = "csv2json" | "json2csv";

export default function CsvJsonTool() {
  const t = useTranslations("tools.csv-json");
  const [mode, setMode] = useState<Mode>("csv2json");
  const [delim, setDelim] = useState("auto");
  const [outputView, setOutputView] = useState<"text" | "table">("text");
  const hydratedFromUrl = useRef(false);
  const [input, setInput] = useState(
    "name,age,city\nAlice,30,Madrid\nBob,25,\"New York\"\nCharlie,35,Lima"
  );

  const activeDelim = useMemo(
    () => resolveDelimiter(delim, mode, input),
    [delim, mode, input],
  );

  const { output, error } = useMemo(() => {
    try {
      if (mode === "csv2json") {
        return { output: JSON.stringify(csvToJson(input, activeDelim), null, 2), error: "" };
      }
      const parsed = JSON.parse(input);
      return { output: jsonToCsv(parsed, activeDelim), error: "" };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [input, mode, activeDelim]);

  const copy = () => safeCopyToClipboard(output);
  const clearTool = () => setInput("");

  useEffect(() => {
    const { i, m, d, v } = readUrlParams(["i", "m", "d", "v"]);
    if (i) setInput(i);
    if (m === "csv2json" || m === "json2csv") setMode(m);
    if (d === "auto" || d === "," || d === ";" || d === "|" || d === "\t") setDelim(d);
    if (v === "text" || v === "table") setOutputView(v);
    hydratedFromUrl.current = true;
  }, []);

  const urlSync = useMemo(
    () => createUrlSyncer({ consumer: "csv-json", payloadParams: ["i"] }),
    [],
  );

  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    urlSync.sync({
      i: input || null,
      m: mode === "csv2json" ? null : mode,
      d: delim === "auto" ? null : delim,
      v: outputView === "text" ? null : outputView,
    });
    return () => urlSync.cancel();
  }, [delim, input, mode, outputView, urlSync]);

  const tableRows = useMemo(() => {
    const csvSource = mode === "csv2json" ? input : output;
    if (!csvSource.trim()) return [];
    try {
      return parseCsv(csvSource, activeDelim);
    } catch {
      return [];
    }
  }, [mode, input, output, activeDelim]);

  const swap = () => {
    setInput(output || input);
    setMode(mode === "csv2json" ? "json2csv" : "csv2json");
  };

  useEffect(() => {
    return listenGlobalToolCommand((command) => {
      if (command === "tool.clear") {
        clearTool();
      } else if (command === "tool.copy-output" && output && !error) {
        safeCopyToClipboard(output);
      }
    });
  }, [error, output]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("csv2json")}
          className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === "csv2json"
              ? "border-brand bg-brand/10 text-brand"
              : "border-border hover:bg-muted"
          }`}
        >
          CSV → JSON
        </button>
        <button
          type="button"
          onClick={() => setMode("json2csv")}
          className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === "json2csv"
              ? "border-brand bg-brand/10 text-brand"
              : "border-border hover:bg-muted"
          }`}
        >
          JSON → CSV
        </button>
        <button
          type="button"
          onClick={swap}
          className="ml-auto rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        >
          ⇄ {t("swap")}
        </button>
        <button
          type="button"
          onClick={() => safeCopyToClipboard(window.location.href)}
          className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        >
          share
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("delimiter")}</label>
        <select
          value={delim}
          onChange={(e) => setDelim(e.target.value)}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm focus-ring"
        >
          <option value="auto">auto detect</option>
          <option value=",">, (comma)</option>
          <option value=";">; (semicolon)</option>
          <option value="|">| (pipe)</option>
          <option value={"\t"}>↹ (tab)</option>
        </select>
        <div className="text-xs text-muted-foreground">active: {activeDelim === "\t" ? "tab" : activeDelim}</div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("input")}</label>
        {mode === "json2csv" ? (
          <JsonCodeInput
            value={input}
            onChange={setInput}
            className="h-48"
          />
        ) : (
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-48 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm focus-ring"
          />
        )}
      </div>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium">{t("output")}</label>
          <div className="flex items-center gap-2">
            <div className="rounded-md border border-border p-0.5">
              <button
                type="button"
                onClick={() => setOutputView("text")}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  outputView === "text" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                text
              </button>
              <button
                type="button"
                onClick={() => setOutputView("table")}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  outputView === "table" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                table
              </button>
            </div>
            <button
              type="button"
              onClick={copy}
              disabled={!output}
              className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 disabled:opacity-40 transition-colors"
            >
              {t("copy")}
            </button>
          </div>
        </div>
        {outputView === "text" ? (
          <pre className="h-60 w-full overflow-auto rounded-md border border-border bg-background px-3 py-2 font-mono text-sm whitespace-pre">
            {output}
          </pre>
        ) : (
          <div className="h-60 overflow-auto rounded-md border border-border">
            {tableRows.length > 0 ? (
              <table className="min-w-full border-collapse text-sm">
                <tbody>
                  {tableRows.map((row, rowIndex) => (
                    <tr key={`r-${rowIndex}`} className="border-b border-border/70">
                      {row.map((cell, cellIndex) => (
                        <td
                          key={`c-${rowIndex}-${cellIndex}`}
                          className={`max-w-[280px] truncate border-r border-border/70 px-3 py-2 align-top ${
                            rowIndex === 0 ? "bg-muted/40 font-medium" : ""
                          }`}
                          title={cell}
                        >
                          {cell || <span className="text-muted-foreground">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="px-3 py-2 text-sm text-muted-foreground">No table preview available.</div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
