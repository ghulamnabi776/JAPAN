export const DOKKAI_COMPLETED_KEY = "nihongo_dokkai_completed_v1";
export const DOKKAI_SAVED_KEY = "nihongo_dokkai_saved_v1";
export const DOKKAI_PERSONAL_DICT_KEY = "nihongo_dokkai_personal_dict_v1";
export const CHOUKAI_PERSONAL_DICT_KEY = "nihongo_choukai_personal_dict_v1";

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
  exampleJp?: string;
  exampleRomaji?: string;
  exampleEn?: string;
  sentenceAudioName?: string;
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
    if (typeof window !== "undefined") {
      void import("./webProgressBackup")
        .then((mod) => mod.scheduleProgressIdbSync())
        .catch(() => {
          // Ignore snapshot sync failure
        });
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadPersonalDict(
  storageKey: string = DOKKAI_PERSONAL_DICT_KEY
): PersonalDictWord[] {
  try {
    const raw = localStorage.getItem(storageKey);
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

export function savePersonalDict(
  words: PersonalDictWord[],
  storageKey: string = DOKKAI_PERSONAL_DICT_KEY
): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(words));
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("nihongo-personal-dict-updated", {
          detail: { storageKey },
        })
      );
      void import("./ankiStorage")
        .then((mod) => mod.syncPersonalDictionariesToPersistedAnki())
        .catch(() => {
          // Ignore background sync errors
        });
      void import("./webProgressBackup")
        .then((mod) => mod.scheduleProgressIdbSync())
        .catch(() => {
          // Ignore snapshot sync failure
        });
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}


