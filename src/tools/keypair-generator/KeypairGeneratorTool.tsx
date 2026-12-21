"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import {
  generateKeyPair,
  KEY_ALGOS,
  type KeyAlgo,
  type KeyPairPem,
  type KeyUsage,
} from "./logic";

type Format = "pem" | "jwk";

export default function KeypairGeneratorTool() {
  const [algo, setAlgo] = useState<KeyAlgo>("ECDSA-P256");
  const [usage, setUsage] = useState<KeyUsage>("signing");
  const [format, setFormat] = useState<Format>("pem");
  const [kp, setKp] = useState<KeyPairPem | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const algoInfo = KEY_ALGOS.find((k) => k.value === algo);
  const rsa = algo.startsWith("RSA");

  const handleGenerate = async () => {
    setBusy(true);
    setError("");
    try {
      const pair = await generateKeyPair(algo, rsa ? usage : "signing");
      setKp(pair);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Key generation failed");
      setKp(null);
    } finally {
      setBusy(false);
    }
  };

  const publicText = kp
    ? format === "pem"
      ? kp.publicPem
      : JSON.stringify(kp.publicJwk, null, 2)
    : "";
  const privateText = kp
    ? format === "pem"
      ? kp.privatePem
      : JSON.stringify(kp.privateJwk, null, 2)
    : "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex flex-wrap rounded-md border border-border-strong bg-background/60 p-0.5">
          {KEY_ALGOS.map((a) => (
            <button
              key={a.value}
              type="button"
              onClick={() => setAlgo(a.value)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                algo === a.value
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        {rsa && algoInfo?.supportsEncryption && (
          <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
            {(["signing", "encryption"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUsage(u)}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  usage === u
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        )}

        <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
          {(["pem", "jwk"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                format === f
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={busy}
          className="rounded-md border border-border-strong bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand/20 disabled:opacity-50"
        >
          {busy ? "Generating…" : "Generate"}
        </button>
      </div>

      {error ? (
        <div className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">Public key</label>
            {publicText && <CopyButton value={publicText} />}
          </div>
          <Textarea
            value={publicText}
            readOnly
            placeholder="— click Generate —"
            className="min-h-[320px] font-mono text-[12px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">Private key</label>
            {privateText && <CopyButton value={privateText} />}
          </div>
          <Textarea
            value={privateText}
            readOnly
            placeholder="— click Generate —"
            className="min-h-[320px] font-mono text-[12px]"
          />
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Keys are generated in-browser via Web Crypto and never leave your device.
      </p>
    </div>
  );
}
