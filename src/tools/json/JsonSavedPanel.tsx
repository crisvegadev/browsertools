"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { SavedItem } from "@/tools/shared/saved-items";

/**
 * Overlay panel listing named JSON snapshots. Renders as an overlay anchored
 * to the input header so it never pushes the editor layout.
 */
export function JsonSavedPanel({
  items,
  onSave,
  onRemove,
  onRestore,
  onClose,
}: {
  items: SavedItem[];
  onSave: (name: string) => void;
  onRemove: (id: string) => void;
  onRestore: (content: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("common");
  const tJ = useTranslations("common.json");
  const [name, setName] = useState("");

  const formatDate = (savedAt: number) => {
    const d = new Date(savedAt);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString().slice(0, 5)}`;
  };

  return (
    <>
      <button
        type="button"
        aria-label={t("close")}
        className="fixed inset-0 z-30 cursor-default"
        onClick={onClose}
      />
      <div className="absolute right-0 top-full z-40 mt-1 w-[min(480px,100vw-3rem)] rounded-[10px] border border-border bg-card shadow-[0_24px_64px_-16px_hsl(240_10%_0%/0.4)]">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onSave(name);
                setName("");
              }
            }}
            data-save-name
            placeholder={tJ("saveNamePlaceholder")}
            className="h-8 min-w-0 flex-1 rounded-md bg-background px-2.5 font-mono text-[12px] outline-none ring-1 ring-border focus:ring-brand/50"
          />
          <Button
            variant="brand"
            size="sm"
            onClick={() => {
              onSave(name);
              setName("");
            }}
          >
            {tJ("saveBtn")}
          </Button>
          <Button variant="ghost" size="iconSm" onClick={onClose} aria-label={t("close")}>
            <X />
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-muted-foreground">{tJ("emptySaved")}</p>
        ) : (
          <ul className="max-h-[320px] space-y-1 overflow-auto p-2">
            {items.map((item) => (
              <li key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() => {
                    onRestore(item.content);
                    onClose();
                  }}
                  className="w-full rounded-md border border-border/70 bg-background/60 px-2.5 py-2 pr-9 text-left transition-colors hover:border-brand/40 hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[12px] font-medium text-foreground/90">
                      {item.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {formatDate(item.savedAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                    {item.content}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={t("delete")}
                  className="absolute right-2 top-2 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
