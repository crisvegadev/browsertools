"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Download, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import {
  familyOf,
  generateKeyPair,
  KEY_FAMILIES,
  keyFileName,
  type KeyAlgo,
  type KeyFamilyId,
  type KeyFormat,
  type KeyKind,
  type KeyPairPem,
  type KeyUsage,
} from "./logic";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex w-fit rounded-md border border-border-strong bg-background/60 p-0.5"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded px-2.5 py-1 text-xs font-medium transition-colors focus-ring",
              value === option.value
                ? "bg-muted text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function downloadText(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export default function KeypairGeneratorTool() {
  const t = useTranslations("tools.keypair-generator");
  const [algo, setAlgo] = useState<KeyAlgo>("ECDSA-P256");
  const [usage, setUsage] = useState<KeyUsage>("signing");
  const [format, setFormat] = useState<KeyFormat>("pem");
  const [kp, setKp] = useState<KeyPairPem | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef(0);

  const family = familyOf(algo);
  const effectiveUsage: KeyUsage = family.supportsEncryption ? usage : "signing";

  const generate = useCallback(async () => {
    const request = ++requestRef.current;
    setBusy(true);
    setError("");
    try {
      const pair = await generateKeyPair(algo, effectiveUsage);
      if (request === requestRef.current) setKp(pair);
    } catch {
      if (request === requestRef.current) {
        setKp(null);
        setError(t("error"));
      }
    } finally {
      if (request === requestRef.current) setBusy(false);
    }
  }, [algo, effectiveUsage, t]);

  // A fresh pair on load and whenever the key type changes; the format only changes the view.
  useEffect(() => {
    void generate();
  }, [generate]);

  const selectFamily = (id: KeyFamilyId) => {
    const next = KEY_FAMILIES.find((f) => f.id === id);
    if (next && next.id !== family.id) setAlgo(next.variants[0].algo);
  };

  const keyText = (kind: KeyKind) => {
    if (!kp) return "";
    if (format === "pem") return kind === "public" ? kp.publicPem : kp.privatePem;
    return JSON.stringify(kind === "public" ? kp.publicJwk : kp.privateJwk, null, 2);
  };

  const panels: { kind: KeyKind; title: string; hint: string }[] = [
    { kind: "public", title: t("publicKey"), hint: t("publicHint") },
    { kind: "private", title: t("privateKey"), hint: t("privateHint") },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-lg border border-border/70 bg-card/40 p-3 sm:p-4">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <Segmented
            label={t("algorithm")}
            options={KEY_FAMILIES.map((f) => ({ value: f.id, label: f.id }))}
            value={family.id}
            onChange={selectFamily}
          />
          {family.variants.length > 1 ? (
            <Segmented
              label={family.id === "RSA" ? t("size") : t("curve")}
              options={family.variants.map((v) => ({ value: v.algo, label: v.label }))}
              value={algo}
              onChange={setAlgo}
            />
          ) : null}
          {family.supportsEncryption ? (
            <Segmented
              label={t("usage")}
              options={[
                { value: "signing", label: t("signing") },
                { value: "encryption", label: t("encryption") },
              ]}
              value={usage}
              onChange={setUsage}
            />
          ) : null}
          <Segmented
            label={t("format")}
            options={[
              { value: "pem", label: "PEM" },
              { value: "jwk", label: "JWK" },
            ]}
            value={format}
            onChange={setFormat}
          />
          <Button
            variant="brand"
            size="sm"
            onClick={() => void generate()}
            disabled={busy}
            className="sm:ml-auto"
          >
            {busy ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            {busy ? t("generating") : t("generate")}
          </Button>
        </div>
        <p className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
          <KeyRound className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden />
          <span>
            {t(`familyHint.${family.id}`)} {t(`formatHint.${format}`)}
          </span>
        </p>
      </div>

      {error ? (
        <div role="alert" className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {panels.map(({ kind, title, hint }) => {
          const text = keyText(kind);
          return (
            <section key={kind} className="flex flex-col gap-2" aria-label={title}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-medium">{title}</h2>
                  {kind === "private" ? (
                    <Badge variant="danger" size="sm">
                      {t("secret")}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex items-center gap-1.5">
                  <CopyButton value={text} />
                  <Button
                    variant="subtle"
                    size="sm"
                    disabled={!text}
                    onClick={() => downloadText(keyFileName(algo, kind, format), text)}
                  >
                    <Download />
                    {t("download")}
                  </Button>
                </div>
              </div>
              <p className="text-[12px] text-muted-foreground">{hint}</p>
              <Textarea
                value={text}
                readOnly
                aria-busy={busy}
                placeholder={busy ? t("generating") : ""}
                className={cn(
                  "min-h-[300px] font-mono text-[12px] transition-opacity",
                  busy && "opacity-50",
                )}
              />
            </section>
          );
        })}
      </div>

      <p className="text-[11px] text-muted-foreground">{t("footer")}</p>
    </div>
  );
}
