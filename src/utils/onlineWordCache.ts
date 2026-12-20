import type { DokkaiKanjiInfo } from "../data/dokkaiKanjiBank";

export const ONLINE_WORD_CACHE_KEY = "nihongo_online_word_cache_v1";
export const ONLINE_KANJI_CACHE_KEY = "nihongo_online_kanji_cache_v1";

export interface CachedOnlineWord {
  word: string;
  baseWord?: string;
  reading: string;
  romaji: string;
  meaning: string;
  pos?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  provider?: "Jisho" | "Jotoba" | "Wiktionary" | "Translate";
  cachedAt: number;
}

let wordCacheMemory: Map<string, CachedOnlineWord> | null = null;
let kanjiCacheMemory: Map<string, DokkaiKanjiInfo> | null = null;

function ensureWordCacheLoaded(): Map<string, CachedOnlineWord> {
  if (wordCacheMemory) return wordCacheMemory;
  const map = new Map<string, CachedOnlineWord>();
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(ONLINE_WORD_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          for (const [key, val] of Object.entries(parsed)) {
            if (
              val &&
              typeof val === "object" &&
              typeof (val as CachedOnlineWord).word === "string" &&
              typeof (val as CachedOnlineWord).meaning === "string"
            ) {
              map.set(key, val as CachedOnlineWord);
            }
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  wordCacheMemory = map;
  return map;
}

function ensureKanjiCacheLoaded(): Map<string, DokkaiKanjiInfo> {
  if (kanjiCacheMemory) return kanjiCacheMemory;
  const map = new Map<string, DokkaiKanjiInfo>();
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(ONLINE_KANJI_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          for (const [key, val] of Object.entries(parsed)) {
            if (
              val &&
              typeof val === "object" &&
              typeof (val as DokkaiKanjiInfo).kanji === "string"
            ) {
              map.set(key, val as DokkaiKanjiInfo);
            }
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  kanjiCacheMemory = map;
  return map;
}

function persistWordCache(map: Map<string, CachedOnlineWord>): void {
  try {
    if (typeof localStorage === "undefined") return;
    // Cap at 1500 entries (evict oldest) to stay safely inside quota
    if (map.size > 1500) {
      const sorted = Array.from(map.entries()).sort(
        (a, b) => (b[1].cachedAt || 0) - (a[1].cachedAt || 0)
      );
      const trimmed = new Map(sorted.slice(0, 1200));
      wordCacheMemory = trimmed;
      localStorage.setItem(
        ONLINE_WORD_CACHE_KEY,
        JSON.stringify(Object.fromEntries(trimmed))
      );
      return;
    }
    localStorage.setItem(
      ONLINE_WORD_CACHE_KEY,
      JSON.stringify(Object.fromEntries(map))
    );
  } catch {
    // ignore quota errors
  }
}

function persistKanjiCache(map: Map<string, DokkaiKanjiInfo>): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(
      ONLINE_KANJI_CACHE_KEY,
      JSON.stringify(Object.fromEntries(map))
    );
  } catch {
    // ignore quota errors
  }
}

export function readCachedOnlineWord(word: string): CachedOnlineWord | null {
  const clean = String(word || "").trim();
  if (!clean) return null;
  return ensureWordCacheLoaded().get(clean) || null;
}

export function getAllCachedOnlineWords(): CachedOnlineWord[] {
  return Array.from(ensureWordCacheLoaded().values());
}

export function writeCachedOnlineWords(entries: Array<{ key: string; value: CachedOnlineWord }>): void {
  const map = ensureWordCacheLoaded();
  let changed = false;
  for (const item of entries) {
    const k = item.key.trim();
    if (!k) continue;
    map.set(k, item.value);
    changed = true;
  }
  if (changed) persistWordCache(map);
}

export function readCachedOnlineKanji(char: string): DokkaiKanjiInfo | null {
  const clean = String(char || "").trim();
  if (!clean) return null;
  return ensureKanjiCacheLoaded().get(clean) || null;
}

export function writeCachedOnlineKanjiList(list: DokkaiKanjiInfo[]): void {
  if (!list.length) return;
  const map = ensureKanjiCacheLoaded();
  let changed = false;
  for (const item of list) {
    if (!item.kanji) continue;
    const prev = map.get(item.kanji);
    if (!prev || prev.englishMeaning === "—") {
      map.set(item.kanji, item);
      changed = true;
    }
  }
  if (changed) persistKanjiCache(map);
}
