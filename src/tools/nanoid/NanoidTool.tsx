"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

const DEFAULT_ALPHABET =
  "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";

function generate(alphabet: string, size: number): string {
  if (!alphabet || size <= 0) return "";
  const mask = (2 << Math.floor(Math.log2(alphabet.length - 1))) - 1;
  const step = Math.ceil((1.6 * mask * size) / alphabet.length);
  let id = "";
  while (id.length < size) {
    const bytes = new Uint8Array(step);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < step && id.length < size; i++) {
      const b = bytes[i] & mask;
      if (b < alphabet.length) id += alphabet[b];
    }
  }
  return id;
}

export default function NanoidTool() {
  const t = useTranslations("tools.nanoid");
  const [size, setSize] = useState(21);
  const [count, setCount] = useState(5);
  const [alphabet, setAlphabet] = useState(DEFAULT_ALPHABET);
  const [ids, setIds] = useState<string[]>([]);

  const gen = useCallback(() => {
    const n = Math.max(1, Math.min(1000, count));
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push(generate(alphabet, size));
    setIds(out);
  }, [alphabet, size, count]);

  const copy = () => safeCopyToClipboard(ids.join("\n"));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">
            {t("size")} ({size})
          </label>
          <input
            type="range"
            min={4}
            max={64}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t("count")}</label>
          <input
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-ring"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium">{t("alphabet")}</label>
          <button
            type="button"
            onClick={() => setAlphabet(DEFAULT_ALPHABET)}
            className="rounded bg-muted px-2 py-0.5 text-xs hover:bg-muted/70 transition-colors"
          >
            {t("reset")}
          </button>
        </div>
        <input
          type="text"
          value={alphabet}
          onChange={(e) => setAlphabet(e.target.value)}
          className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs focus-ring"
        />
      </div>

      <button
        type="button"
        onClick={gen}
        className="w-full rounded-md bg-brand px-4 py-2 font-medium text-background hover:bg-brand/90 transition-colors"
      >
        {t("generate")}
      </button>

      {ids.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium">{t("result")}</label>
            <button
              type="button"
              onClick={copy}
              className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 transition-colors"
            >
              {t("copy")}
            </button>
          </div>
          <pre className="h-60 w-full overflow-auto rounded-md border border-border bg-background px-3 py-2 font-mono text-sm whitespace-pre">
            {ids.join("\n")}
          </pre>
        </div>
      )}
    </div>
  );
}
