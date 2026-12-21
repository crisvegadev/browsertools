"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Shuffle } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { allHashes, allHashesBytes, type HashAlgo } from "./logic";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE = "The quick brown fox jumps over the lazy dog";

const ALGOS: HashAlgo[] = ["SHA-256", "SHA-384", "SHA-512"];

function randomHex(bytes: number): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function HashTool() {
  const t = useTranslations("common");
  const [input, setInput] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  useToolExample(() => {
    setFileName("");
    setFileBuffer(null);
    setInput(EXAMPLE);
  });
  const [hashes, setHashes] = useState<Record<HashAlgo, string>>({
    "SHA-256": "",
    "SHA-384": "",
    "SHA-512": "",
  });

  useEffect(() => {
    if (!input && !fileBuffer) {
      setHashes({ "SHA-256": "", "SHA-384": "", "SHA-512": "" });
      return;
    }
    let cancelled = false;
    const run = fileBuffer ? allHashesBytes(fileBuffer) : allHashes(input);
    run
      .then((h) => {
        if (!cancelled) setHashes(h);
      })
      .catch(() => {
        if (!cancelled) setHashes({ "SHA-256": "", "SHA-384": "", "SHA-512": "" });
      });
    return () => {
      cancelled = true;
    };
  }, [fileBuffer, input]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
        <span>
          <span className="text-brand">⟩</span> {input.length} chars ·{" "}
          {new Blob([input]).size} bytes
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFileBuffer(null);
              setFileName("");
              setInput(randomHex(32));
            }}
            className="inline-flex items-center gap-1 text-muted-foreground/70 hover:text-brand"
            aria-label="Generate random input"
          >
            <Shuffle className="size-3" />
            [random]
          </button>
          <button
            type="button"
            onClick={() => {
              setInput("");
              setFileBuffer(null);
              setFileName("");
            }}
            disabled={!input && !fileBuffer}
            className="text-muted-foreground/70 hover:text-foreground disabled:opacity-30"
          >
            [{t("clear")}]
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <label className="cursor-pointer rounded border border-border px-2 py-1 hover:text-foreground">
          [select file]
          <input
            type="file"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const ab = await file.arrayBuffer();
              setFileBuffer(ab);
              setFileName(file.name);
              setInput("");
              e.currentTarget.value = "";
            }}
          />
        </label>
        <span>{fileName ? `file: ${fileName}` : "mode: text input"}</span>
      </div>

      <Textarea
        value={input}
        onChange={(e) => {
          setFileBuffer(null);
          setFileName("");
          setInput(e.target.value);
        }}
        disabled={Boolean(fileBuffer)}
        placeholder="Type or paste text…"
        className="min-h-[120px]"
      />

      <div className="divide-y divide-border/60 rounded-md border border-border bg-card/40 font-mono text-[12.5px]">
        {ALGOS.map((a) => (
          <div
            key={a}
            className="grid grid-cols-[80px_1fr_auto] items-center gap-3 px-3 py-2.5"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
              {a}
            </span>
            <span className="min-w-0 truncate text-foreground/90">
              {hashes[a] || <span className="text-muted-foreground">—</span>}
            </span>
            <CopyButton value={hashes[a]} />
          </div>
        ))}
      </div>

    </div>
  );
}
