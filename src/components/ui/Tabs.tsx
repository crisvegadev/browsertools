"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface TabsCtx<T extends string = string> {
  value: T;
  setValue: (v: T) => void;
  name: string;
}

const Ctx = React.createContext<TabsCtx | null>(null);

function useTabs() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("Tabs components must be inside <Tabs>");
  return ctx;
}

export interface TabsProps<T extends string> {
  value?: T;
  defaultValue: T;
  onValueChange?: (v: T) => void;
  children: React.ReactNode;
  className?: string;
  name?: string;
}

export function Tabs<T extends string>({
  value,
  defaultValue,
  onValueChange,
  children,
  className,
  name,
}: TabsProps<T>) {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = (isControlled ? value : inner) as T;
  const setValue = React.useCallback(
    (v: T) => {
      if (!isControlled) setInner(v);
      onValueChange?.(v);
    },
    [isControlled, onValueChange],
  );

  const generatedName = React.useId();

  const ctxValue: TabsCtx = {
    value: current as string,
    setValue: setValue as (v: string) => void,
    name: name ?? generatedName,
  };

  return (
    <Ctx.Provider value={ctxValue}>
      <div className={cn("flex flex-col gap-4", className)}>{children}</div>
    </Ctx.Provider>
  );
}

export function TabsList({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex h-9 w-fit items-center gap-0.5 rounded-[10px] border border-border bg-muted/40 p-1",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  className,
  children,
  ...props
}: { value: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = useTabs();
  const active = ctx.value === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-state={active ? "active" : "inactive"}
      onClick={() => ctx.setValue(value)}
      className={cn(
        "relative inline-flex h-7 items-center justify-center gap-1.5 rounded-[7px] px-3 text-[13px] font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        active
          ? "bg-background text-foreground shadow-[0_1px_2px_0_hsl(240_10%_0%/0.08),0_1px_0_0_hsl(0_0%_100%/0.05)_inset]"
          : "text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  value,
  className,
  children,
  ...props
}: { value: string } & React.HTMLAttributes<HTMLDivElement>) {
  const ctx = useTabs();
  if (ctx.value !== value) return null;
  return (
    <div
      role="tabpanel"
      data-state="active"
      className={cn("animate-fade-in outline-none", className)}
      {...props}
    >
      {children}
    </div>
  );
}
