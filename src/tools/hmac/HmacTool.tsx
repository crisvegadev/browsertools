"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Input } from "@/components/ui/Input";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE_MESSAGE = '{"event":"order.paid","id":"ord_123"}';
const EXAMPLE_KEY = "example-webhook-secret";

type Algo = "SHA-256" | "SHA-384" | "SHA-512";
type OutFmt = "hex" | "base64";
type InFmt = "utf8" | "hex" | "base64";

const ALGOS: Algo[] = ["SHA-256", "SHA-384", "SHA-512"];

function bufToHex(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  const parts = new Array<string>(b.length);
  for (let i = 0; i < b.length; i++) parts[i] = b[i].toString(16).padStart(2, "0");
  return parts.join("");
}

function bufToB64(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < b.length; i += CHUNK) {
    parts.push(String.fromCharCode(...b.subarray(i, i + CHUNK)));
  }
  return btoa(parts.join(""));
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function decodeInput(value: string, format: InFmt): ArrayBuffer {
  if (format === "utf8") return toArrayBuffer(new TextEncoder().encode(value));
  if (format === "hex") {
    const s = value.replace(/\s+/g, "");
    if (s.length % 2 !== 0 || /[^0-9a-fA-F]/.test(s)) {
      throw new Error("Invalid hex input");
    }
    const out = new Uint8Array(s.length / 2);
    for (let i = 0; i < s.length; i += 2) {
      out[i / 2] = parseInt(s.slice(i, i + 2), 16);
    }
    return toArrayBuffer(out);
  }
  try {
    const raw = atob(value.replace(/\s+/g, ""));
    return toArrayBuffer(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
  } catch {
    throw new Error("Invalid base64 input");
  }
}

export default function HmacTool() {
  const [message, setMessage] = useState("");
  const [key, setKey] = useState("");
  const [algo, setAlgo] = useState<Algo>("SHA-256");
  const [fmt, setFmt] = useState<OutFmt>("hex");
  const [keyFmt, setKeyFmt] = useState<InFmt>("utf8");
  const [msgFmt, setMsgFmt] = useState<InFmt>("utf8");
  const [out, setOut] = useState("");
  const [error, setError] = useState<string | null>(null);
  useToolExample(() => {
    setMsgFmt("utf8");
    setKeyFmt("utf8");
    setMessage(EXAMPLE_MESSAGE);
    setKey(EXAMPLE_KEY);
  });

  useEffect(() => {
    if (!message || !key) {
      setOut("");
      setError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const keyBytes = decodeInput(key, keyFmt);
        const messageBytes = decodeInput(message, msgFmt);
        const k = await crypto.subtle.importKey(
          "raw",
          keyBytes,
          { name: "HMAC", hash: algo },
          false,
          ["sign"],
        );
        const sig = await crypto.subtle.sign("HMAC", k, messageBytes);
        if (cancelled) return;
        setOut(fmt === "hex" ? bufToHex(sig) : bufToB64(sig));
        setError(null);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [message, key, algo, fmt, keyFmt, msgFmt]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <span className="text-muted-foreground">
          <span className="text-brand">⟩</span> algo
        </span>
        <div className="flex gap-1">
          {ALGOS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`rounded-[4px] border px-2 py-1 text-[11px] transition-colors ${
                algo === a
                  ? "border-brand bg-brand/10 text-brand"
                  : "border-border-strong text-muted-foreground hover:text-foreground"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <span className="ml-4 text-muted-foreground">output</span>
        {(["hex", "base64"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFmt(f)}
            className={`rounded-[4px] border px-2 py-1 text-[11px] transition-colors ${
              fmt === f
                ? "border-brand bg-brand/10 text-brand"
                : "border-border-strong text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            secret key
          </label>
          <Input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="my-secret-key"
            className="font-mono"
            type="password"
          />
          <div className="flex gap-1 font-mono text-[11px]">
            {(["utf8", "hex", "base64"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setKeyFmt(f)}
                className={`rounded-[4px] border px-2 py-0.5 transition-colors ${
                  keyFmt === f
                    ? "border-brand bg-brand/10 text-brand"
                    : "border-border-strong text-muted-foreground hover:text-foreground"
                }`}
              >
                key:{f}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            message
          </label>
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="payload to sign"
            className="font-mono"
          />
          <div className="flex gap-1 font-mono text-[11px]">
            {(["utf8", "hex", "base64"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setMsgFmt(f)}
                className={`rounded-[4px] border px-2 py-0.5 transition-colors ${
                  msgFmt === f
                    ? "border-brand bg-brand/10 text-brand"
                    : "border-border-strong text-muted-foreground hover:text-foreground"
                }`}
              >
                msg:{f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="uppercase tracking-[0.12em] text-muted-foreground">
            signature · {fmt}
          </span>
          {out && <CopyButton value={out} />}
        </div>
        <Textarea
          value={error ? `ERROR: ${error}` : out}
          readOnly
          invalid={Boolean(error)}
          className="min-h-[120px]"
          placeholder="—"
        />
      </div>
    </div>
  );
}
