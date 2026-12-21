"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type ToolHistoryMeta = Record<string, string | number | boolean>;

export interface ToolHistoryEntry {
  id: string;
  savedAt: number;
  input: string;
  output: string;
  meta?: ToolHistoryMeta;
}

interface UseToolHistoryOptions {
  toolId: string;
  input: string;
  output: string;
  enabled?: boolean;
  limit?: number;
  debounceMs?: number;
  meta?: ToolHistoryMeta;
}

function storageKey(toolId: string) {
  return `tool-history:${toolId}`;
}

function readEntries(toolId: string): ToolHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(toolId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ToolHistoryEntry =>
        item &&
        typeof item.id === "string" &&
        typeof item.savedAt === "number" &&
        typeof item.input === "string" &&
        typeof item.output === "string",
    );
  } catch (error) {
    console.warn("Could not read tool history", error);
    return [];
  }
}

function writeEntries(toolId: string, entries: ToolHistoryEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(toolId), JSON.stringify(entries));
  } catch (error) {
    console.warn("Could not write tool history", error);
  }
}

export function useToolHistory({
  toolId,
  input,
  output,
  enabled = true,
  limit = 8,
  debounceMs = 700,
  meta,
}: UseToolHistoryOptions) {
  const [entries, setEntries] = useState<ToolHistoryEntry[]>([]);
  const lastSigRef = useRef("");

  useEffect(() => {
    setEntries(readEntries(toolId));
    lastSigRef.current = "";
  }, [toolId]);

  const signature = useMemo(
    () => JSON.stringify({ input, output, meta: meta ?? null }),
    [input, output, meta],
  );

  useEffect(() => {
    if (!enabled) return;
    const trimmedInput = input.trim();
    const trimmedOutput = output.trim();
    if (!trimmedInput || !trimmedOutput) return;
    if (signature === lastSigRef.current) return;

    const timer = window.setTimeout(() => {
      setEntries((prev) => {
        const next: ToolHistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
          savedAt: Date.now(),
          input,
          output,
          meta,
        };

        const deduped = prev.filter(
          (e) =>
            !(
              e.input === next.input &&
              e.output === next.output &&
              JSON.stringify(e.meta ?? null) === JSON.stringify(next.meta ?? null)
            ),
        );
        const updated = [next, ...deduped].slice(0, limit);
        writeEntries(toolId, updated);
        return updated;
      });
      lastSigRef.current = signature;
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [debounceMs, enabled, input, limit, meta, output, signature, toolId]);

  const clearHistory = () => {
    setEntries([]);
    writeEntries(toolId, []);
  };

  return { entries, clearHistory };
}

