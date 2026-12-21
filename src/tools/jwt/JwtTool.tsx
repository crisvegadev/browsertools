"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Eraser, FileText, Clock } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { decodeJwt, formatTimestamp } from "./logic";
import { useToolExample } from "@/tools/shared/useToolExample";

// jwt.io public sample token (HS256, payload "John Doe"); not a real credential.
const EXAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

const TIME_CLAIMS = new Set(["iat", "exp", "nbf", "auth_time"]);

function toBase64Url(value: string) {
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function sampleToken(payload: Record<string, unknown>) {
  const header = { alg: "HS256", typ: "JWT" };
  return `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}.signature`;
}

export default function JwtTool() {
  const t = useTranslations("common");
  const [input, setInput] = useState("");
  useToolExample(() => setInput(EXAMPLE));

  const result = useMemo(() => {
    if (!input.trim()) return { decoded: null, error: null as string | null };
    try {
      return { decoded: decodeJwt(input), error: null };
    } catch (e) {
      return { decoded: null, error: (e as Error).message };
    }
  }, [input]);

  const now = Math.floor(Date.now() / 1000);
  const exp = result.decoded?.payload.exp as number | undefined;
  const nbf = result.decoded?.payload.nbf as number | undefined;
  const expired = typeof exp === "number" ? exp < now : null;
  const expiringSoon = typeof exp === "number" ? exp >= now && exp - now <= 300 : false;
  const nbfLocked = typeof nbf === "number" ? nbf > now : false;

  const headerStr = result.decoded
    ? JSON.stringify(result.decoded.header, null, 2)
    : "";
  const payloadStr = result.decoded
    ? JSON.stringify(result.decoded.payload, null, 2)
    : "";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            setInput(
              sampleToken({
                sub: "user_123",
                role: "admin",
                iat: now - 120,
                exp: now + 300,
              }),
            )
          }
          className="rounded-[5px] border border-border-strong bg-card/40 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          expiring in 5m
        </button>
        <button
          type="button"
          onClick={() =>
            setInput(
              sampleToken({
                sub: "user_123",
                role: "viewer",
                iat: now - 7200,
                exp: now - 600,
              }),
            )
          }
          className="rounded-[5px] border border-border-strong bg-card/40 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          expired token
        </button>
        <button
          type="button"
          onClick={() =>
            setInput(
              sampleToken({
                sub: "user_123",
                scope: "tools:read",
                iat: now - 10,
              }),
            )
          }
          className="rounded-[5px] border border-border-strong bg-card/40 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          no exp claim
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {result.decoded && expired !== null && (
            <Badge variant={expired ? "danger" : expiringSoon ? "outline" : "success"} size="sm">
              {expired ? "expired" : expiringSoon ? "expiring <5m" : "valid (exp)"}
            </Badge>
          )}
          {result.decoded && typeof nbf === "number" && (
            <Badge variant={nbfLocked ? "outline" : "success"} size="sm">
              {nbfLocked ? "not active yet (nbf)" : "active (nbf)"}
            </Badge>
          )}
          {result.decoded && (
            <Badge variant="subtle" size="sm">
              alg: {String(result.decoded.header.alg ?? "—")}
            </Badge>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
          <Eraser />
          {t("clear")}
        </Button>
      </div>

      <div className="flex min-h-[220px] flex-col gap-2">
        <div className="flex h-8 items-center justify-between">
          <label className="flex items-center gap-2 text-sm font-medium">
            <FileText className="size-4 text-muted-foreground" />
            JWT token
          </label>
          <Badge
            variant={result.error ? "danger" : "subtle"}
            size="sm"
            className="tabular-nums"
          >
            {result.error ? result.error : `${input.length} chars`}
          </Badge>
        </div>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          invalid={Boolean(result.error)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sig"
          className="min-h-[140px]"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Section title="Header" value={headerStr} />
        <Section title="Payload" value={payloadStr} />
      </div>

      {result.decoded && (
        <div className="rounded-xl border border-border bg-card/40 p-4">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <Clock className="size-3.5" />
            Timestamps
          </div>
          <dl className="grid gap-1.5 font-mono text-[12.5px]">
            {["iat", "nbf", "exp", "auth_time"].map((k) => {
              const v = result.decoded!.payload[k];
              if (typeof v !== "number") return null;
              return (
                <div key={k} className="flex items-center gap-3">
                  <dt className="w-20 text-muted-foreground">{k}</dt>
                  <dd className="tabular-nums">
                    {v}{" "}
                    <span className="ml-2 text-muted-foreground">
                      → {formatTimestamp(v)}
                    </span>
                  </dd>
                </div>
              );
            })}
            {!Array.from(TIME_CLAIMS).some(
              (k) => typeof result.decoded!.payload[k] === "number",
            ) && (
              <div className="text-muted-foreground">No time claims present.</div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}

function Section({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex min-h-[220px] flex-col gap-2">
      <div className="flex h-8 items-center justify-between">
        <label className="text-sm font-medium">{title}</label>
        <CopyButton value={value} />
      </div>
      <Textarea value={value} readOnly className="flex-1 min-h-[180px]" placeholder="—" />
    </div>
  );
}
