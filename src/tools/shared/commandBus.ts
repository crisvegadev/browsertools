"use client";

export type GlobalToolCommand = "tool.clear" | "tool.copy-output" | "tool.load-example";

const EVENT_NAME = "browsertools:command";

export function dispatchGlobalToolCommand(command: GlobalToolCommand) {
  window.dispatchEvent(
    new CustomEvent<{ command: GlobalToolCommand }>(EVENT_NAME, {
      detail: { command },
    }),
  );
}

export function listenGlobalToolCommand(
  handler: (command: GlobalToolCommand) => void,
) {
  const listener = (event: Event) => {
    const custom = event as CustomEvent<{ command?: GlobalToolCommand }>;
    const command = custom.detail?.command;
    if (!command) return;
    handler(command);
  };
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}

