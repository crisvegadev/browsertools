export function readLocalString(key: string, fallback = ""): string {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ?? fallback;
  } catch (error) {
    console.warn("Could not read localStorage", error);
    return fallback;
  }
}

export function writeLocalString(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn("Could not write localStorage", error);
  }
}
