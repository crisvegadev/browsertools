"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

function stats(text: string) {
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, "").length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text === "" ? 0 : text.split(/\r\n|\r|\n/).length;
  const sentences = text
    .split(/[.!?]+\s/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const paragraphs = text
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const avgWordLen = words ? charsNoSpace / words : 0;
  const readingMin = Math.max(1, Math.ceil(words / 200));
  const speakingMin = Math.max(1, Math.ceil(words / 130));
  return {
    chars,
    charsNoSpace,
    words,
    lines,
    sentences,
    paragraphs,
    avgWordLen,
    readingMin,
    speakingMin,
  };
}

function topWords(text: string, limit = 10): Array<[string, number]> {
  const freq: Record<string, number> = {};
  const words = text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
  for (const w of words) freq[w] = (freq[w] ?? 0) + 1;
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

export default function TextStatsTool() {
  const t = useTranslations("tools.text-stats");
  const [text, setText] = useState(
    "El conocimiento compartido es la semilla del progreso. Herramientas simples, privadas y rápidas permiten a las personas resolver problemas sin ceder sus datos. Escribe aquí tu texto y observa las estadísticas actualizarse en tiempo real."
  );

  const s = useMemo(() => stats(text), [text]);
  const top = useMemo(() => topWords(text), [text]);

  const rows: Array<[string, string | number]> = [
    [t("chars"), s.chars],
    [t("charsNoSpace"), s.charsNoSpace],
    [t("words"), s.words],
    [t("lines"), s.lines],
    [t("sentences"), s.sentences],
    [t("paragraphs"), s.paragraphs],
    [t("avgWordLen"), s.avgWordLen.toFixed(2)],
    [t("readingTime"), `${s.readingMin} min`],
    [t("speakingTime"), `${s.speakingMin} min`],
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("input")}</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-48 w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-ring"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="rounded-md border border-border bg-background px-3 py-2"
          >
            <div className="text-xs text-muted-foreground">{k}</div>
            <div className="mt-1 font-mono text-lg text-foreground">{v}</div>
          </div>
        ))}
      </div>

      {top.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">{t("topWords")}</h3>
          <div className="rounded-md border border-border overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {top.map(([w, n]) => (
                  <tr key={w} className="border-b border-border last:border-0">
                    <td className="px-3 py-1.5 font-mono text-brand">{w}</td>
                    <td className="px-3 py-1.5 text-right text-muted-foreground">{n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
