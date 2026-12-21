import test, { mock } from "node:test";
import assert from "node:assert/strict";
import {
  URL_SYNC_CAP_BYTES, URL_SYNC_DEBOUNCE_MS, byteLength, shouldSyncValue, capSyncParams,
  syncIsNeeded, deferUrlSync, createUrlSyncer, type UrlSyncParams,
} from "./urlState.ts";

/**
 * Contract under test (specs/url-state/spec.md + design §5): the payload cap is UTF-8 BYTES per
 * declared payload param with an inclusive boundary; writes are trailing-edge debounced with
 * last-value-wins and unmount cancel; an over-cap transition DELETES the param exactly once;
 * every decision helper runs with no DOM, no `window`, no React.
 */

// `window`/`history` must stay inside the imperative wrapper, never at module scope. If this
// fails the module stopped being DOM-free and nothing below is valid evidence.
test("DOM-free module load + pinned constants", () => {
  assert.equal(typeof globalThis.window, "undefined");
  assert.equal(typeof globalThis.history, "undefined");
  assert.equal(URL_SYNC_CAP_BYTES, 32768);
  assert.equal(URL_SYNC_DEBOUNCE_MS, 400);
  assert.ok(URL_SYNC_DEBOUNCE_MS >= 300 && URL_SYNC_DEBOUNCE_MS <= 500);
});

test("byteLength measures UTF-8 bytes, not String.length", () => {
  assert.deepEqual(["", "abc", "ñ", "€", "𝌆"].map(byteLength), [0, 3, 2, 3, 4]);
  assert.notEqual(byteLength("ñ"), "ñ".length);
});

test("shouldSyncValue: delete path, inclusive cap boundary, multibyte measured in bytes", () => {
  assert.deepEqual([null, undefined, ""].map((v) => shouldSyncValue(v)), [false, false, false]);
  assert.equal(shouldSyncValue("x"), true);
  const atCap = "a".repeat(URL_SYNC_CAP_BYTES);
  assert.equal(byteLength(atCap), URL_SYNC_CAP_BYTES);
  assert.equal(shouldSyncValue(atCap), true, "exactly at the cap is writable");
  assert.equal(shouldSyncValue(`${atCap}a`), false, "one byte over is not");
  assert.equal(shouldSyncValue("€".repeat(10_922)), true); // 32 766 bytes
  assert.equal(shouldSyncValue("€".repeat(10_923)), false); // 32 769 bytes
  const wide = "€".repeat(20_000); // 60 000 bytes in 20 000 characters
  assert.ok(wide.length < URL_SYNC_CAP_BYTES && byteLength(wide) === 60_000);
  assert.equal(shouldSyncValue(wide), false, "rejected although length < 32 768");
  assert.deepEqual([shouldSyncValue("abc", 3), shouldSyncValue("abcd", 3)], [true, false]);
});

test("capSyncParams: over-cap payload → null, everything else untouched, input never mutated", () => {
  const over = "€".repeat(20_000);
  const params: UrlSyncParams = { i: over, m: "batch", d: ";", v: "table", tr: "0" };
  const snapshot = { ...params };
  const capped = capSyncParams(params, ["i"]);
  assert.deepEqual(capped, { i: null, m: "batch", d: ";", v: "table", tr: "0" });
  assert.notEqual(capped, params, "returns a new object");
  assert.deepEqual(params, snapshot, "input not mutated");
  const atCap = "a".repeat(URL_SYNC_CAP_BYTES);
  assert.deepEqual(capSyncParams({ i: atCap, m: null }, ["i"]), { i: atCap, m: null }, "under-cap payload survives in full");
  assert.deepEqual(capSyncParams({ i: "xxx", blob: "ok" }, ["i", "blob"]), { i: "xxx", blob: "ok" }, "per-value evaluation");
  assert.deepEqual(capSyncParams({ i: "xxx" }, ["i", "z"]), { i: "xxx" }, "absent param is not invented");
  const big = "x".repeat(URL_SYNC_CAP_BYTES + 1);
  assert.deepEqual(capSyncParams({ i: big, other: big }, ["i"]), { i: null, other: big }, "undeclared param is never capped");
});

test("syncIsNeeded: effective values (null/\"\"/undefined ≡ absent) vs the live search", () => {
  const cases: [UrlSyncParams, string, boolean][] = [
    [{ i: "x" }, "i=x", false],
    [{ i: "y" }, "i=x", true],
    [{ i: "" }, "", false],
    [{ i: null }, "", false],
    [{ i: undefined }, "", false],
    [{ i: null }, "i=x", true],
    [{ i: "x" }, "", true],
    [{ i: "x", m: "batch" }, "i=x", true],
    [{ i: "x", m: null }, "i=x", false],
    [{}, "i=x&m=batch", false], // keys outside the update set are never compared
  ];
  for (const [params, search, expected] of cases) {
    assert.equal(syncIsNeeded(params, search), expected, `${search} <- ${JSON.stringify(params)}`);
  }
});

/** Run `body` with `setTimeout` mocked, always restoring real timers. */
function withFakeTimers(body: () => void) {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    body();
  } finally {
    mock.timers.reset();
  }
}

function counter(delayMs?: number) {
  let calls = 0;
  return { d: deferUrlSync(() => (calls += 1), delayMs), calls: () => calls };
}

test("deferUrlSync: trailing-edge, last-value-wins, flush, cancel, re-arm", () => {
  withFakeTimers(() => {
    const burst = counter(400);
    for (let i = 0; i < 10; i += 1) burst.d.run();
    mock.timers.tick(399);
    assert.equal(burst.calls(), 0, "nothing fires before the window elapses");
    mock.timers.tick(1);
    assert.equal(burst.calls(), 1, "exactly one call for the whole burst");
    mock.timers.tick(10_000);
    assert.equal(burst.calls(), 1, "no phantom repeat calls while idle");
    burst.d.run();
    mock.timers.tick(400);
    assert.equal(burst.calls(), 2, "re-arms after the window elapsed");

    const fl = counter(400);
    fl.d.flush();
    assert.equal(fl.calls(), 0, "flush with nothing pending is a no-op");
    fl.d.run();
    fl.d.flush();
    assert.equal(fl.calls(), 1);
    mock.timers.tick(10_000);
    assert.equal(fl.calls(), 1, "flush leaves no pending timer behind");

    const cn = counter(400);
    cn.d.run();
    cn.d.cancel();
    mock.timers.tick(10_000);
    assert.equal(cn.calls(), 0, "cancel drops the pending call");
    cn.d.run();
    mock.timers.tick(400);
    assert.equal(cn.calls(), 1, "cancel does not disarm future scheduling");

    const def = counter();
    def.d.run();
    mock.timers.tick(URL_SYNC_DEBOUNCE_MS - 1);
    assert.equal(def.calls(), 0);
    mock.timers.tick(1);
    assert.equal(def.calls(), 1, "default delay is the shared constant");
  });
});

type Harness = {
  syncer: ReturnType<typeof createUrlSyncer>;
  writes: UrlSyncParams[];
  search: () => string;
  param: (key: string) => string | null;
};

function harness(opts: { search?: string } = {}): Harness {
  const writes: UrlSyncParams[] = [];
  let search = opts.search ?? "";
  // Injected write mirrors production replaceUrlParams semantics so the scheduler runs with no window.
  const syncer = createUrlSyncer({
    consumer: "test-tool",
    payloadParams: ["i"],
    write: (params) => {
      writes.push({ ...params });
      const sp = new URLSearchParams(search);
      for (const [key, value] of Object.entries(params)) {
        if (value == null || value === "") sp.delete(key);
        else sp.set(key, value);
      }
      search = sp.toString();
    },
    readSearch: () => search,
  });
  return { syncer, writes, search: () => search, param: (key) => new URLSearchParams(search).get(key) };
}

const settle = () => mock.timers.tick(URL_SYNC_DEBOUNCE_MS);

test("createUrlSyncer: coalesced burst carries the latest set in full", () => {
  withFakeTimers(() => {
    const h = harness({ search: "i=a&m=batch" });
    for (let i = 0; i < 9; i += 1) h.syncer.sync({ i: `value-${i}`, m: "batch" });
    assert.equal(h.writes.length, 0, "no write on the keystroke path");
    h.syncer.sync({ i: "value-9", m: null });
    settle();
    assert.deepEqual(h.writes, [{ i: "value-9", m: null }], "one write, latest params only");
    assert.equal(h.param("i"), "value-9");
    assert.equal(h.param("m"), null, "an option dropped by the final set must not stay stale");
  });
});

test("createUrlSyncer: over-cap transition deletes i once, stays quiet, then recovers", () => {
  withFakeTimers(() => {
    const h = harness({ search: `i=${"s".repeat(10_000)}&m=batch` });
    h.syncer.sync({ i: "€".repeat(20_000), m: "batch" });
    settle();
    assert.equal(h.writes.length, 1, "exactly one coalesced write performs the deletion");
    assert.equal(h.writes[0].i, null);
    assert.equal(h.writes[0].m, "batch", "small option params survive");
    assert.equal(h.param("i"), null);
    assert.ok(!h.search().includes("s".repeat(100)), "no oversized trace remains in the URL");
    h.syncer.sync({ i: "€".repeat(20_001), m: "batch" });
    settle();
    h.syncer.sync({ i: "€".repeat(25_000), m: "batch" });
    settle();
    assert.equal(h.writes.length, 1, "the next two over-cap windows issue zero writes");
    h.syncer.sync({ i: "recovered", m: "batch" });
    settle();
    assert.equal(h.writes.length, 2, "reducing under the cap writes the value back");
    assert.equal(h.param("i"), "recovered");
    assert.equal(h.param("m"), "batch");
    assert.ok(!h.search().includes("€"), "no trace of the oversized payload survives");
  });
});

test("createUrlSyncer: unmount cancel and never-written over-cap values issue no write", () => {
  withFakeTimers(() => {
    const empty = harness();
    empty.syncer.sync({ i: "€".repeat(20_000), m: null });
    settle();
    assert.equal(empty.writes.length, 0, "no delete-only write for a param that was absent");
    assert.equal(empty.search(), "");
    empty.syncer.sync({ i: "€".repeat(21_000), m: null });
    settle();
    assert.equal(empty.writes.length, 0, "and none on the following window either");

    empty.syncer.sync({ i: "pending" });
    empty.syncer.cancel();
    mock.timers.tick(URL_SYNC_DEBOUNCE_MS * 2);
    assert.equal(empty.writes.length, 0, "no write on a departed component's behalf");
    empty.syncer.sync({ i: "first" });
    empty.syncer.cancel();
    empty.syncer.sync({ i: "second" });
    settle();
    assert.deepEqual(empty.writes, [{ i: "second" }], "cancel is replaced on re-schedule");

    empty.syncer.sync({ i: "final", m: "batch" });
    empty.syncer.flush();
    assert.deepEqual(empty.writes[1], { i: "final", m: "batch" }, "flush fires immediately");
    mock.timers.tick(URL_SYNC_DEBOUNCE_MS * 2);
    assert.equal(empty.writes.length, 2, "flush clears the pending timer");
  });
});

test("createUrlSyncer: under-cap writes are byte-identical to the pre-change update set", () => {
  withFakeTimers(() => {
    const value = "hello world &?=é — 100% <ok>";
    const h = harness();
    h.syncer.sync({ i: value, m: "batch" });
    settle();
    assert.deepEqual(h.writes, [{ i: value, m: "batch" }], "same params, names and values");
    assert.equal(h.param("i"), value, "same encoding: the value round-trips through the query");
  });
});

test("createUrlSyncer: DOM-free defaults are lazy, never touched at construction", () => {
  withFakeTimers(() => {
    const syncer = createUrlSyncer({ consumer: "no-dom", payloadParams: ["i"] });
    syncer.sync({ i: "would-have-thrown" });
    syncer.cancel();
    assert.equal(typeof globalThis.window, "undefined");
  });
});
