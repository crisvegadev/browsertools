import type { ToolMeta } from "./types";
import { toolMetas } from "./metas";
import { sortByPopularity } from "./popularity";

export const tools: ToolMeta[] = sortByPopularity(toolMetas);

export const toolsBySlug: Record<string, ToolMeta> = Object.fromEntries(
  tools.map((t) => [t.slug, t]),
);

export function getTool(slug: string): ToolMeta | undefined {
  return toolsBySlug[slug];
}

export function groupByCategory(list: ToolMeta[] = tools) {
  return list.reduce<Record<string, ToolMeta[]>>((acc, t) => {
    (acc[t.category] ||= []).push(t);
    return acc;
  }, {});
}
