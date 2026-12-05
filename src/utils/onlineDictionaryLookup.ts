import {
  detectScriptType,
  extractKanjiDetails,
  kanaToRomaji,
  type PassageDictEntry,
} from "../data/dokkaiDictionary";
import type { DokkaiKanjiInfo } from "../data/dokkaiKanjiBank";
import {
  readCachedOnlineWord,
  writeCachedOnlineKanjiList,
  writeCachedOnlineWords,
  type CachedOnlineWord,
} from "./onlineWordCache";

export interface OnlineLookupResult {
  entry: PassageDictEntry;
  pos?: string;
  baseWord?: string;
  fromCache: boolean;
}

interface JotobaWordResponse {
  kanji?: Array<{
    literal: string;
    meanings?: string[];
    jlpt?: number | null;
    onyomi?: string[];
    kunyomi?: string[];
  }>;
  words?: Array<{
    reading?: {
      kana?: string;
      kanji?: string;
      furigana?: string | null;
    };
    common?: boolean;
    senses?: Array<{
      glosses?: string[];
      pos?: unknown[];
      language?: string;
    }>;
  }>;
}

const inFlightLookups = new Map<string, Promise<OnlineLookupResult | null>>();
const failedLookupCooldown = new Map<string, number>();

function mapJotobaJlpt(lvl?: number | null): DokkaiKanjiInfo["jlpt"] {
  if (lvl === 5) return "N5";
  if (lvl === 4) return "N4";
  if (lvl === 3) return "N3";
  return "N2+";
}

function mapJotobaPos(posList?: unknown[]): string | undefined {
  if (!Array.isArray(posList) || !posList.length) return undefined;
  const first = posList[0];
  if (typeof first === "string") return first;
  if (first && typeof first === "object") {
    const obj = first as Record<string, unknown>;
    if ("Verb" in obj) return "Verb";
    if ("Adjective" in obj) {
      const adjType = String(obj.Adjective || "");
      if (/Keiyoushi/i.test(adjType)) return "I-Adj";
      if (/Na|Keiyoudoushi/i.test(adjType)) return "Na-Adj";
      return "Adjective";
    }
    if ("Noun" in obj) return "Noun";
    if ("Adverb" in obj) return "Adverb";
    if ("Particle" in obj) return "Particle";
    if ("Conjunction" in obj) return "Conjunction";
    if ("Pronoun" in obj) return "Pronoun";
    if ("Expression" in obj || "Expressions" in obj) return "Expression";
    const key = Object.keys(obj)[0];
    return key || undefined;
  }
  return undefined;
}

function buildEntryFromCached(cached: CachedOnlineWord): PassageDictEntry {
  return {
    word: cached.word,
    reading: cached.reading || cached.word,
    romaji: cached.romaji || kanaToRomaji(cached.reading || cached.word),
    meaning: cached.meaning,
    urduMeaning: cached.urduMeaning,
    sindhiMeaning: cached.sindhiMeaning,
    scriptType: detectScriptType(cached.word),
    kanjiDetails: extractKanjiDetails(cached.word),
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  init: RequestInit,
  timeoutMs = 7500
): Promise<T | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function translateEnglishGloss(
  text: string,
  targetLang: "ur" | "sd"
): Promise<string | undefined> {
  const clean = String(text || "")
    .split(";")[0]
    .trim()
    .slice(0, 90);
  if (!clean) return undefined;

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    clean
  )}&langpair=${encodeURIComponent(`en|${targetLang}`)}`;

  const data = await fetchJsonWithTimeout<{
    responseStatus?: number;
    responseData?: { translatedText?: string };
  }>(url, { method: "GET" }, 5000);

  if (!data || data.responseStatus !== 200) return undefined;
  const translated = String(data.responseData?.translatedText || "").trim();
  if (
    !translated ||
    /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated) ||
    translated.toLowerCase() === clean.toLowerCase()
  ) {
    return undefined;
  }
  return translated;
}

export async function lookupWordOnline(
  queryWord: string,
  opts: {
    includeUrdu?: boolean;
    includeSindhi?: boolean;
    forceRetry?: boolean;
  } = {}
): Promise<OnlineLookupResult | null> {
  const clean = String(queryWord || "").trim();
  if (!clean) return null;

  const cached = readCachedOnlineWord(clean);
  if (cached && cached.meaning) {
    const needsUr = Boolean(opts.includeUrdu && !cached.urduMeaning);
    const needsSd = Boolean(opts.includeSindhi && !cached.sindhiMeaning);
    if (!needsUr && !needsSd) {
      return {
        entry: buildEntryFromCached(cached),
        pos: cached.pos,
        baseWord: cached.baseWord,
        fromCache: true,
      };
    }
    // Enrich existing cached entry with Urdu/Sindhi if missing
    const [ur, sd] = await Promise.all([
      needsUr ? translateEnglishGloss(cached.meaning, "ur") : Promise.resolve(cached.urduMeaning),
      needsSd ? translateEnglishGloss(cached.meaning, "sd") : Promise.resolve(cached.sindhiMeaning),
    ]);
    if (ur || sd) {
      const updated: CachedOnlineWord = {
        ...cached,
        urduMeaning: ur || cached.urduMeaning,
        sindhiMeaning: sd || cached.sindhiMeaning,
        cachedAt: Date.now(),
      };
      writeCachedOnlineWords([{ key: clean, value: updated }]);
      return {
        entry: buildEntryFromCached(updated),
        pos: updated.pos,
        baseWord: updated.baseWord,
        fromCache: false,
      };
    }
    return {
      entry: buildEntryFromCached(cached),
      pos: cached.pos,
      baseWord: cached.baseWord,
      fromCache: true,
    };
  }

  if (!opts.forceRetry) {
    const lastFailedAt = failedLookupCooldown.get(clean) || 0;
    if (Date.now() - lastFailedAt < 15_000) return null;
  }

  const inflight = inFlightLookups.get(clean);
  if (inflight) return inflight;

  const task = (async (): Promise<OnlineLookupResult | null> => {
    const data = await fetchJsonWithTimeout<JotobaWordResponse>(
      "https://jotoba.de/api/search/words",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: clean, language: "English" }),
      },
      7500
    );

    const words = data?.words;
    if (!words || !words.length) {
      failedLookupCooldown.set(clean, Date.now());
      return null;
    }

    const best =
      words.find(
        (w) => w.reading?.kanji === clean || w.reading?.kana === clean
      ) || words[0];

    const bestBaseWord = (
      best.reading?.kanji ||
      best.reading?.kana ||
      clean
    ).trim();
    const reading = (best.reading?.kana || bestBaseWord).trim();
    const romaji = kanaToRomaji(reading);

    const glosses: string[] = [];
    for (const sense of best.senses || []) {
      for (const g of sense.glosses || []) {
        if (g && !glosses.includes(g)) glosses.push(g);
        if (glosses.length >= 3) break;
      }
      if (glosses.length >= 3) break;
    }
    const meaning = glosses.join("; ").trim();
    if (!meaning) {
      failedLookupCooldown.set(clean, Date.now());
      return null;
    }

    const pos = mapJotobaPos(best.senses?.[0]?.pos);

    // Filter Kanji metadata to only Kanji appearing in queried word or matched base word
    const targetKanjiSet = new Set(
      Array.from(`${clean}${bestBaseWord}`).filter((ch) =>
        /[\u4e00-\u9faf\u3400-\u4dbf]/.test(ch)
      )
    );
    if (Array.isArray(data?.kanji) && targetKanjiSet.size > 0) {
      const kanjiToCache: DokkaiKanjiInfo[] = data.kanji
        .filter((k) => targetKanjiSet.has(k.literal))
        .map((k) => ({
          kanji: k.literal,
          jlpt: mapJotobaJlpt(k.jlpt),
          onyomi: (k.onyomi || []).join(", ") || "—",
          kunyomi: (k.kunyomi || []).join(", ") || "—",
          englishMeaning: (k.meanings || []).slice(0, 3).join(", ") || "—",
          urduMeaning: "",
          sindhiMeaning: "",
          wordCount: 0,
        }));
      writeCachedOnlineKanjiList(kanjiToCache);
    }

    const [urduMeaning, sindhiMeaning] = await Promise.all([
      opts.includeUrdu !== false
        ? translateEnglishGloss(meaning, "ur")
        : Promise.resolve(undefined),
      opts.includeSindhi
        ? translateEnglishGloss(meaning, "sd")
        : Promise.resolve(undefined),
    ]);

    const cachedSurface: CachedOnlineWord = {
      word: clean,
      baseWord: bestBaseWord !== clean ? bestBaseWord : undefined,
      reading,
      romaji,
      meaning,
      pos,
      urduMeaning,
      sindhiMeaning,
      cachedAt: Date.now(),
    };

    const recordsToSave: Array<{ key: string; value: CachedOnlineWord }> = [
      { key: clean, value: cachedSurface },
    ];
    if (bestBaseWord && bestBaseWord !== clean) {
      recordsToSave.push({
        key: bestBaseWord,
        value: { ...cachedSurface, word: bestBaseWord, baseWord: undefined },
      });
    }
    writeCachedOnlineWords(recordsToSave);

    return {
      entry: buildEntryFromCached(cachedSurface),
      pos,
      baseWord: bestBaseWord !== clean ? bestBaseWord : undefined,
      fromCache: false,
    };
  })().finally(() => {
    inFlightLookups.delete(clean);
  });

  inFlightLookups.set(clean, task);
  return task;
}

export async function batchLookupMissingWords(
  words: string[],
  opts: {
    includeUrdu?: boolean;
    includeSindhi?: boolean;
    onProgress?: (done: number, total: number, foundCount: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<{ foundCount: number; total: number }> {
  const unique = Array.from(
    new Set(words.map((w) => w.trim()).filter(Boolean))
  );
  const total = unique.length;
  if (!total) return { foundCount: 0, total: 0 };

  let done = 0;
  let foundCount = 0;
  const concurrency = 3;
  let cursor = 0;

  const worker = async () => {
    while (cursor < unique.length) {
      if (opts.signal?.aborted) break;
      const word = unique[cursor];
      cursor += 1;
      const res = await lookupWordOnline(word, {
        includeUrdu: opts.includeUrdu,
        includeSindhi: opts.includeSindhi,
      });
      done += 1;
      if (res?.entry.meaning) foundCount += 1;
      opts.onProgress?.(done, total, foundCount);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(concurrency, unique.length) }, () => worker())
  );

  return { foundCount, total };
}

export interface ParsedBulkWordRow {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  note?: string;
}

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const SINDHI_UNIQUE_RE = /[ٽٺٿٻڀڄڃڇڊڌڍڏڙڦڪڳڱڻ۽۾]/;

/**
 * Parses pasted or uploaded vocabulary lists:
 * - JSON array of `{ word, reading?, meaning, urduMeaning?, sindhiMeaning?, note? }`
 * - Pipe / Tab / Semicolon / Comma separated rows (`Word | Reading | Meaning | Urdu | Sindhi`)
 * - `Word - Meaning` or `Word : Meaning`
 * - Plain Japanese-only words (one per line, `meaning: ""` so user can auto-fill online!)
 */
export function parseBulkWordListText(raw: string): ParsedBulkWordRow[] {
  const trimmed = String(raw || "").replace(/\uFEFF/g, "").trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        const rows: ParsedBulkWordRow[] = [];
        const seen = new Set<string>();
        for (const item of parsed) {
          if (!item || typeof item !== "object") continue;
          const obj = item as Record<string, unknown>;
          const word = String(obj.word || obj.jp || obj.term || "").trim();
          if (!word || seen.has(word)) continue;
          seen.add(word);
          const reading = String(obj.reading || obj.kana || word).trim();
          const meaning = String(obj.meaning || obj.en || obj.english || "").trim();
          rows.push({
            word,
            reading,
            romaji: String(obj.romaji || "").trim() || kanaToRomaji(reading),
            meaning,
            urduMeaning: String(obj.urduMeaning || obj.urdu || obj.ur || "").trim() || undefined,
            sindhiMeaning: String(obj.sindhiMeaning || obj.sindhi || obj.sd || "").trim() || undefined,
            note: String(obj.note || "").trim() || undefined,
          });
        }
        return rows;
      }
    } catch {
      // fall through to line parser
    }
  }

  const lines = trimmed
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: ParsedBulkWordRow[] = [];
  const seen = new Set<string>();

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    // Skip obvious CSV header row
    if (idx === 0 && /^(?:word|japanese|kanji|単語)\s*[\t,|;]/i.test(line)) {
      continue;
    }

    let parts: string[];
    if (/\t|\||｜|;/.test(line)) {
      parts = line.split(/\s*(?:\t+|\||｜|;)\s*/).map((p) => p.trim());
    } else if (line.includes(",")) {
      parts = line.split(/\s*,\s*/).map((p) => p.trim());
    } else if (/\s+(?:-|–|—|=>|->|:|：)\s+/.test(line)) {
      parts = line
        .split(/\s*(?:-|–|—|=>|->|:|：)\s*/)
        .map((p) => p.trim());
    } else {
      parts = [line];
    }

    const cleanParts = parts.filter(Boolean);
    if (!cleanParts.length) continue;

    const word = cleanParts[0];
    if (!word || seen.has(word)) continue;
    seen.add(word);

    let reading = word;
    let meaning = "";
    let urduMeaning: string | undefined;
    let sindhiMeaning: string | undefined;

    for (let pIdx = 1; pIdx < cleanParts.length; pIdx += 1) {
      const val = cleanParts[pIdx];
      if (!val) continue;
      if (ARABIC_SCRIPT_RE.test(val)) {
        if (SINDHI_UNIQUE_RE.test(val)) {
          sindhiMeaning = sindhiMeaning || val;
        } else if (!urduMeaning) {
          urduMeaning = val;
        } else if (!sindhiMeaning) {
          sindhiMeaning = val;
        }
      } else if (
        pIdx === 1 &&
        cleanParts.length >= 3 &&
        /^[\u3040-\u309f\u30a0-\u30ffー\s]+$/.test(val)
      ) {
        reading = val;
      } else if (!meaning) {
        meaning = val;
      } else {
        meaning = `${meaning}; ${val}`;
      }
    }

    rows.push({
      word,
      reading,
      romaji: kanaToRomaji(reading),
      meaning,
      urduMeaning,
      sindhiMeaning,
    });
  }

  return rows;
}
