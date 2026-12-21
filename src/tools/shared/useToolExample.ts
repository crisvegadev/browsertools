"use client";

import { useEffect, useRef } from "react";
import { listenGlobalToolCommand } from "./commandBus";

/**
 * Runs `load` when the page's "Load example" button is pressed. Pair it with
 * `hasExample: true` in the tool's meta.ts so the button is shown.
 */
export function useToolExample(load: () => void) {
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(
    () =>
      listenGlobalToolCommand((command) => {
        if (command === "tool.load-example") loadRef.current();
      }),
    [],
  );
}
