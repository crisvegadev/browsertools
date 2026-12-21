import type { ReactNode } from "react";
import { ToolShell } from "@/components/ToolShell";
import { tools } from "@/tools/registry";
import { toPublicList } from "@/tools/types";

export default function ToolLayout({ children }: { children: ReactNode }) {
  return <ToolShell tools={toPublicList(tools)}>{children}</ToolShell>;
}
