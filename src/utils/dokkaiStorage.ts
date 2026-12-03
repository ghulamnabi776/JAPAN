export const DOKKAI_COMPLETED_KEY = "nihongo_dokkai_completed_v1";
export const DOKKAI_SAVED_KEY = "nihongo_dokkai_saved_v1";

export function loadDokkaiIdList(storageKey: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveDokkaiIdList(storageKey: string, ids: string[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
