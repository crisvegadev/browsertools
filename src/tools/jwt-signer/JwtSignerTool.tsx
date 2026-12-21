"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { type JwtAlgo, nowSeconds, signJwt, verifyJwt } from "./logic";

type Mode = "sign" | "verify";

const ALGOS: JwtAlgo[] = ["HS256", "HS384", "HS512"];

const SAMPLE_PAYLOAD = JSON.stringify(
  { sub: "1234567890", name: "Ada Lovelace", iat: nowSeconds() },
  null,
  2,
);

export default function JwtSignerTool() {
  const [mode, setMode] = useState<Mode>("sign");
  const [algo, setAlgo] = useState<JwtAlgo>("HS256");
  const [secret, setSecret] = useState("your-256-bit-secret");
  const [payload, setPayload] = useState(SAMPLE_PAYLOAD);
  const [token, setToken] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    let cancelled = false;
    setError("");
    setInfo("");
    if (mode === "sign") {
      if (!payload.trim()) {
        setOutput("");
        return;
      }
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(payload) as Record<string, unknown>;
      } catch (e) {
        setOutput("");
        setError(e instanceof Error ? e.message : "Invalid JSON payload");
        return;
      }
      signJwt({}, parsed, secret, algo)
        .then((jwt) => {
          if (!cancelled) setOutput(jwt);
        })
        .catch((e: unknown) => {
          if (!cancelled) setError(e instanceof Error ? e.message : "Sign failed");
        });
    } else {
      if (!token.trim()) {
        setOutput("");
        return;
      }
      verifyJwt(token, secret)
        .then((r) => {
          if (cancelled) return;
          setOutput(
            JSON.stringify(
              { header: r.header, payload: r.payload },
              null,
              2,
            ),
          );
          if (r.valid) setInfo("Signature valid");
          else setError(r.reason ?? "Invalid signature");
        })
        .catch((e: unknown) => {
          if (!cancelled) setError(e instanceof Error ? e.message : "Verify failed");
        });
    }
    return () => {
      cancelled = true;
    };
  }, [mode, algo, secret, payload, token]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
          {(["sign", "verify"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                mode === m
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-md border border-border-strong bg-background/60 p-0.5">
          {ALGOS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              disabled={mode === "verify"}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors disabled:opacity-40 ${
                algo === a
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-muted-foreground">
          {mode === "verify" ? "alg taken from token header" : ""}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          {mode === "sign" ? (
            <>
              <label className="text-sm font-medium text-muted-foreground">Payload (JSON)</label>
              <Textarea
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                className="min-h-[260px] font-mono text-[13px]"
              />
            </>
          ) : (
            <>
              <label className="text-sm font-medium text-muted-foreground">JWT token</label>
              <Textarea
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="eyJhbGciOi..."
                className="min-h-[260px] font-mono text-[13px]"
              />
            </>
          )}
          <label className="text-sm font-medium text-muted-foreground">Secret</label>
          <Input
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="secret"
            className="font-mono text-[13px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">
              {mode === "sign" ? "Signed JWT" : "Decoded"}
            </label>
            {output && <CopyButton value={output} />}
          </div>

          {error ? (
            <div className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </div>
          ) : null}
          {info && !error ? (
            <div className="rounded-md border border-brand/50 bg-brand/10 px-3 py-2 text-sm text-brand">
              {info}
            </div>
          ) : null}

          <Textarea
            value={output}
            readOnly
            placeholder="—"
            className="min-h-[260px] font-mono text-[12.5px]"
          />
        </div>
      </div>
    </div>
  );
}
