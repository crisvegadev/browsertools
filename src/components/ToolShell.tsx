"use client";

import { useState, useEffect } from "react";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { ToolMetaPublic } from "@/tools/types";
import { Sidebar } from "./Sidebar";
import { SiteHeader } from "./SiteHeader";
import { Logo } from "./ui/Logo";
import { Button } from "./ui/Button";

const SIDEBAR_COLLAPSED_KEY = "tool-shell:sidebar-collapsed";

export function ToolShell({
  tools,
  children,
}: {
  tools: ToolMetaPublic[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    try {
      setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1");
    } catch (error) {
      console.warn("Could not read sidebar collapsed state", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? "1" : "0");
    } catch (error) {
      console.warn("Could not persist sidebar collapsed state", error);
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const target =
        document.querySelector<HTMLTextAreaElement>("textarea:not([disabled])") ??
        document.querySelector<HTMLInputElement>(
          "input:not([type='hidden']):not([disabled]):not([readonly])"
        );

      if (!target) return;
      target.focus();

      if (target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) {
        const end = target.value.length;
        target.setSelectionRange(end, end);
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <SiteHeader showMenu onMenuClick={() => setOpen((v) => !v)} />

      <div className="flex flex-1">
        <div className="relative hidden lg:block">
          <aside
            className={cn(
              "sticky top-14 h-[calc(100vh-3.5rem)] shrink-0 overflow-hidden transition-[width,border-color] duration-200",
              sidebarCollapsed
                ? "w-0 border-r border-transparent"
                : "w-[260px] border-r border-border/60",
            )}
          >
            {!sidebarCollapsed ? <Sidebar tools={tools} /> : null}
          </aside>
          <Button
            variant={sidebarCollapsed ? "brand" : "outline"}
            size="icon"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className={cn(
              "absolute right-0 top-4 z-20 translate-x-1/2 rounded-full shadow-sm",
              sidebarCollapsed
                ? "border-brand/70 bg-brand text-brand-foreground shadow-[0_10px_24px_-10px_hsl(var(--brand)/0.9)]"
                : "border-border/70 bg-card/95",
            )}
            aria-label={sidebarCollapsed ? tNav("expandToolsList") : tNav("collapseToolsList")}
            title={sidebarCollapsed ? tNav("expandToolsList") : tNav("collapseToolsList")}
          >
            {sidebarCollapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>

        {/* Mobile drawer */}
        <div
          className={
            "fixed inset-y-0 left-0 z-50 w-[min(90vw,320px)] border-r border-border bg-background transition-transform duration-200 ease-out lg:hidden " +
            (open ? "translate-x-0 shadow-2xl" : "-translate-x-full")
          }
        >
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <Logo size={24} />
            <Button
              variant="ghost"
              size="iconSm"
              onClick={() => setOpen(false)}
              aria-label={tCommon("close")}
            >
              <X />
            </Button>
          </div>
          <div className="h-[calc(100vh-3.5rem)] pb-[env(safe-area-inset-bottom)]">
            <Sidebar tools={tools} onNavigate={() => setOpen(false)} />
          </div>
        </div>

        {open && (
          <button
            type="button"
            aria-label={tCommon("closeMenu")}
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-4 sm:py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
