"use client";

/** Payload cap per declared param value, measured in UTF-8 bytes. Boundary is inclusive. */
export const URL_SYNC_CAP_BYTES = 32768;
/** Trailing-edge settling window shared by every URL-syncing tool (300–500 ms band). */
export const URL_SYNC_DEBOUNCE_MS = 400;

export type UrlSyncParams = Record<string, string | null | undefined>;

// Constructed once per module, never per call: the cap check runs on every sync.
const urlSyncEncoder = new TextEncoder();

/* ---------------- pure decision helpers: no window, no history, no React ---------------- */

/** UTF-8 byte length of a string (a multibyte payload is capped by bytes, not characters). */
export function byteLength(value: string): number {
  return urlSyncEncoder.encode(value).length;
}

/**
 * May this value be written to the URL? `null`/`undefined`/`""` are false so they keep
 * reusing the existing delete path; anything over `capBytes` is false as well.
 */
export function shouldSyncValue(
  value: string | null | undefined,
  capBytes: number = URL_SYNC_CAP_BYTES,
): boolean {
  if (value == null || value === "") return false;
  return byteLength(value) <= capBytes;
}

/**
 * Copy of `params` with each declared payload param that fails {@link shouldSyncValue}
 * replaced by `null` (i.e. "delete"). Every other key/value passes through untouched and
 * the input object is never mutated.
 */
export function capSyncParams(
  params: UrlSyncParams,
  payloadParams: readonly string[],
  capBytes: number = URL_SYNC_CAP_BYTES,
): UrlSyncParams {
  const capped: UrlSyncParams = { ...params };
  for (const key of payloadParams) {
    if (!Object.prototype.hasOwnProperty.call(capped, key)) continue;
    if (!shouldSyncValue(capped[key], capBytes)) capped[key] = null;
  }
  return capped;
}

/**
 * Would writing `params` actually change `search`? Compared per key against the live search,
 * with `null`/`undefined`/`""` all equivalent to "absent", so an over-cap state that is already
 * reflected in the URL needs no further write (the delete-once guarantee).
 */
export function syncIsNeeded(params: UrlSyncParams, search: string): boolean {
  const current = new URLSearchParams(search);
  for (const [key, value] of Object.entries(params)) {
    const effective = value == null || value === "" ? null : value;
    if (current.get(key) !== effective) return true;
  }
  return false;
}

/* ---------------- thin imperative wrappers: the only timer, the only window access ---------------- */

/**
 * Trailing-edge debounce; the last `run()` before the window elapses wins. `delayMs` is
 * injectable so tests never depend on wall time. Never touches a DOM global.
 */
export function deferUrlSync(
  fn: () => void,
  delayMs: number = URL_SYNC_DEBOUNCE_MS,
): { run: () => void; flush: () => void; cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clear = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return {
    run() {
      clear();
      timer = setTimeout(() => {
        timer = null;
        fn();
      }, delayMs);
    },
    flush() {
      if (timer === null) return;
      clear();
      fn();
    },
    cancel() {
      clear();
    },
  };
}

export interface UrlSyncer {
  /** Called from the consumer's sync effect with the same complete param object as before. */
  sync: (params: UrlSyncParams) => void;
  /** Fire the pending sync now (no consumer needs it today; kept for pagehide use). */
  flush: () => void;
  /** Drop the pending sync. Mandatory in the consumer's effect cleanup. */
  cancel: () => void;
}

/**
 * The single URL write path for tool state: debounce + cap + skip no-op writes.
 * `write`/`readSearch` are injectable so the whole scheduler is testable with no `window`;
 * the defaults read `window` only when called, never at module scope.
 */
export function createUrlSyncer(opts: {
  consumer: string;
  payloadParams: readonly string[];
  write?: (params: UrlSyncParams) => void;
  readSearch?: () => string;
  debounceMs?: number;
  capBytes?: number;
}): UrlSyncer {
  const { consumer: _consumer, payloadParams, capBytes = URL_SYNC_CAP_BYTES } = opts;
  void _consumer; // debug label only, no behavioral role
  const write = opts.write ?? ((params: UrlSyncParams) => replaceUrlParams(params));
  const readSearch = opts.readSearch ?? (() => window.location.search);

  let pending: UrlSyncParams | null = null;
  const timer = deferUrlSync(() => {
    if (pending === null) return;
    const params = capSyncParams(pending, payloadParams, capBytes);
    pending = null;
    if (!syncIsNeeded(params, readSearch())) return;
    write(params);
  }, opts.debounceMs ?? URL_SYNC_DEBOUNCE_MS);

  return {
    sync(params) {
      pending = { ...params };
      timer.run();
    },
    flush() {
      timer.flush();
    },
    cancel() {
      pending = null;
      timer.cancel();
    },
  };
}

export function readUrlParams(paramNames: string[]) {
  const search = new URLSearchParams(window.location.search);
  const result: Record<string, string | null> = {};
  for (const name of paramNames) {
    result[name] = search.get(name);
  }
  return result;
}

export function replaceUrlParams(updates: Record<string, string | null | undefined>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(updates)) {
    if (value == null || value === "") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }
  window.history.replaceState({}, "", url);
}

