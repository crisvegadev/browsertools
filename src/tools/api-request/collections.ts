export type SavedRequest = {
  id: string;
  name: string;
  method: string;
  url: string;
  headers: { id: string; key: string; value: string }[];
  body: string;
  createdAt: number;
  updatedAt: number;
};

const STORAGE_KEY = "tool-saved:api-request-builder";
const MAX_ITEMS = 50;

export function readSavedRequests(): SavedRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedRequest =>
        Boolean(item) &&
        typeof (item as SavedRequest).id === "string" &&
        typeof (item as SavedRequest).name === "string" &&
        typeof (item as SavedRequest).url === "string" &&
        Array.isArray((item as SavedRequest).headers),
    );
  } catch (error) {
    console.warn("Could not read saved requests", error);
    return [];
  }
}

export function writeSavedRequests(items: SavedRequest[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch (error) {
    console.warn("Could not write saved requests", error);
  }
}
