"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { decodeBase64, encodeBase64 } from "./logic";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { createUrlSyncer, readUrlParams } from "@/tools/shared/urlState";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { listenGlobalToolCommand } from "@/tools/shared/commandBus";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE = "Hello, browsertools! ¿Todo bien? 🚀";

function detectBase64(input: string): boolean {
  const s = input.trim().replace(/\s+/g, "");
  if (s.length < 4) return false;
  if (!/^[A-Za-z0-9+/]+=*$/.test(s)) return false;
  if (s.length % 4 !== 0) return false;
  try {
    decodeBase64(s);
    return true;
  } catch {
    return false;
  }
}

export default function Base64Tool() {
  const t = useTranslations("common");
  const [input, setInput] = useState("");
  useToolExample(() => setInput(EXAMPLE));
  const [processMode, setProcessMode] = useState<"single" | "batch">("single");
  const [copyFailed, setCopyFailed] = useState(false);
  const hydratedFromUrl = useRef(false);

  const { mode, output, error } = useMemo(() => {
    if (!input) return { mode: "encode" as const, output: "", error: null as string | null };
    if (processMode === "batch") {
      const lines = input.split(/\r?\n/);
      const encoded = lines.map((line) => {
        if (!line) return "";
        const shouldDecode = detectBase64(line);
        try {
          return shouldDecode ? decodeBase64(line.trim()) : encodeBase64(line);
        } catch {
          return line;
        }
      });
      return { mode: "encode" as const, output: encoded.join("\n"), error: null };
    }
    const shouldDecode = detectBase64(input);
    try {
      return shouldDecode
        ? { mode: "decode" as const, output: decodeBase64(input.trim()), error: null }
        : { mode: "encode" as const, output: encodeBase64(input), error: null };
    } catch {
      return {
        mode: shouldDecode ? ("decode" as const) : ("encode" as const),
        output: "",
        error: t("invalidInput"),
      };
    }
  }, [input, processMode, t]);

  useEffect(() => {
    const { i, m } = readUrlParams(["i", "m"]);
    if (i) setInput(i);
    if (m === "single" || m === "batch") setProcessMode(m);
    hydratedFromUrl.current = true;
  }, []);

  const urlSync = useMemo(
    () => createUrlSyncer({ consumer: "base64", payloadParams: ["i"] }),
    [],
  );

  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    urlSync.sync({
      i: input || null,
      m: processMode === "single" ? null : processMode,
    });
    return () => urlSync.cancel();
  }, [input, processMode, urlSync]);

  const clearTool = () => setInput("");

  useEffect(() => {
    return listenGlobalToolCommand((command) => {
      if (command === "tool.clear") {
        clearTool();
      } else if (command === "tool.copy-output" && output && !error) {
        void safeCopyToClipboard(output).then((ok) => {
          setCopyFailed(!ok);
          if (!ok) setTimeout(() => setCopyFailed(false), 2500);
        });
      }
    });
  }, [error, output]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            <span className="text-brand">⟩</span>{" "}
            {processMode === "single" ? "auto" : "batch"} —{" "}
            <span className="text-foreground">{t(mode)}</span>
          </span>
          <Tabs<"single" | "batch">
            value={processMode}
            defaultValue="single"
            onValueChange={setProcessMode}
          >
            <TabsList className="h-8">
              <TabsTrigger value="single" className="h-6 px-2.5 text-[11px]">
                single
              </TabsTrigger>
              <TabsTrigger value="batch" className="h-6 px-2.5 text-[11px]">
                batch
              </TabsTrigger>
            </TabsList>
          </Tabs>
          {copyFailed ? <span className="text-danger">{t("copyFailed")}</span> : null}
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
              ? "one value per line"
              : "Hello world  /  SGVsbG8gd29ybGQ="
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
