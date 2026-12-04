export const DOKKAI_COMPLETED_KEY = "nihongo_dokkai_completed_v1";
export const DOKKAI_SAVED_KEY = "nihongo_dokkai_saved_v1";
export const DOKKAI_PERSONAL_DICT_KEY = "nihongo_dokkai_personal_dict_v1";

export interface PersonalDictWord {
  id: string;
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  note?: string;
  sourceStoryId?: string;
  sourceStoryTitle?: string;
  remembered: boolean;
  addedAt: number;
}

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

export function loadPersonalDict(): PersonalDictWord[] {
  try {
    const raw = localStorage.getItem(DOKKAI_PERSONAL_DICT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PersonalDictWord =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.word === "string" &&
        typeof item.meaning === "string"
    );
  } catch {
    return [];
  }
}

export function savePersonalDict(words: PersonalDictWord[]): void {
  try {
    localStorage.setItem(DOKKAI_PERSONAL_DICT_KEY, JSON.stringify(words));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

