"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { readSavedRequests, writeSavedRequests, type SavedRequest } from "./collections";
import { ApiRequestSavedPanel } from "./ApiRequestSavedPanel";
import { API_TOOL_SLUG, needsDocumentReload } from "./network-policy";
import { BookMarked } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";
import { highlightJsonToHtml } from "@/tools/shared/jsonHighlight";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

const METHODS: Method[] = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
const METHODS_WITH_BODY: ReadonlySet<Method> = new Set<Method>(["POST", "PUT", "PATCH"]);
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
const SYNTAX_HIGHLIGHT_LIMIT = 200_000;

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let u = 0;
  while (value >= 1024 && u < units.length - 1) {
    value /= 1024;
    u++;
  }
  const precision = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(precision)} ${units[u]}`;
}

function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(s >= 10 ? 1 : 2)} s`;
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  return `${m}m ${rem.toFixed(0)}s`;
}

type HeaderRow = {
  id: string;
  key: string;
  value: string;
};

type ResponseState = {
  status: number;
  statusText: string;
  durationMs: number;
  bytes: number;
  truncated: boolean;
  contentType: string;
  headers: Array<[string, string]>;
  bodyRaw: string;
  imageUrl: string | null;
  imageMime: string | null;
} | null;

const RENDERABLE_IMAGE_RE = /^image\/(png|jpe?g|gif|webp|avif|svg\+xml|bmp|x-icon|vnd\.microsoft\.icon)/i;

function isRenderableImage(contentType: string): boolean {
  return RENDERABLE_IMAGE_RE.test(contentType.split(";")[0].trim());
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sortHeaders(headers: Headers): Array<[string, string]> {
  return Array.from(headers.entries()).sort(([a], [b]) => a.localeCompare(b));
}

function toShellSingleQuoted(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function formatJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

function looksLikeJson(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) return false;
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

function formatMarkup(raw: string): string {
  if (raw.length > SYNTAX_HIGHLIGHT_LIMIT) return raw;
  const normalized = raw
    .replace(/>\s+</g, "><")
    .replace(/(>)(<)(\/*)/g, "$1\n$2$3");
  const lines = normalized.split("\n");
  let indent = 0;
  return lines
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      if (/^<\//.test(trimmed)) indent = Math.max(0, indent - 1);
      const out = `${"  ".repeat(indent)}${trimmed}`;
      if (/^<[^!?][^>]*[^/]>$/.test(trimmed) && !/^<.*<\/.*>$/.test(trimmed)) indent += 1;
      return out;
    })
    .join("\n");
}

export default function ApiRequestTool() {
  const t = useTranslations("tools.api-request");

  // Reached through a client-side navigation, the document still carries the strict CSP of
  // the page it was loaded on; one reload picks up this tool's policy (see network-policy.ts).
  useEffect(() => {
    const [navigation] = performance.getEntriesByType("navigation");
    if (navigation && needsDocumentReload(navigation.name, API_TOOL_SLUG)) {
      window.location.reload();
    }
  }, []);
  const [method, setMethod] = useState<Method>("GET");
  const [url, setUrl] = useState("https://api.justapi.dev/users?limit=3");
  const [headers, setHeaders] = useState<HeaderRow[]>([
    { id: uid(), key: "Accept", value: "application/json" },
  ]);
  const [body, setBody] = useState('{\n  "title": "new item",\n  "completed": false\n}');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [response, setResponse] = useState<ResponseState>(null);
  const [responseView, setResponseView] = useState<"auto" | "json" | "xml" | "html" | "raw" | "image">("auto");
  const [rightPanelTab, setRightPanelTab] = useState<"response" | "headers">("response");
  const [savedOpen, setSavedOpen] = useState(false);
  const [collections, setCollections] = useState<SavedRequest[]>([]);
  const collectionsLoadedRef = useRef(false);

  useEffect(() => {
    setCollections(readSavedRequests());
    collectionsLoadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!collectionsLoadedRef.current) return;
    writeSavedRequests(collections);
  }, [collections]);

  useEffect(() => {
    const url = response?.imageUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [response?.imageUrl]);

  const canHaveBody = METHODS_WITH_BODY.has(method);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Auto-execute request on mount
  const autoExecuted = useRef(false);
  useEffect(() => {
    if (!autoExecuted.current) {
      autoExecuted.current = true;
      sendRequest();
    }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const curlCommand = useMemo(() => {
    const headerSegments = headers
      .map((h) => [h.key.trim(), h.value] as const)
      .filter(([k]) => Boolean(k))
      .map(([k, v]) => `-H ${toShellSingleQuoted(`${k}: ${v}`)}`);

    const parts = [
      "curl",
      "-i",
      `-X ${method}`,
      toShellSingleQuoted(url || "https://api.example.com/resource"),
      ...headerSegments,
    ];

    if (canHaveBody && body.trim()) {
      parts.push(`--data ${toShellSingleQuoted(body)}`);
    }

    return parts.join(" ");
  }, [body, canHaveBody, headers, method, url]);

  const resolvedResponseView = useMemo(() => {
    if (!response) return responseView === "auto" ? "raw" : responseView;
    if (responseView !== "auto") return responseView;
    const contentType = response.contentType.toLowerCase();
    if (response.imageUrl && isRenderableImage(contentType)) return "image";
    if (contentType.includes("json") || looksLikeJson(response.bodyRaw)) return "json";
    if (contentType.includes("xml")) return "xml";
    if (contentType.includes("html")) return "html";
    return "raw";
  }, [response, responseView]);

  const cleanResponseBody = useMemo(() => {
    if (!response) return "";
    const bodyRaw = response.bodyRaw || "";
    if (resolvedResponseView === "json") return formatJson(bodyRaw);
    if (resolvedResponseView === "xml" || resolvedResponseView === "html") return formatMarkup(bodyRaw);
    return bodyRaw;
  }, [resolvedResponseView, response]);

  const coloredJsonHtml = useMemo(() => {
    if (resolvedResponseView !== "json") return "";
    return highlightJsonToHtml(cleanResponseBody, 250_000, { linkifyUrls: true });
  }, [cleanResponseBody, resolvedResponseView]);

  const updateHeader = (id: string, patch: Partial<HeaderRow>) => {
    setHeaders((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  };

  const addHeaderRow = () => {
    setHeaders((prev) => [...prev, { id: uid(), key: "", value: "" }]);
  };

  const removeHeaderRow = (id: string) => {
    setHeaders((prev) => {
      const next = prev.filter((h) => h.id !== id);
      return next.length > 0 ? next : [{ id: uid(), key: "", value: "" }];
    });
  };

  const clearTool = () => {
    setMethod("GET");
    setUrl("");
    setHeaders([{ id: uid(), key: "", value: "" }]);
    setBody("");
    setError("");
    setResponse(null);
  };

  const sendRequest = useCallback(async () => {
    setError("");
    setResponse(null);

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url.trim());
    } catch {
      setError(t("invalidUrl"));
      return;
    }
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      setError(t("invalidUrl"));
      return;
    }

    const headerEntries = headers
      .map((h) => [h.key.trim(), h.value] as const)
      .filter(([k]) => Boolean(k));

    const requestHeaders = new Headers();
    try {
      for (const [k, v] of headerEntries) {
        requestHeaders.set(k, v);
      }
    } catch {
      setError(t("invalidHeader"));
      return;
    }

    let payload: string | undefined;
    if (canHaveBody && body.trim()) {
      try {
        const parsed = JSON.parse(body);
        payload = JSON.stringify(parsed);
        if (!requestHeaders.has("Content-Type")) {
          requestHeaders.set("Content-Type", "application/json");
        }
      } catch {
        setError(t("invalidJsonBody"));
        return;
      }
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort("timeout"), REQUEST_TIMEOUT_MS);

    const start = performance.now();
    setLoading(true);
    try {
      const res = await fetch(parsedUrl.toString(), {
        method,
        headers: requestHeaders,
        body: canHaveBody ? payload : undefined,
        signal: controller.signal,
      });
      const durationMs = Math.round(performance.now() - start);
      const contentType = res.headers.get("content-type") || "";

      let bodyRaw = "";
      let truncated = false;
      let imageUrl: string | null = null;
      let imageMime: string | null = null;
      let bytes = 0;

      if (isRenderableImage(contentType) && res.body) {
        const blob = await res.blob();
        if (blob.size > MAX_RESPONSE_BYTES) {
          truncated = true;
          bytes = MAX_RESPONSE_BYTES;
        } else {
          bytes = blob.size;
        }
        imageMime = contentType.split(";")[0].trim() || blob.type || "image/*";
        imageUrl = URL.createObjectURL(blob);
        if (/svg\+xml/i.test(imageMime)) {
          try {
            bodyRaw = await blob.text();
          } catch {
            bodyRaw = "";
          }
        }
      } else if (res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8", { fatal: false });
        let received = 0;
        const chunks: string[] = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          received += value.byteLength;
          if (received > MAX_RESPONSE_BYTES) {
            const allowed = value.byteLength - (received - MAX_RESPONSE_BYTES);
            if (allowed > 0) chunks.push(decoder.decode(value.subarray(0, allowed), { stream: false }));
            truncated = true;
            try { await reader.cancel(); } catch { /* ignore */ }
            break;
          }
          chunks.push(decoder.decode(value, { stream: true }));
        }
        if (!truncated) chunks.push(decoder.decode());
        bodyRaw = chunks.join("");
        bytes = truncated ? MAX_RESPONSE_BYTES : new Blob([bodyRaw]).size;
      } else {
        bodyRaw = await res.text();
        bytes = new Blob([bodyRaw]).size;
      }

      if (controller.signal.aborted) {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        return;
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        durationMs,
        bytes,
        truncated,
        contentType,
        headers: sortHeaders(res.headers),
        bodyRaw,
        imageUrl,
        imageMime,
      });
    } catch (err) {
      if (controller.signal.aborted) {
        setError(
          controller.signal.reason === "timeout"
            ? t("timeoutError", { seconds: REQUEST_TIMEOUT_MS / 1000 })
            : t("canceled"),
        );
      } else {
        const detail = err instanceof Error && err.message ? `: ${err.message}` : "";
        setError(`${t("networkError")}${detail}`);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }, [body, canHaveBody, headers, method, t, url]);

  const cancelRequest = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const saveCurrentRequest = (rawName: string) => {
    const fallback = `${method} ${url.replace(/^https?:\/\//i, "").replace(/\/$/, "")}`.trim();
    const name = (rawName.trim() || fallback || `request ${new Date().toLocaleString()}`).slice(0, 80);

    const now = Date.now();
    const payload: SavedRequest = {
      id: uid(),
      name,
      method,
      url,
      headers,
      body,
      createdAt: now,
      updatedAt: now,
    };

    setCollections((prev) => {
      const existing = prev.find((item) => item.name === name);
      const entry: SavedRequest = {
        ...payload,
        id: existing?.id ?? payload.id,
        createdAt: existing?.createdAt ?? payload.createdAt,
      };
      const next = [entry, ...prev.filter((item) => item.name !== name)].sort(
        (a, b) => b.updatedAt - a.updatedAt,
      );
      return next;
    });
    setError("");
  };

  const loadCollection = (item: SavedRequest) => {
    setMethod(item.method as Method);
    setUrl(item.url);
    setHeaders(item.headers.length > 0 ? item.headers : [{ id: uid(), key: "", value: "" }]);
    setBody(item.body);
    setError("");
  };

  const deleteCollection = (id: string) => {
    setCollections((prev) => {
      const next = prev.filter((item) => item.id !== id);
      return next;
    });
  };

  const onUrlKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      void sendRequest();
    }
  };

  const onBodyKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void sendRequest();
    }
  };

  const onOutputKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      e.currentTarget.select();
    }
  };

  const onJsonOutputKeyDown = (e: ReactKeyboardEvent<HTMLPreElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(e.currentTarget);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (!loading) void sendRequest();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loading, sendRequest]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-5">
        <div className="relative rounded-md border border-border bg-card/40 p-3">
            <div className="grid gap-2 md:grid-cols-[110px_minmax(0,1fr)_auto]">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as Method)}
                className="h-9 rounded-[10px] border border-border-strong bg-card/60 px-2.5 font-mono text-sm text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring/60 focus:ring-2 focus:ring-ring/25"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={onUrlKeyDown}
                placeholder="https://api.example.com/v1/resource"
                className="font-mono"
                invalid={Boolean(url.trim()) && !/^https?:\/\//i.test(url.trim())}
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSavedOpen((v) => !v)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-2.5 font-mono text-[12px] text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
                >
                  <BookMarked className="size-3.5" />
                  {t("saved")}
                  {collections.length > 0 ? (
                    <span className="text-brand">{collections.length}</span>
                  ) : null}
                </button>
                {loading ? (
                  <button
                    type="button"
                    onClick={cancelRequest}
                    className="inline-flex h-9 w-[118px] items-center justify-center gap-2 rounded-md border border-danger/60 bg-danger/10 px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/20"
                  >
                    <span className="size-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
                    <span>{t("cancel")}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={sendRequest}
                    className="inline-flex h-9 w-[118px] items-center justify-center gap-2 rounded-md border border-brand bg-brand/15 px-3 py-2 text-sm font-medium text-brand transition-colors hover:bg-brand/25"
                  >
                    <span>{t("send")}</span>
                  </button>
                )}
              </div>
            </div>

            {savedOpen ? (
              <ApiRequestSavedPanel
                items={collections}
                onSave={saveCurrentRequest}
                onLoad={loadCollection}
                onDelete={deleteCollection}
                onClose={() => setSavedOpen(false)}
              />
            ) : null}
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
            <section className="rounded-md border border-border bg-card/40 p-3">
              <div className="space-y-4">
                <div className="bg-card/20 p-1">
                  <div className="mb-2 flex items-center justify-between px-2">
                    <span className="text-sm font-medium text-foreground">
                      {t("headers")} ({headers.filter((h) => h.key.trim()).length})
                    </span>
                    <button
                      type="button"
                      onClick={addHeaderRow}
                      className="rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {t("addHeader")}
                    </button>
                  </div>
                  <div className="overflow-hidden rounded-md border border-border/60 bg-background/50">
                    <table className="w-full table-fixed border-collapse text-sm">
                      <thead className="bg-card/60">
                        <tr>
                          <th className="w-[32%] border-b border-border/70 px-2 py-1.5 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                            {t("headerKey")}
                          </th>
                          <th className="border-b border-border/70 px-2 py-1.5 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                            {t("headerValue")}
                          </th>
                          <th className="w-[72px] border-b border-border/70 px-1 py-1.5 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                            &nbsp;
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {headers.map((row) => (
                          <tr key={row.id} className="border-b border-border/60 last:border-b-0">
                            <td className="px-2 py-1.5 align-top">
                              <input
                                value={row.key}
                                onChange={(e) => updateHeader(row.id, { key: e.target.value })}
                                placeholder={t("headerKey")}
                                className="h-8 w-full rounded-md border border-transparent bg-transparent px-2 font-mono text-sm text-foreground outline-none transition-colors focus:border-border/60 focus:bg-card/40"
                              />
                            </td>
                            <td className="px-2 py-1.5 align-top">
                              <input
                                value={row.value}
                                onChange={(e) => updateHeader(row.id, { value: e.target.value })}
                                placeholder={t("headerValue")}
                                className="h-8 w-full rounded-md border border-transparent bg-transparent px-2 font-mono text-sm text-foreground outline-none transition-colors focus:border-border/60 focus:bg-card/40"
                              />
                            </td>
                            <td className="px-1 py-1.5 align-top text-center">
                              <button
                                type="button"
                                onClick={() => removeHeaderRow(row.id)}
                                className="mx-auto inline-flex h-8 w-8 items-center justify-center rounded-md border border-border/70 text-muted-foreground transition-colors hover:text-danger"
                                aria-label={t("remove")}
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {canHaveBody && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t("bodyJson")}</label>
                    <JsonCodeInput
                      value={body}
                      onChange={setBody}
                      onKeyDown={onBodyKeyDown}
                      placeholder={'{\n  "name": "Alice"\n}'}
                      className="min-h-[170px]"
                    />
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => safeCopyToClipboard(curlCommand)}
                    className="rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t("copyAsCurl")}
                  </button>
                  <button
                    type="button"
                    onClick={clearTool}
                    className="rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t("clear")}
                  </button>
                </div>
              </div>
            </section>

            <section className="space-y-3 rounded-md border border-border bg-card/40 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="font-mono text-[12px]">
                  <span
                    className={`${
                      response
                        ? response.status >= 200 && response.status < 300
                          ? "text-success"
                          : "text-danger"
                        : "text-muted-foreground"
                    }`}
                  >
                    {response
                      ? `${response.status} ${response.statusText} · ${formatDuration(response.durationMs)} · ${formatBytes(response.bytes)}${response.truncated ? " (truncated)" : ""}`
                      : "—"}
                  </span>
                </div>
                <div className="inline-flex rounded-md border border-border bg-background/60 p-0.5">
                  <button
                    type="button"
                    onClick={() => setRightPanelTab("response")}
                    className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                      rightPanelTab === "response"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t("response")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightPanelTab("headers")}
                    className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                      rightPanelTab === "headers"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t("responseHeaders")}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-md border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-danger">
                  {error}
                </div>
              )}

              {response?.truncated && (
                <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                  {t("payloadTruncated", { mb: Math.round(MAX_RESPONSE_BYTES / (1024 * 1024)) })}
                </div>
              )}

              {rightPanelTab === "response" ? (
                <div className="flex min-h-[620px] flex-col gap-2 rounded-md bg-background/60 p-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">{t("response")}</label>
                    <div className="flex items-center gap-2">
                      <select
                        value={responseView}
                        onChange={(e) =>
                          setResponseView(e.target.value as "auto" | "json" | "xml" | "html" | "raw" | "image")
                        }
                        className="h-8 rounded-[10px] border border-border-strong bg-card/60 px-2.5 font-mono text-[12px] text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring/60 focus:ring-2 focus:ring-ring/25"
                      >
                        <option value="auto">{t("viewAuto")}</option>
                        <option value="json">JSON</option>
                        <option value="xml">XML</option>
                        <option value="html">HTML</option>
                        <option value="raw">RAW</option>
                        {response?.imageUrl ? <option value="image">IMAGE</option> : null}
                      </select>
                      {resolvedResponseView === "image" ? null : <CopyButton value={cleanResponseBody} />}
                    </div>
                  </div>
                  {resolvedResponseView === "image" && response?.imageUrl ? (
                    <ImagePreview
                      url={response.imageUrl}
                      mime={response.imageMime ?? response.contentType}
                      bytes={response.bytes}
                      downloadLabel={t("download")}
                      openLabel={t("openInNewTab")}
                    />
                  ) : resolvedResponseView === "json" ? (
                    <pre
                      tabIndex={0}
                      onKeyDown={onJsonOutputKeyDown}
                      className="h-[520px] select-text overflow-auto rounded-[10px] border border-border-strong bg-card/60 p-3 font-mono text-[12.5px] leading-relaxed resize-none outline-none focus:ring-2 focus:ring-ring/25 [&_*]:select-text"
                      dangerouslySetInnerHTML={{ __html: coloredJsonHtml || "—" }}
                    />
                  ) : (
                    <Textarea
                      value={cleanResponseBody}
                      readOnly
                      onKeyDown={onOutputKeyDown}
                      className="h-[520px] resize-none font-mono text-[12.5px]"
                      placeholder="—"
                    />
                  )}
                </div>
              ) : (
                <div className="flex min-h-[620px] flex-col gap-2 rounded-md bg-background/60 p-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">{t("responseHeaders")}</label>
                    <CopyButton
                      value={(response?.headers ?? []).map(([k, v]) => `${k}: ${v}`).join("\n")}
                    />
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {t("responseHeadersLimited")}
                  </p>
                  {(response?.headers?.length ?? 0) === 0 ? (
                    <div className="h-[520px] rounded-md border border-border/70 px-3 py-2 text-sm text-muted-foreground">
                      —
                    </div>
                  ) : (
                    <div className="h-[520px] overflow-auto rounded-md border border-border/70">
                      <table className="w-full border-collapse text-[12.5px]">
                        <thead className="bg-card/70">
                          <tr>
                            <th className="border-b border-border px-2 py-1 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                              Key
                            </th>
                            <th className="border-b border-border px-2 py-1 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                              Value
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {(response?.headers ?? []).map(([k, v]) => (
                            <tr key={k} className="border-b border-border/60">
                              <td className="px-2 py-1 font-mono text-brand">{k}</td>
                              <td className="px-2 py-1 font-mono text-foreground/90 break-all">{v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>

      <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
        {t("corsDisclaimer")}
      </div>
    </div>
  );
}

function ImagePreview({
  url,
  mime,
  bytes,
  downloadLabel,
  openLabel,
}: {
  url: string;
  mime: string;
  bytes: number;
  downloadLabel: string;
  openLabel: string;
}) {
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(false);

  const ext = useMemo(() => {
    const m = mime.toLowerCase();
    if (m.includes("svg")) return "svg";
    if (m.includes("jpeg") || m.includes("jpg")) return "jpg";
    if (m.includes("png")) return "png";
    if (m.includes("webp")) return "webp";
    if (m.includes("gif")) return "gif";
    if (m.includes("avif")) return "avif";
    if (m.includes("icon")) return "ico";
    if (m.includes("bmp")) return "bmp";
    return "bin";
  }, [mime]);

  const checkered =
    "bg-[conic-gradient(at_50%_50%,#0000_0_25%,hsl(var(--muted)/0.6)_0_50%,#0000_0_75%,hsl(var(--muted)/0.6)_0)] bg-[length:20px_20px]";

  return (
    <div className="flex h-[520px] flex-col gap-2 rounded-[10px] border border-border-strong bg-card/60 p-3">
      <div className={`relative flex flex-1 items-center justify-center overflow-auto rounded-md border border-border/70 ${checkered}`}>
        {failed ? (
          <div className="px-4 text-center text-sm text-muted-foreground">⚠︎ {mime}</div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt="response preview"
            onLoad={(e) => {
              const img = e.currentTarget;
              setDims({ w: img.naturalWidth, h: img.naturalHeight });
            }}
            onError={() => setFailed(true)}
            className="max-h-full max-w-full object-contain"
          />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>{mime}</span>
          {dims ? <span>{dims.w} × {dims.h}px</span> : null}
          <span>{formatBytes(bytes)}</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-border-strong bg-card/80 px-2 py-1 text-[11.5px] text-foreground hover:bg-muted"
          >
            {openLabel}
          </a>
          <a
            href={url}
            download={`response.${ext}`}
            className="rounded-md border border-border-strong bg-card/80 px-2 py-1 text-[11.5px] text-foreground hover:bg-muted"
          >
            {downloadLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
