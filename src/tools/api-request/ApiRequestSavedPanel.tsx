"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { SavedRequest } from "./collections";

/**
 * Dropdown listing named saved requests. Anchored inside the request card so
 * it never pushes the layout.
 */
export function ApiRequestSavedPanel({
  items,
  onSave,
  onLoad,
  onDelete,
  onClose,
}: {
  items: SavedRequest[];
  onSave: (name: string) => void;
  onLoad: (item: SavedRequest) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("tools.api-request");
  const tc = useTranslations("common");
  const [name, setName] = useState("");

  const formatDate = (savedAt: number) => {
    const d = new Date(savedAt);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString().slice(0, 5)}`;
  };

  return (
    <>
      <button
        type="button"
        aria-label={tc("close")}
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
            autoFocus
            placeholder={t("collectionNamePlaceholder")}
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
            {t("saveCollection")}
          </Button>
          <Button variant="ghost" size="iconSm" onClick={onClose} aria-label={tc("close")}>
            <X />
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-muted-foreground">{t("emptyCollections")}</p>
        ) : (
          <ul className="max-h-[320px] space-y-1 overflow-auto p-2">
            {items.map((item) => (
              <li key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() => {
                    onLoad(item);
                    onClose();
                  }}
                  className="w-full rounded-md border border-border/70 bg-background/60 px-2.5 py-2 pr-9 text-left transition-colors hover:border-brand/40 hover:bg-muted/40"
                >
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 rounded border border-brand/40 bg-brand/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-brand">
                      {item.method}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-mono text-[12px] font-medium text-foreground/90">
                      {item.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {formatDate(item.updatedAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                    {item.url}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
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
