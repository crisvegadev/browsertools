"use client";

import { FlaskConical } from "lucide-react";
import { useTranslations } from "next-intl";
import { dispatchGlobalToolCommand } from "@/tools/shared/commandBus";

export function LoadExampleButton() {
  const t = useTranslations("common");

  return (
    <button
      type="button"
      onClick={() => dispatchGlobalToolCommand("tool.load-example")}
      data-umami-event="load-example"
      className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-border/70 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-brand/50 hover:text-foreground focus-ring [&_svg]:size-3.5"
    >
      <FlaskConical aria-hidden />
      {t("loadExample")}
    </button>
  );
}
