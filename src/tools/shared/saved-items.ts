"use client";

import { useCallback, useEffect, useState } from "react";

export interface SavedItem {
  id: string;
  name: string;
  content: string;
  savedAt: number;
}

const MAX_ITEMS = 50;

function storageKey(toolId: string) {
  return `tool-saved:${toolId}`;
}

function readItems(toolId: string): SavedItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(toolId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedItem =>
        Boolean(item) &&
        typeof (item as SavedItem).id === "string" &&
        typeof (item as SavedItem).name === "string" &&
        typeof (item as SavedItem).content === "string" &&
        typeof (item as SavedItem).savedAt === "number",
    );
  } catch (error) {
    console.warn("Could not read saved items", error);
    return [];
  }
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 8)}`;
}

/**
 * Named, user-managed snapshots of an input, persisted to localStorage per
 * tool. Unlike the auto history, entries only exist when the user saves them,
 * so they work as an organizer for payloads the user wants to get back to.
 */
export function useSavedItems(toolId: string) {
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    setItems(readItems(toolId));
  }, [toolId]);

  const save = useCallback(
    (rawName: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const name = rawName.trim() || `snippet ${new Date().toLocaleString()}`;
      setItems((prev) => {
        // Same content under a new name updates the entry instead of stacking duplicates.
        const existing = prev.find((item) => item.content === trimmed);
        const next = existing
          ? [{ ...existing, name, savedAt: Date.now() }, ...prev.filter((i) => i.id !== existing.id)]
          : [{ id: makeId(), name, content: trimmed, savedAt: Date.now() }, ...prev];
        const capped = next.slice(0, MAX_ITEMS);
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(storageKey(toolId), JSON.stringify(capped));
          } catch (error) {
            console.warn("Could not write saved items", error);
          }
        }
        return capped;
      });
    },
    [toolId],
  );

  const remove = useCallback(
    (id: string) => {
      setItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(storageKey(toolId), JSON.stringify(next));
          } catch (error) {
            console.warn("Could not write saved items", error);
          }
        }
        return next;
      });
    },
    [toolId],
  );

  return { items, save, remove };
}
