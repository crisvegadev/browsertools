"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { analyze } from "./logic";

const SAMPLE_COMPOSE = `services:
  web:
    image: \${IMAGE:-nginx}:\${TAG:-alpine}
    ports:
      - "\${PORT:-8080}:80"
    depends_on:
      - db
    restart: unless-stopped
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:
`;

const SAMPLE_ENV = `TAG=1.25-alpine
PORT=8080
DB_PASSWORD=secret
`;

export default function ComposeValidatorTool() {
  const [compose, setCompose] = useState(SAMPLE_COMPOSE);
  const [env, setEnv] = useState(SAMPLE_ENV);

  const result = useMemo(() => analyze(compose, env), [compose, env]);

  const errorCount = result.validation.issues.filter((i) => i.level === "error").length;
  const warnCount = result.validation.issues.filter((i) => i.level === "warning").length;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">
            docker-compose.yml
          </label>
          <Textarea
            value={compose}
            onChange={(e) => setCompose(e.target.value)}
            className="min-h-[260px] font-mono text-[12.5px]"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">.env</label>
          <Textarea
            value={env}
            onChange={(e) => setEnv(e.target.value)}
            className="min-h-[260px] font-mono text-[12.5px]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <span className={errorCount > 0 ? "text-danger" : "text-muted-foreground"}>
          {errorCount} errors
        </span>
        <span className={warnCount > 0 ? "text-brand" : "text-muted-foreground"}>
          {warnCount} warnings
        </span>
        <span className="text-muted-foreground">
          {result.validation.services.length} services
        </span>
        {result.interpolation.missing.length > 0 && (
          <span className="text-danger">
            missing: {result.interpolation.missing.join(", ")}
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-muted-foreground">Issues</label>
          <div className="flex flex-col gap-1 rounded-md border border-border-strong bg-background/60 p-2 min-h-[220px]">
            {result.validation.issues.length === 0 ? (
              <span className="text-[12px] text-muted-foreground">✓ no issues</span>
            ) : (
              result.validation.issues.map((issue) => (
                <div
                  key={`${issue.level}-${issue.message}`}
                  className="flex items-start gap-2 border-b border-border/40 py-1 last:border-b-0 text-[12.5px]"
                >
                  <span
                    className={`font-mono text-[10px] uppercase rounded px-1.5 py-0.5 ${
                      issue.level === "error"
                        ? "bg-danger/15 text-danger"
                        : issue.level === "warning"
                          ? "bg-brand/15 text-brand"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {issue.level}
                  </span>
                  <div className="flex flex-col">
                    {issue.path && (
                      <code className="font-mono text-[11px] text-muted-foreground">
                        {issue.path}
                      </code>
                    )}
                    <span>{issue.message}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-muted-foreground">
              Interpolated YAML
            </label>
            {result.interpolation.interpolated && (
              <CopyButton value={result.interpolation.interpolated} />
            )}
          </div>
          <Textarea
            value={result.interpolation.interpolated}
            readOnly
            className="min-h-[220px] font-mono text-[12.5px]"
          />
        </div>
      </div>
    </div>
  );
}
