/** A cleanup step that must never change an already-honest copy result. */
const always = (step: () => void, warning: string) => { try { step(); } catch (error) { console.warn(warning, error); } };

/** Hidden-textarea fallback for non-secure contexts and denied async clipboard. */
async function copyViaExecCommand(text: string): Promise<boolean> {
  if (typeof document === "undefined" || !document.execCommand) return false;

  const selection = document.getSelection?.() ?? null;
  const savedRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null;
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "-9999px";
  field.style.opacity = "0";

  try {
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } finally {
    // The copy already happened: nothing below may change the reported result.
    always(() => document.body.removeChild(field), "Clipboard cleanup failed");
    always(() => {
      if (selection && savedRange) {
        selection.removeAllRanges();
        selection.addRange(savedRange);
      }
    }, "Could not restore selection");
    always(() => previousFocus?.focus(), "Could not restore focus");
  }
}

/**
 * Copy `text` and report the truth: `true` only when it reached the clipboard.
 * Never throws or rejects, so callers can branch on the value directly.
 */
export async function safeCopyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        console.warn("Async clipboard copy failed, trying execCommand", error);
      }
    }
    return await copyViaExecCommand(text);
  } catch (error) {
    console.warn("Clipboard copy failed", error);
    return false;
  }
}
