"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export default function ImageBase64Tool() {
  const t = useTranslations("tools.image-base64");
  const [dataUrl, setDataUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [mimeType, setMimeType] = useState("");
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((file: File) => {
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Not an image file");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(`File too large (max ${MAX_IMAGE_BYTES / (1024 * 1024)} MB)`);
      return;
    }
    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => setDataUrl(String(reader.result ?? ""));
    reader.onerror = () => setError("Failed to read file");
    reader.readAsDataURL(file);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const copy = () => safeCopyToClipboard(dataUrl);
  const copyCss = () => safeCopyToClipboard(`background-image: url("${dataUrl}");`);

  return (
    <div className="space-y-6">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed transition-colors ${
          dragOver ? "border-brand bg-brand/5" : "border-border hover:bg-muted/50"
        }`}
      >
        <span className="text-sm font-medium">{t("dropzone")}</span>
        <span className="text-xs text-muted-foreground mt-1">{t("or")}</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          className="hidden"
        />
      </label>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
          {error}
        </div>
      )}

      {dataUrl && (
        <>
          <div className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("file")}</span>
              <span className="font-mono">{fileName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("mime")}</span>
              <span className="font-mono">{mimeType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("originalSize")}</span>
              <span className="font-mono">{formatBytes(fileSize)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("encodedSize")}</span>
              <span className="font-mono">{formatBytes(dataUrl.length)}</span>
            </div>
          </div>

          <div className="flex justify-center rounded-md border border-border bg-background p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl} alt="preview" className="max-h-60 object-contain" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">{t("dataUri")}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyCss}
                  className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 transition-colors"
                >
                  {t("copyCss")}
                </button>
                <button
                  type="button"
                  onClick={copy}
                  className="rounded bg-muted px-2 py-1 text-xs font-medium hover:bg-muted/80 transition-colors"
                >
                  {t("copy")}
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={dataUrl}
              className="h-40 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs"
            />
          </div>
        </>
      )}
    </div>
  );
}
