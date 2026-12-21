import test from "node:test";
import assert from "node:assert/strict";
import { safeCopyToClipboard } from "./clipboard.ts";

// Contract-only: no test double can touch a real clipboard, so these pin the
// promises — boolean result, never throws, async first, fallback second, restore, no debris.
const withGlobals = (
  t: { after: (fn: () => void) => void },
  navigatorValue: unknown,
  documentValue: unknown,
) => {
  const saved = ["navigator", "document"].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]) as [string, PropertyDescriptor | undefined][];
  Object.defineProperty(globalThis, "navigator", { value: navigatorValue, configurable: true, writable: true });
  Object.defineProperty(globalThis, "document", { value: documentValue, configurable: true, writable: true });
  t.after(() => {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete (globalThis as Record<string, unknown>)[key];
    }
  });
};

const rejected = () => Promise.reject(new Error("NotAllowedError"));

function fakeDoc(options: { exec?: () => boolean; throwOnCreate?: boolean; throwOnRestore?: boolean } = {}) {
  const log: string[] = [];
  const selection = {
    rangeCount: 1,
    getRangeAt: () => ({ cloneRange: () => ({ tag: "saved" }) }),
    removeAllRanges: () => log.push("removeAllRanges"),
    addRange: () => {
      log.push("addRange");
      if (options.throwOnRestore) throw new Error("restore failed");
    },
  };
  const doc = {
    log,
    body: { appendChild: () => log.push("append"), removeChild: () => log.push("remove") },
    createElement: () => {
      if (options.throwOnCreate) throw new Error("no createElement");
      return {
        value: "",
        style: {} as Record<string, string>,
        setAttribute: () => {},
        select: () => log.push("select"),
        setSelectionRange: () => {},
      };
    },
    execCommand: () => {
      log.push("execCommand");
      return options.exec?.() ?? false;
    },
    getSelection: () => selection,
    activeElement: { focus: () => log.push("focus") },
  };
  return doc;
}
test("async clipboard success returns true and skips the fallback", async (t) => {
  const doc = fakeDoc({ exec: () => true });
  let wrote = 0;
  withGlobals(t, { clipboard: { writeText: () => { wrote += 1; return Promise.resolve(); } } }, doc);
  assert.equal(await safeCopyToClipboard("hello"), true);
  assert.equal(wrote, 1);
  assert.equal(doc.log.includes("execCommand"), false);
});
test("async rejection falls through to the fallback exactly once", async (t) => {
  const doc = fakeDoc({ exec: () => true });
  withGlobals(t, { clipboard: { writeText: rejected } }, doc);
  assert.equal(await safeCopyToClipboard("hello"), true);
  assert.equal(doc.log.filter((entry) => entry === "execCommand").length, 1);
});
test("absent async clipboard API uses the fallback and removes its textarea", async (t) => {
  const doc = fakeDoc({ exec: () => true });
  withGlobals(t, {}, doc);
  assert.equal(await safeCopyToClipboard("hello"), true);
  assert.deepEqual(["append", "select", "remove"].map((e) => doc.log.includes(e)), [true, true, true]);
});
test("fallback failure is reported as false, not swallowed", async (t) => {
  const doc = fakeDoc({ exec: () => false });
  withGlobals(t, {}, doc);
  assert.equal(await safeCopyToClipboard("hello"), false);
  assert.equal(doc.log.includes("remove"), true);
});
test("no navigator and no document resolves false without throwing", async (t) => {
  withGlobals(t, undefined, undefined);
  assert.equal(await safeCopyToClipboard("hello"), false);
});
test("every path throwing still resolves to false", async (t) => {
  withGlobals(t, { clipboard: { writeText: rejected } }, fakeDoc({ throwOnCreate: true }));
  assert.equal(await safeCopyToClipboard("hello"), false);
});
test("selection and focus are restored; a failed restore keeps an honest true", async (t) => {
  const doc = fakeDoc({ exec: () => true, throwOnRestore: true });
  withGlobals(t, {}, doc);
  assert.equal(await safeCopyToClipboard("hello"), true);
  assert.deepEqual(["remove", "removeAllRanges", "addRange", "focus"].map((e) => doc.log.includes(e)), [true, true, true, true]);
});
