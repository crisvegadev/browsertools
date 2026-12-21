"use client";

import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "./ui/Button";
import { cn } from "@/lib/cn";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";

export function CopyButton({
  value,
  className,
  label,
}: {
  value: string;
  className?: string;
  label?: string;
}) {
  const t = useTranslations("common");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");

  async function onClick() {
    if (!value) return;
    setStatus((await safeCopyToClipboard(value)) ? "ok" : "error");
    setTimeout(() => setStatus("idle"), 1400);
  }

  return (
    <Button
      variant="subtle"
      size="sm"
      onClick={onClick}
      disabled={!value}
      aria-live="polite"
      className={cn("min-w-[92px] justify-center", status === "error" && "border-danger text-danger", className)}
    >
      {status === "ok" ? <Check className="text-success" /> : status === "error" ? <X className="text-danger" /> : <Copy />}
      <span>{status === "ok" ? t("copied") : status === "error" ? t("copyFailed") : (label ?? t("copy"))}</span>
    </Button>
  );
}
