"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { markdownToHtml, DEFAULT_MARKDOWN } from "./logic";

type ViewMode = "split" | "editor" | "preview";

export function MarkdownHtmlTool() {
  const t = useTranslations("tools.markdown-html");
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN);
  const [mode, setMode] = useState<ViewMode>("split");

  const html = useMemo(() => markdownToHtml(markdown), [markdown]);
  const words = useMemo(() => (markdown.trim() ? markdown.trim().split(/\s+/).length : 0), [markdown]);
  const chars = markdown.length;

  const copyHtml = async () => {
    await safeCopyToClipboard(html);
  };

  const exportFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "s") return;
      e.preventDefault();
      exportFile(markdown, "document.md", "text/markdown;charset=utf-8");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [markdown]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card/40 p-2">
        <Button
          variant={mode === "split" ? "subtle" : "ghost"}
          size="sm"
          onClick={() => setMode("split")}
        >
          {t("split")}
        </Button>
        <Button
          variant={mode === "editor" ? "subtle" : "ghost"}
          size="sm"
          onClick={() => setMode("editor")}
        >
          {t("editor")}
        </Button>
        <Button
          variant={mode === "preview" ? "subtle" : "ghost"}
          size="sm"
          onClick={() => setMode("preview")}
        >
          {t("preview")}
        </Button>
        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
          <span>·</span>
          <span>{words} words</span>
          <span>·</span>
          <span>{chars} chars</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={cn("space-y-2", mode === "preview" && "hidden md:block")}>
          <label className="block text-sm font-medium text-foreground">
            {t("markdown")}
          </label>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder={t("placeholder")}
            className="h-[42vh] min-h-[280px] w-full resize-y rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder-muted-foreground focus-ring md:h-[460px]"
          />
        </div>

        <div className={cn("space-y-2", mode === "editor" && "hidden md:block")}>
          <label className="block text-sm font-medium text-foreground">
            {t("preview")}
          </label>
          <div className="h-[42vh] min-h-[280px] w-full overflow-auto rounded-md border border-border bg-background p-3 md:h-[460px]">
            <div
              className="prose prose-sm dark:prose-invert max-w-none text-sm"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          {t("htmlOutput")}
        </label>
        <div className="relative">
          <textarea
            value={html}
            readOnly
            className="h-40 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground md:h-44"
          />
          <button
            type="button"
            onClick={copyHtml}
            className="absolute right-2 top-2 rounded bg-muted px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/80 transition-colors"
          >
            {t("copy")}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => exportFile(markdown, "document.md", "text/markdown;charset=utf-8")}>
            Export .md
          </Button>
          <Button size="sm" variant="outline" onClick={() => exportFile(html, "document.html", "text/html;charset=utf-8")}>
            Export .html
          </Button>
          <span className="self-center text-xs text-muted-foreground">{t("shortcutSave")}</span>
        </div>
      </div>
    </div>
  );
}

export default MarkdownHtmlTool;
