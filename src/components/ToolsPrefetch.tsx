"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "@/i18n/navigation";

/**
 * How many routes a cold load warms. The incoming `slugs` keep the catalog's
 * order, which is already popularity-sorted (`src/tools/registry.ts` applies
 * `sortByPopularity`), so the first N entries are the N most-used tools.
 */
export const PREFETCH_TOP_N = 12;

export function ToolsPrefetch({ slugs }: { slugs: string[] }) {
  const router = useRouter();

  const targets = useMemo(() => slugs.slice(0, PREFETCH_TOP_N), [slugs]);
  // Content-derived key: a parent re-render that produces a same-content array
  // with a new identity must not re-prefetch. Slugs never contain "|".
  const key = targets.join("|");

  useEffect(() => {
    for (const slug of key.split("|")) {
      if (slug) router.prefetch(`/${slug}`);
    }
  }, [router, key]);

  return null;
}
