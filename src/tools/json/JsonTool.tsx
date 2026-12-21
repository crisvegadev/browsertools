"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { FileText, ChevronDown, ChevronRight } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { safeCopyToClipboard } from "@/tools/shared/clipboard";
import { findInvisibleChars, sanitizeInvisibleWhitespace } from "@/tools/shared/invisible-chars";
import { AlertTriangle, Sparkles } from "lucide-react";
import { JsonCodeInput } from "@/tools/shared/JsonCodeInput";
import { useSavedItems } from "@/tools/shared/saved-items";
import { JsonSavedPanel } from "./JsonSavedPanel";
import { BookMarked } from "lucide-react";
import { highlightJsonToHtml } from "@/tools/shared/jsonHighlight";
import { listenGlobalToolCommand } from "@/tools/shared/commandBus";
import { useToolExample } from "@/tools/shared/useToolExample";

const EXAMPLE = '{"id":42,"name":"Ada Lovelace","roles":["admin","editor"],"active":true,"address":{"city":"London","zip":null}}';

type Mode = "format" | "minify";
type Indent = "2" | "4" | "tab";
type JsonNodeKind = "root" | "key" | "index";

const INDENT_MAP: Record<Indent, string | number> = {
  "2": 2,
  "4": 4,
  tab: "\t",
};

// The interactive tree draws indentation with padding instead of whitespace, so map
// each indent option to its per-depth pixel width. Otherwise the 2/4/tab toggle would
// have no visible effect on the tree view.
const INDENT_UNIT_PX: Record<Indent, number> = {
  "2": 16,
  "4": 32,
  tab: 24,
};

export default function JsonTool() {
  const t = useTranslations("common");
  const tJ = useTranslations("common.json");
  const [input, setInput] = useState("");
  useToolExample(() => setInput(EXAMPLE));
  // Fixed defaults: the compact layout has no top controls row. Format mode,
  // 2-space indent, no key sorting. Global commands (tool.clear, tool.copy-output)
  // keep working via the command bus.
  const [mode] = useState<Mode>("format");
  const [indent] = useState<Indent>("2");
  const [sortKeys] = useState(false);
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const outputRef = useRef<HTMLDivElement | null>(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const { items: savedItems, save: saveItem, remove: removeItem } = useSavedItems("json-formatter");

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: null as string | null };
    try {
      const parsed = JSON.parse(input);
      const normalized = sortKeys ? sortKeysDeep(parsed) : parsed;
      const out =
        mode === "minify"
          ? JSON.stringify(normalized)
          : JSON.stringify(normalized, null, INDENT_MAP[indent]);
      return { output: out, error: null };
    } catch (e) {
      return { output: "", error: (e as Error).message };
    }
  }, [input, mode, indent, sortKeys]);

  // When parsing fails because of copy-artifact whitespace (NBSP etc.), offer
  // a one-click fix instead of an opaque parser error. Characters inside
  // string values are never touched.
  const invisibleFix = useMemo(() => {
    if (!error || !input) return null;
    const findings = findInvisibleChars(input);
    if (findings.length === 0) return null;
    const { cleaned, changed } = sanitizeInvisibleWhitespace(input);
    if (changed === 0) return null;
    return { cleaned, count: changed, first: findings[0] };
  }, [error, input]);

  const parsedOutput = useMemo(() => {
    if (!output || error) return null as unknown;
    try {
      return JSON.parse(output) as unknown;
    } catch {
      return null;
    }
  }, [output, error]);

  const highlightedOutput = useMemo(() => {
    if (!output || error) return "";
    return highlightJsonToHtml(output);
  }, [output, error]);

  const highlightedOutputWithLineNumbers = useMemo(() => {
    if (!highlightedOutput) return "";
    const lines = highlightedOutput.split("\n");
    const maxLineNum = lines.length.toString().length;
    return lines
      .map(
        (line, i) =>
          `<span class="select-none text-muted-foreground">${String(i + 1).padStart(maxLineNum, " ")} </span>${line}`,
      )
      .join("\n");
  }, [highlightedOutput]);

  const clearTool = () => setInput("");

  // Scope cmd/ctrl+A and cmd/ctrl+C to the output panel only: select-all covers just
  // this container, and copy always yields the raw formatted string (never the tree
  // chrome, line numbers, or collapse markers).
  const handleOutputKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!(event.metaKey || event.ctrlKey)) return;
    if (event.key !== "a" && event.key !== "c") return;
    event.preventDefault();
    if (event.key === "c") {
      if (output && !error) safeCopyToClipboard(output);
      return;
    }
    const container = outputRef.current;
    if (!container || !output) return;
    const range = document.createRange();
    range.selectNodeContents(container);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  useEffect(() => {
    return listenGlobalToolCommand((command) => {
      if (command === "tool.clear") {
        clearTool();
      } else if (command === "tool.copy-output" && output && !error) {
        safeCopyToClipboard(output);
      }
    });
  }, [error, output]);

  const toggleNode = (path: string) => {
    setCollapsedNodes((prev) => {
      const willCollapse = !prev[path];
      const next = { ...prev, [path]: willCollapse };
      if (!willCollapse || parsedOutput === null) return next;

      const node = getNodeAtPath(parsedOutput, path);
      if (node === undefined) return next;

      const nested: Record<string, boolean> = {};
      collectContainerPaths(node, path, nested);
      return { ...next, ...nested };
    });
  };

  const collapseAllNodes = () => {
    if (!parsedOutput) return;
    const next: Record<string, boolean> = {};
    collectContainerPaths(parsedOutput, "$", next);
    setCollapsedNodes(next);
  };

  const expandAllNodes = () => {
    setCollapsedNodes({});
  };

  return (
    <div className="flex flex-col gap-5">
<div className="grid gap-4 md:grid-cols-2">
        <div className="relative flex min-h-0 flex-col gap-2">
          <div className="relative flex h-8 items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium">
              <FileText className="size-4 text-muted-foreground" />
              {t("input")}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSavedOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
              >
                <BookMarked className="size-3.5" />
                {tJ("saved")}
                {savedItems.length > 0 ? (
                  <span className="text-brand">{savedItems.length}</span>
                ) : null}
              </button>
              <Badge
                variant={error ? "danger" : "subtle"}
                size="sm"
                className="tabular-nums"
              >
                {error ? tJ("invalid") : `${input.length} ${t("chars")}`}
              </Badge>
            </div>
            {savedOpen ? (
              <JsonSavedPanel
                items={savedItems}
                onSave={(name) => saveItem(name, input)}
                onRemove={removeItem}
                onRestore={setInput}
                onClose={() => setSavedOpen(false)}
              />
            ) : null}
          </div>
          <JsonCodeInput
            value={input}
            onChange={setInput}
            invalid={Boolean(error)}
            placeholder={'{"hello": "world", "n": 42}'}
            className="flex-1 h-[calc(100vh-11rem)] min-h-[420px]"
          />
        </div>
        <div className="flex min-h-0 flex-col gap-2">
          <div className="flex h-8 items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium">
              <FileText className="size-4 text-muted-foreground" />
              {t("output")}
            </label>
            <div className="flex items-center gap-2">
              <Badge variant="subtle" size="sm" className="tabular-nums">
                {output.length} {t("chars")}
              </Badge>
              <CopyButton value={output} />
              {parsedOutput !== null && !error && (
                <>
                  <Button variant="ghost" size="sm" onClick={expandAllNodes} title="Expand all">
                    {tJ("expandAll")}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={collapseAllNodes} title="Collapse all">
                    {tJ("collapseAll")}
                  </Button>
                </>
              )}
            </div>
          </div>
          {error ? (
            <div className="flex flex-1 flex-col gap-2">
              {invisibleFix ? (
                <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-warning/50 bg-warning/10 px-3 py-2 text-xs text-muted-foreground">
                  <AlertTriangle className="size-3.5 shrink-0 text-warning" />
                  <span>
                    {tJ("invisibleHint", {
                      name: invisibleFix.first.name,
                      line: invisibleFix.first.line,
                      count: invisibleFix.count,
                    })}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="ml-auto shrink-0"
                    onClick={() => setInput(invisibleFix.cleaned)}
                  >
                    <Sparkles className="size-3.5" />
                    {tJ("fixInvisible")}
                  </Button>
                </div>
              ) : null}
              <Textarea
                value={error}
                readOnly
                invalid
                className="flex-1 min-h-[420px]"
                placeholder="—"
              />
            </div>
          ) : (
            <div
              ref={outputRef}
              tabIndex={0}
              onKeyDown={handleOutputKeyDown}
              className="h-[calc(100vh-11rem)] min-h-[420px] select-text overflow-auto rounded-[10px] border border-border-strong bg-card/60 p-3 font-mono text-[12.5px] leading-relaxed outline-none [&_*]:select-text"
            >
              {parsedOutput !== null ? (
                <div className="[counter-reset:line] [&_.json-ln]:select-none [&_.json-ln]:text-[11px] [&_.json-ln]:text-muted-foreground/70 [&_.json-line]:[counter-increment:line] [&_.json-ln]:before:content-[counter(line)]">
                  <InteractiveJsonOutput
                    value={parsedOutput}
                    path="$"
                    label=""
                    kind="root"
                    indentUnit={INDENT_UNIT_PX[indent]}
                    collapsedNodes={collapsedNodes}
                    onToggle={toggleNode}
                    expandLabel={tJ("expandNode")}
                    collapseLabel={tJ("collapseNode")}
                  />
                </div>
              ) : (
                <pre className="m-0 p-0" dangerouslySetInnerHTML={{ __html: highlightedOutputWithLineNumbers || "—" }} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function JsonTreeNode({
  value,
  path,
  label,
  kind,
  collapsedNodes,
  onToggle,
  expandLabel,
  collapseLabel,
}: {
  value: unknown;
  path: string;
  label: string;
  kind: JsonNodeKind;
collapsedNodes: Record<string, boolean>;
  onToggle: (path: string) => void;
  expandLabel: string;
  collapseLabel: string;
}) {
  if (Array.isArray(value)) {
    const collapsed = Boolean(collapsedNodes[path]);
    const count = value.length;
    return (
      <div className="space-y-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggle(path)}
            className="inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            aria-label={collapsed ? expandLabel : collapseLabel}
          >
            {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
          <NodeLabel label={label} kind={kind} />
          <span className="rounded border border-cyan-500/35 bg-cyan-500/10 px-1.5 py-0.5 text-[11px] font-medium text-cyan-700 dark:text-cyan-300">
            array
          </span>
          <span className="text-[11px] text-muted-foreground">{count}</span>
        </div>
        {!collapsed && count > 0 ? (
          <div className="ml-5 space-y-1 border-l border-border/70 pl-3">
            {value.map((item, index) => (
              <JsonTreeNode
                key={`${path}/[${index}]`}
                value={item}
                path={`${path}[${index}]`}
                label={`${index}`}
                kind="index"
                collapsedNodes={collapsedNodes}
                onToggle={onToggle}
                expandLabel={expandLabel}
                collapseLabel={collapseLabel}
              />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (isJsonObject(value)) {
    const entries = Object.entries(value);
    const collapsed = Boolean(collapsedNodes[path]);
    const count = entries.length;
    return (
      <div className="space-y-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggle(path)}
            className="inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            aria-label={collapsed ? expandLabel : collapseLabel}
          >
            {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
          <NodeLabel label={label} kind={kind} />
          <span className="rounded border border-violet-500/35 bg-violet-500/10 px-1.5 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
            object
          </span>
          <span className="text-[11px] text-muted-foreground">{count}</span>
        </div>
        {!collapsed && count > 0 ? (
          <div className="ml-5 space-y-1 border-l border-border/70 pl-3">
            {entries.map(([key, child]) => (
              <JsonTreeNode
                key={`${path}.${key}`}
                value={child}
                path={`${path}.${key}`}
                label={key}
                kind="key"
                collapsedNodes={collapsedNodes}
                onToggle={onToggle}
                expandLabel={expandLabel}
                collapseLabel={collapseLabel}
              />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  const primitive = formatPrimitive(value);
  return (
    <div className="flex items-center gap-1">
      <span className="inline-block size-5" />
      <NodeLabel label={label} kind={kind} />
      <span className={primitive.className}>{primitive.text}</span>
    </div>
  );
}

function NodeLabel({ label, kind }: { label: string; kind: JsonNodeKind }) {
  if (kind === "root") return <span className="font-mono text-[12px] text-brand">$</span>;
  if (kind === "index") return <span className="font-mono text-[12px] text-muted-foreground">[{label}]</span>;
  return (
    <span className="font-mono text-[12px]">
      <span className="text-brand">{label}</span>
      <span className="text-muted-foreground">:</span>
    </span>
  );
}

function InteractiveJsonOutput({
  value,
  path,
  label,
  kind,
  indentUnit,
  collapsedNodes,
  onToggle,
  expandLabel,
  collapseLabel,
  depth = 0,
}: {
  value: unknown;
  path: string;
  label: string;
  kind: JsonNodeKind;
  indentUnit: number;
  collapsedNodes: Record<string, boolean>;
  onToggle: (path: string) => void;
  expandLabel: string;
  collapseLabel: string;
  depth?: number;
}) {
  if (Array.isArray(value)) {
    const collapsed = Boolean(collapsedNodes[path]);
    const count = value.length;
    const showKey = kind === "key";
    return (
      <div className="space-y-0">
        <div className="json-line grid grid-cols-[2rem_minmax(0,1fr)] items-center text-[12px]">
          <div className="relative h-4">
            <button
              type="button"
              onClick={() => onToggle(path)}
              className="absolute left-0 top-1/2 inline-flex size-4 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={collapsed ? expandLabel : collapseLabel}
            >
              {collapsed ? <ChevronRight className="size-3" /> : <ChevronDown className="size-3" />}
            </button>
            <span className="json-ln absolute left-3 top-1/2 -translate-y-1/2 tabular-nums text-[11px] text-muted-foreground/70" />
          </div>
          <div className="flex items-center gap-1" style={{ paddingLeft: `${depth * indentUnit}px` }}>
            {showKey ? (
              <span>
                <span className="text-brand">
                  {'"'}
                  {label}
                  {'"'}
                </span>
                <span className="text-muted-foreground">:</span>
              </span>
            ) : null}
            <span className="text-muted-foreground">[</span>
            {collapsed ? <span className="text-muted-foreground">...</span> : null}
            {collapsed ? <span className="text-muted-foreground/55 italic">{`/* ${count} */`}</span> : null}
            {collapsed ? <span className="text-muted-foreground">]</span> : null}
          </div>
        </div>
        {!collapsed ? (
          <>
            {count > 0 ? (
              <div className="space-y-0">
                {value.map((item, index) => (
                  <InteractiveJsonOutput
                    key={`${path}/[${index}]`}
                    value={item}
                    path={`${path}[${index}]`}
                    label={String(index)}
                    kind="index"
                    indentUnit={indentUnit}
                    collapsedNodes={collapsedNodes}
                    onToggle={onToggle}
                    expandLabel={expandLabel}
                    collapseLabel={collapseLabel}
                    depth={depth + 1}
                  />
                ))}
              </div>
            ) : null}
            <div className="json-line grid grid-cols-[2rem_minmax(0,1fr)] items-center text-[12px]">
              <div className="relative h-4">
                <span className="json-ln absolute left-3 top-1/2 -translate-y-1/2 tabular-nums text-[11px] text-muted-foreground/70" />
              </div>
              <div className="flex items-center gap-1" style={{ paddingLeft: `${depth * indentUnit}px` }}>
                <span className="text-muted-foreground">]</span>
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  if (isJsonObject(value)) {
    const entries = Object.entries(value);
    const collapsed = Boolean(collapsedNodes[path]);
    const count = entries.length;
    const showKey = kind === "key";
    return (
      <div className="space-y-0">
        <div className="json-line grid grid-cols-[2rem_minmax(0,1fr)] items-center text-[12px]">
          <div className="relative h-4">
            <button
              type="button"
              onClick={() => onToggle(path)}
              className="absolute left-0 top-1/2 inline-flex size-4 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={collapsed ? expandLabel : collapseLabel}
            >
              {collapsed ? <ChevronRight className="size-3" /> : <ChevronDown className="size-3" />}
            </button>
            <span className="json-ln absolute left-3 top-1/2 -translate-y-1/2 tabular-nums text-[11px] text-muted-foreground/70" />
          </div>
          <div className="flex items-center gap-1" style={{ paddingLeft: `${depth * indentUnit}px` }}>
            {showKey ? (
              <span>
                <span className="text-brand">
                  {'"'}
                  {label}
                  {'"'}
                </span>
                <span className="text-muted-foreground">:</span>
              </span>
            ) : null}
            <span className="text-muted-foreground">{"{"}</span>
            {collapsed ? <span className="text-muted-foreground">...</span> : null}
            {collapsed ? <span className="text-muted-foreground/55 italic">{`/* ${count} */`}</span> : null}
            {collapsed ? <span className="text-muted-foreground">{"}"}</span> : null}
          </div>
        </div>
        {!collapsed ? (
          <>
            {count > 0 ? (
              <div className="space-y-0">
                {entries.map(([key, child]) => (
                  <InteractiveJsonOutput
                    key={`${path}.${key}`}
                    value={child}
                    path={`${path}.${key}`}
                    label={key}
                    kind="key"
                    indentUnit={indentUnit}
                    collapsedNodes={collapsedNodes}
                    onToggle={onToggle}
                    expandLabel={expandLabel}
                    collapseLabel={collapseLabel}
                    depth={depth + 1}
                  />
                ))}
              </div>
            ) : null}
            <div className="json-line grid grid-cols-[2rem_minmax(0,1fr)] items-center text-[12px]">
              <div className="relative h-4">
                <span className="json-ln absolute left-3 top-1/2 -translate-y-1/2 tabular-nums text-[11px] text-muted-foreground/70" />
              </div>
              <div className="flex items-center gap-1" style={{ paddingLeft: `${depth * indentUnit}px` }}>
                <span className="text-muted-foreground">{"}"}</span>
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  const primitive = formatPrimitive(value);
  const showKey = kind === "key";
  return (
    <div className="json-line grid grid-cols-[2rem_minmax(0,1fr)] items-center text-[12px]">
      <div className="relative h-4">
        <span className="json-ln absolute left-3 top-1/2 -translate-y-1/2 tabular-nums text-[11px] text-muted-foreground/70" />
      </div>
      <div className="flex items-center gap-1" style={{ paddingLeft: `${depth * indentUnit}px` }}>
        {showKey ? (
          <>
            <span className="text-brand">
              {'"'}
              {label}
              {'"'}
            </span>
            <span className="text-muted-foreground">:</span>
          </>
        ) : null}
        <span className={primitive.className}>{primitive.text}</span>
      </div>
    </div>
  );
}

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function collectContainerPaths(
  value: unknown,
  path: string,
  out: Record<string, boolean>,
) {
  if (Array.isArray(value)) {
    out[path] = true;
    value.forEach((item, index) => collectContainerPaths(item, `${path}[${index}]`, out));
    return;
  }
  if (isJsonObject(value)) {
    out[path] = true;
    Object.entries(value).forEach(([key, child]) => collectContainerPaths(child, `${path}.${key}`, out));
  }
}

function getNodeAtPath(root: unknown, path: string): unknown {
  if (path === "$") return root;
  let current: unknown = root;
  let i = 1;

  while (i < path.length) {
    if (path[i] === ".") {
      i += 1;
      let j = i;
      while (j < path.length && path[j] !== "." && path[j] !== "[") j += 1;
      const key = path.slice(i, j);
      if (!isJsonObject(current) || !(key in current)) return undefined;
      current = (current as Record<string, unknown>)[key];
      i = j;
      continue;
    }

    if (path[i] === "[") {
      const end = path.indexOf("]", i);
      if (end === -1) return undefined;
      const indexRaw = path.slice(i + 1, end);
      const index = Number(indexRaw);
      if (!Array.isArray(current) || !Number.isInteger(index) || index < 0 || index >= current.length) {
        return undefined;
      }
      current = current[index];
      i = end + 1;
      continue;
    }

    i += 1;
  }

  return current;
}

function formatPrimitive(value: unknown): { text: string; className: string } {
  if (typeof value === "string") return { text: `"${value}"`, className: "font-mono text-[12px] text-accent" };
  if (typeof value === "number") return { text: String(value), className: "font-mono text-[12px] text-warning" };
  if (typeof value === "boolean") return { text: String(value), className: "font-mono text-[12px] text-danger" };
  if (value === null) return { text: "null", className: "font-mono text-[12px] text-danger" };
  return { text: String(value), className: "font-mono text-[12px] text-muted-foreground" };
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [k, sortKeysDeep(v)]);
    return Object.fromEntries(entries);
  }
  return value;
}
