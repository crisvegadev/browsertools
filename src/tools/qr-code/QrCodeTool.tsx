"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export function QrCodeTool() {
  const t = useTranslations("tools");
  const [input, setInput] = useState("https://browsertools.dev");
  const [size, setSize] = useState(300);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const presets = [
    { name: "URL", value: "https://browsertools.dev" },
    { name: "Email", value: "mailto:hello@example.com?subject=Hello" },
    { name: "WiFi", value: "WIFI:T:WPA;S:MyWiFi;P:supersecret;;" },
    { name: "vCard", value: "BEGIN:VCARD\nVERSION:3.0\nFN:John Doe\nTEL:+123456789\nEMAIL:john@example.com\nEND:VCARD" },
    { name: "WhatsApp", value: "https://wa.me/1234567890" },
    { name: "Geo", value: "geo:40.4168,-3.7038" },
  ];

  const generateQR = async () => {
    if (!input.trim()) return;
    try {
      const QRCode = (await import("qrcode")).default;
      QRCode.toDataURL(
        input,
        { width: size, margin: 1 },
        (err: Error | null | undefined, url: string) => {
          if (!err) setQrDataUrl(url);
        }
      );
    } catch (err) {
      console.error("QR generation error:", err);
    }
  };

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `qr-code-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          {t("qr-code.text")}
        </label>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setInput(p.value)}
              className="rounded-[5px] border border-border px-2 py-1 text-[11px] font-mono text-muted-foreground transition-colors hover:text-foreground"
            >
              {p.name}
            </button>
          ))}
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.ctrlKey && generateQR()}
          placeholder={t("qr-code.placeholder")}
          className="h-20 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder-muted-foreground focus-ring"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          {t("qr-code.size")} ({size}px)
        </label>
        <input
          type="range"
          min="100"
          max="500"
          step="50"
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <button
        onClick={generateQR}
        className="w-full rounded-md bg-brand px-4 py-2 font-medium text-background hover:bg-brand/90 transition-colors"
      >
        {t("qr-code.generate")}
      </button>

      {qrDataUrl && (
        <div className="space-y-4">
          <div className="flex justify-center rounded-md border border-border bg-background p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="QR Code" />
          </div>
          <button
            onClick={downloadQR}
            className="w-full rounded-md border border-border px-4 py-2 font-medium text-foreground hover:bg-muted transition-colors"
          >
            {t("qr-code.download")}
          </button>
        </div>
      )}
    </div>
  );
}

export default QrCodeTool;
