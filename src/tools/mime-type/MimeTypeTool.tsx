"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

const MIMES: Record<string, string> = {
  // text
  txt: "text/plain",
  csv: "text/csv",
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  js: "text/javascript",
  mjs: "text/javascript",
  ts: "application/typescript",
  md: "text/markdown",
  xml: "application/xml",
  // app
  json: "application/json",
  yaml: "application/yaml",
  yml: "application/yaml",
  toml: "application/toml",
  pdf: "application/pdf",
  zip: "application/zip",
  tar: "application/x-tar",
  gz: "application/gzip",
  "7z": "application/x-7z-compressed",
  rar: "application/vnd.rar",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text",
  rtf: "application/rtf",
  epub: "application/epub+zip",
  wasm: "application/wasm",
  // image
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
  ico: "image/vnd.microsoft.icon",
  bmp: "image/bmp",
  tif: "image/tiff",
  tiff: "image/tiff",
  heic: "image/heic",
  // audio
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  m4a: "audio/mp4",
  aac: "audio/aac",
  weba: "audio/webm",
  // video
  mp4: "video/mp4",
  webm: "video/webm",
  mkv: "video/x-matroska",
  mov: "video/quicktime",
  avi: "video/x-msvideo",
  flv: "video/x-flv",
  // fonts
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  otf: "font/otf",
  eot: "application/vnd.ms-fontobject",
};

export default function MimeTypeTool() {
  const t = useTranslations("tools.mime-type");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\./, "");
    if (!q) return Object.entries(MIMES).slice(0, 40);
    return Object.entries(MIMES).filter(
      ([ext, mime]) => ext.includes(q) || mime.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium">{t("search")}</label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("placeholder")}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus-ring"
        />
      </div>

      <div className="rounded-md border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t("extension")}</th>
              <th className="px-3 py-2 text-left font-medium">{t("mime")}</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-center text-muted-foreground">
                  {t("none")}
                </td>
              </tr>
            ) : (
              results.map(([ext, mime]) => (
                <tr key={ext} className="border-b border-border last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2 font-mono text-brand">.{ext}</td>
                  <td className="px-3 py-2 font-mono text-xs">{mime}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => safeCopyToClipboard(mime)}
                      className="rounded bg-muted px-2 py-0.5 text-xs hover:bg-muted/70 transition-colors"
                    >
                      {t("copy")}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">{t("count", { count: results.length })}</p>
    </div>
  );
}
