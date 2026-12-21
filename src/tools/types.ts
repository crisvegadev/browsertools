import type { ComponentType } from "react";
import type { Locale } from "@/i18n/config";

export type ToolCategory = "encoders" | "generators" | "formatters" | "text";

export interface ToolMeta {
  slug: string;
  id: string;
  category: ToolCategory;
  icon: string;
  name: Record<Locale, string>;
  shortName: Record<Locale, string>;
  description: Record<Locale, string>;
  keywords: Record<Locale, string[]>;
  longDescription?: Record<Locale, string>;
  /**
   * Search-result title (without the site suffix): the phrase people type plus
   * a benefit. Falls back to `name`.
   */
  seoTitle?: Record<Locale, string>;
  /** Search-result snippet (about 140-160 chars). Falls back to `description`. */
  seoDescription?: Record<Locale, string>;
  /** The tool listens for "tool.load-example" (see useToolExample) and the page shows a "Load example" button. */
  hasExample?: boolean;
  load: () => Promise<{ default: ComponentType }>;
}

export type ToolMetaPublic = Omit<ToolMeta, "load">;

export function toPublic(t: ToolMeta): ToolMetaPublic {
  const { load: _load, ...rest } = t;
  void _load;
  return rest;
}

export function toPublicList(list: ToolMeta[]): ToolMetaPublic[] {
  return list.map(toPublic);
}
