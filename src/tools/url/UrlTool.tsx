"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { createUrlSyncer, readUrlParams } from "@/tools/shared/urlState";
import { listenGlobalToolCommand } from "@/tools/shared/commandBus";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE = "https://example.com/search?q=café & té&page=2";

type UrlAction = "encode" | "decode";
type UrlPart = "component" | "path" | "query" | "fragment";
type ProcessMode = "single" | "batch";

function transformByPart(input: string, action: UrlAction, part: UrlPart): string {
  if (part === "component" || part === "fragment") {
    return action === "encode"
      ? encodeURIComponent(input)
      : decodeURIComponent(input);
  }

  if (part === "path") {
    const segments = input.split("/");
    return segments
      .map((segment) =>
        action === "encode"
          ? encodeURIComponent(segment)
          : decodeURIComponent(segment),
      )
      .join("/");
  }

  const normalized = input.startsWith("?") ? input.slice(1) : input;
  const pairs = normalized.length > 0 ? normalized.split("&") : [""];
  return pairs
    .map((pair) => {
      const idx = pair.indexOf("=");
      const rawK = idx >= 0 ? pair.slice(0, idx) : pair;
      const rawV = idx >= 0 ? pair.slice(idx + 1) : "";
      const k = action === "encode" ? encodeURIComponent(rawK) : decodeURIComponent(rawK);
      const v = action === "encode" ? encodeURIComponent(rawV) : decodeURIComponent(rawV);
      return idx >= 0 ? `${k}=${v}` : k;
    })
    .join("&");
}

export default function UrlTool() {
  const t = useTranslations("common");
  const [input, setInput] = useState("");
  useToolExample(() => setInput(EXAMPLE));
  const [action, setAction] = useState<UrlAction>("encode");
  const [part, setPart] = useState<UrlPart>("component");
  const [processMode, setProcessMode] = useState<ProcessMode>("single");
  const hydratedFromUrl = useRef(false);

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: null as string | null };
    if (processMode === "batch") {
      const lines = input.split(/\r?\n/);
      const transformed = lines.map((line) => {
        if (!line) return "";
        try {
          return transformByPart(line, action, part);
        } catch {
          return line;
        }
      });
      return { output: transformed.join("\n"), error: null };
    }
    try {
      return { output: transformByPart(input, action, part), error: null };
    } catch {
      return {
        output: "",
        error: t("invalidInput"),
      };
    }
  }, [action, input, part, processMode, t]);

  useEffect(() => {
    const { i, a, p, m } = readUrlParams(["i", "a", "p", "m"]);
    if (i) setInput(i);
    if (a === "encode" || a === "decode") setAction(a);
    if (p === "component" || p === "path" || p === "query" || p === "fragment") {
      setPart(p);
    }
    if (m === "single" || m === "batch") setProcessMode(m);
    hydratedFromUrl.current = true;
  }, []);

  const urlSync = useMemo(
    () => createUrlSyncer({ consumer: "url", payloadParams: ["i"] }),
    [],
  );

  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    urlSync.sync({
      i: input || null,
      a: action === "encode" ? null : action,
      p: part === "component" ? null : part,
      m: processMode === "single" ? null : processMode,
    });
    return () => urlSync.cancel();
  }, [action, input, part, processMode, urlSync]);

  const clearTool = () => setInput("");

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
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            <span className="text-brand">⟩</span> {action}
          </span>
          <Tabs<UrlAction> value={action} defaultValue="encode" onValueChange={setAction}>
            <TabsList className="h-8">
              <TabsTrigger value="encode" className="h-6 px-2.5 text-[11px]">Encode</TabsTrigger>
              <TabsTrigger value="decode" className="h-6 px-2.5 text-[11px]">Decode</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs<UrlPart> value={part} defaultValue="component" onValueChange={setPart}>
            <TabsList className="h-8">
              <TabsTrigger value="component" className="h-6 px-2.5 text-[11px]">Component</TabsTrigger>
              <TabsTrigger value="path" className="h-6 px-2.5 text-[11px]">Path</TabsTrigger>
              <TabsTrigger value="query" className="h-6 px-2.5 text-[11px]">Query</TabsTrigger>
              <TabsTrigger value="fragment" className="h-6 px-2.5 text-[11px]">Fragment</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs<ProcessMode> value={processMode} defaultValue="single" onValueChange={setProcessMode}>
            <TabsList className="h-8">
              <TabsTrigger value="single" className="h-6 px-2.5 text-[11px]">Single</TabsTrigger>
              <TabsTrigger value="batch" className="h-6 px-2.5 text-[11px]">Batch</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => safeCopyToClipboard(window.location.href)}
            className="text-muted-foreground/70 hover:text-foreground"
          >
            [share]
          </button>
          <button
            type="button"
            onClick={clearTool}
            disabled={!input}
            className="text-muted-foreground/70 hover:text-foreground disabled:opacity-30"
          >
            [{t("clear")}]
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            processMode === "batch"
              ? "one URL value per line"
              : "hello world?=&  /  users/john doe  /  q=hello world"
          }
          className="min-h-[280px] font-mono text-[13px]"
          aria-label={t("input")}
        />
        <div className="relative">
          <Textarea
            value={error ?? output}
            readOnly
            invalid={Boolean(error)}
            className="min-h-[280px] font-mono text-[13px]"
            placeholder="—"
            aria-label={t("output")}
          />
          {output && !error && (
            <div className="absolute right-2 top-2">
              <CopyButton value={output} />
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
