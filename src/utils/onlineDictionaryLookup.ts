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
  provider?: "Jisho" | "Jotoba" | "Wiktionary" | "Translate";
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

interface WiktionaryDefinitionItem {
  partOfSpeech?: string;
  language?: string;
  definitions?: Array<{
    definition?: string;
  }>;
}

type WiktionaryRestResponse = Record<string, WiktionaryDefinitionItem[]>;

const inFlightLookups = new Map<string, Promise<OnlineLookupResult | null>>();
const failedLookupCooldown = new Map<string, number>();

const JP_CHAR_RE = /[\u3040-\u309f\u30a0-\u30ff\u3400-\u4dbf\u4e00-\u9faf\u3005]/;
const KANJI_CHAR_RE = /[\u4e00-\u9faf\u3400-\u4dbf]/;
const VALID_QUERY_CHAR_RE = /[a-zA-Z0-9\u3040-\u309f\u30a0-\u30ff\u3400-\u4dbf\u4e00-\u9faf\u3005]/;

export function sanitizeLookupQuery(raw: string): string {
  return String(raw || "")
    .replace(/\[[^\]]+\]/g, "")
    .replace(
      /^[\s\u3000-\u3004\u3006-\u303F「」『』（）()【】［］\[\]、。！？・：；,.!?;:"'~〜※+\-＝=/\\￥$%#@&*]+|[\s\u3000-\u3004\u3006-\u303F「」『』（）()【】［］\[\]、。！？・：；,.!?;:"'~〜※+\-＝=/\\￥$%#@&*]+$/g,
      ""
    )
    .trim();
}

function buildJapaneseDeinflectCandidates(word: string): string[] {
  if (!JP_CHAR_RE.test(word)) return [];
  const candidates: string[] = [];
  const add = (w: string) => {
    const clean = w.trim();
    if (clean && clean !== word && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  const politeStrips: Array<[RegExp, string[]]> = [
    [/(?:て|で)(?:いません|いました|います|いた|いる|ください|下さい|みる|みます|みた|しまう|しまいます|しまった|おく|おきます|おいた|くる|きます|きた)$/, ["る", ""]],
    [/ませんでした$/, ["る", ""]],
    [/ました$/, ["る", ""]],
    [/ません$/, ["る", ""]],
    [/ます$/, ["る", ""]],
    [/ましたか$/, ["る", ""]],
    [/ませんか$/, ["る", ""]],
    [/ましょうか?$/, ["る", ""]],
    [/なかった$/, ["る", "ない", "い"]],
    [/なくて$/, ["る", "ない", "い"]],
    [/ない$/, ["る", ""]],
    [/かった$/, ["い"]],
    [/くて$/, ["い"]],
    [/くなる$/, ["い"]],
    [/く$/, ["い"]],
    [/たら$/, ["る", ""]],
    [/だら$/, ["る", "む", "ぶ", "ぬ"]],
    [/て$/, ["る", ""]],
    [/た$/, ["る", ""]],
    [/られる$/, ["る"]],
    [/れる$/, ["る"]],
  ];

  for (const [regex, replacements] of politeStrips) {
    if (regex.test(word)) {
      const stem = word.replace(regex, "");
      if (stem.length >= 1) {
        for (const rep of replacements) {
          const next = `${stem}${rep}`;
          if (next.length >= 2 || KANJI_CHAR_RE.test(next)) {
            add(next);
          }
        }
      }
    }
  }

  // Strip polite お / ご prefix if long enough
  if (/^[おご]/.test(word) && word.length >= 3) {
    add(word.slice(1));
  }

  return candidates.slice(0, 4);
}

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

function stripHtmlTags(html: string): string {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  timeoutMs = 5000
): Promise<T | null> {
  if (typeof fetch === "undefined") return null;
  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer =
    controller && typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : null;
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer !== null && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
  }
}

async function googleTranslateText(
  text: string,
  sourceLang: "ja" | "en" | "auto",
  targetLang: "en" | "ur" | "sd",
  timeoutMs = 3500
): Promise<{
  translated?: string;
  romaji?: string;
  dictGlosses?: string[];
}> {
  const clean = String(text || "").trim().slice(0, 140);
  if (!clean) return {};
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sourceLang
  )}&tl=${encodeURIComponent(targetLang)}&dt=t&dt=rm&dt=bd&q=${encodeURIComponent(
    clean
  )}`;

  const data = await fetchJsonWithTimeout<unknown[]>(
    url,
    { method: "GET" },
    timeoutMs
  );
  if (!Array.isArray(data)) return {};

  let translated = "";
  let romaji = "";
  const sentences = data[0];
  if (Array.isArray(sentences)) {
    const parts: string[] = [];
    for (const seg of sentences) {
      if (!Array.isArray(seg)) continue;
      if (typeof seg[0] === "string" && seg[0].trim()) {
        parts.push(seg[0].trim());
      }
      if (!romaji && typeof seg[3] === "string" && seg[3].trim()) {
        romaji = seg[3].trim();
      } else if (!romaji && typeof seg[2] === "string" && seg[2].trim()) {
        romaji = seg[2].trim();
      }
    }
    translated = parts.join(" ").trim();
  }

  const dictGlosses: string[] = [];
  const bd = data[1];
  if (Array.isArray(bd)) {
    for (const group of bd) {
      if (!Array.isArray(group)) continue;
      const terms = group[1];
      if (Array.isArray(terms)) {
        for (const t of terms) {
          if (typeof t === "string" && t.trim() && !dictGlosses.includes(t.trim())) {
            dictGlosses.push(t.trim());
            if (dictGlosses.length >= 3) break;
          }
        }
      }
      if (dictGlosses.length >= 3) break;
    }
  }

  return {
    translated: translated || undefined,
    romaji: romaji || undefined,
    dictGlosses: dictGlosses.length ? dictGlosses : undefined,
  };
}

async function translateToUrduOrSindhi(
  englishGloss: string,
  japaneseSource: string | undefined,
  targetLang: "ur" | "sd"
): Promise<string | undefined> {
  const cleanEn = String(englishGloss || "")
    .split(";")[0]
    .trim()
    .slice(0, 90);
  const cleanJp =
    japaneseSource && JP_CHAR_RE.test(japaneseSource)
      ? japaneseSource.trim().slice(0, 60)
      : "";

  // 1. Try Google Translate first (fast, globally reachable, handles Sindhi + Urdu well)
  const gtSource = cleanJp || cleanEn;
  const gtLang: "ja" | "en" = cleanJp ? "ja" : "en";
  if (gtSource) {
    const gt = await googleTranslateText(gtSource, gtLang, targetLang, 3500);
    if (
      gt.translated &&
      gt.translated.toLowerCase() !== gtSource.toLowerCase()
    ) {
      return gt.translated;
    }
  }

  // 2. Fallback to MyMemory using clean English gloss
  if (!cleanEn) return undefined;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    cleanEn
  )}&langpair=${encodeURIComponent(`en|${targetLang}`)}`;

  const data = await fetchJsonWithTimeout<{
    responseStatus?: number;
    responseData?: { translatedText?: string };
  }>(url, { method: "GET" }, 3500);

  if (!data || data.responseStatus !== 200) return undefined;
  const translated = String(data.responseData?.translatedText || "").trim();
  if (
    !translated ||
    /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated) ||
    translated.toLowerCase() === cleanEn.toLowerCase()
  ) {
    return undefined;
  }
  return translated;
}

function normalizeJpForMatch(text: string): string {
  return String(text || "")
    .normalize("NFKC")
    .trim()
    .replace(/[\u30a1-\u30f6]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0x60)
    )
    .toLowerCase();
}

async function lookupViaJotoba(
  query: string
): Promise<{
  entryWord: string;
  baseWord?: string;
  reading: string;
  romaji: string;
  meaning: string;
  pos?: string;
  kanjiList?: DokkaiKanjiInfo[];
} | null> {
  const data = await fetchJsonWithTimeout<JotobaWordResponse>(
    "https://jotoba.de/api/search/words",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, language: "English" }),
    },
    5000
  );

  const words = data?.words;
  if (!words || !words.length) return null;

  const isAsciiQuery = !JP_CHAR_RE.test(query);
  const normQuery = normalizeJpForMatch(query);
  const exactJpMatch = words.find((w) => {
    const k = normalizeJpForMatch(w.reading?.kanji || "");
    const r = normalizeJpForMatch(w.reading?.kana || "");
    return (k && k === normQuery) || (r && r === normQuery);
  });

  if (!isAsciiQuery && !exactJpMatch) {
    return null;
  }

  const best =
    exactJpMatch ||
    words.find((w) => w.common) ||
    words[0];

  const bestBaseWord = (
    best.reading?.kanji ||
    best.reading?.kana ||
    query
  ).trim();
  const reading = (best.reading?.kana || bestBaseWord).trim();
  const romaji = kanaToRomaji(reading);

  const glosses: string[] = [];
  const englishSenses = (best.senses || []).filter(
    (s) => !s.language || /^english$/i.test(s.language)
  );
  const candidateSenses =
    englishSenses.length > 0 ? englishSenses : best.senses || [];

  for (const sense of candidateSenses) {
    for (const g of sense.glosses || []) {
      if (g && !glosses.includes(g)) glosses.push(g);
      if (glosses.length >= 3) break;
    }
    if (glosses.length >= 3) break;
  }

  const meaning = glosses.join("; ").trim();
  if (!meaning) return null;

  const pos = mapJotobaPos(candidateSenses[0]?.pos);
  const entryWord = isAsciiQuery && JP_CHAR_RE.test(bestBaseWord)
    ? bestBaseWord
    : query;

  const targetKanjiSet = new Set(
    Array.from(`${entryWord}${bestBaseWord}`).filter((ch) =>
      KANJI_CHAR_RE.test(ch)
    )
  );

  let kanjiList: DokkaiKanjiInfo[] | undefined;
  if (Array.isArray(data?.kanji) && targetKanjiSet.size > 0) {
    kanjiList = data.kanji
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
  }

  return {
    entryWord,
    baseWord: bestBaseWord !== entryWord ? bestBaseWord : undefined,
    reading,
    romaji,
    meaning,
    pos,
    kanjiList,
  };
}

async function lookupViaWiktionary(
  query: string,
  fallbackReading?: string
): Promise<{
  entryWord: string;
  baseWord?: string;
  reading: string;
  romaji: string;
  meaning: string;
  pos?: string;
} | null> {
  if (!JP_CHAR_RE.test(query)) return null;
  const data = await fetchJsonWithTimeout<WiktionaryRestResponse>(
    `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(
      query
    )}`,
    { method: "GET" },
    4500
  );
  const jaSections = data?.ja;
  if (!Array.isArray(jaSections) || !jaSections.length) return null;

  const glosses: string[] = [];
  let pos: string | undefined;
  for (const sec of jaSections) {
    if (!pos && sec.partOfSpeech) {
      pos = sec.partOfSpeech;
    }
    for (const def of sec.definitions || []) {
      const cleaned = stripHtmlTags(def.definition || "");
      if (cleaned && !glosses.includes(cleaned)) {
        glosses.push(cleaned);
        if (glosses.length >= 2) break;
      }
    }
    if (glosses.length >= 2) break;
  }

  const meaning = glosses.join("; ").trim();
  if (!meaning) return null;

  const reading = (fallbackReading || query).trim();
  return {
    entryWord: query,
    reading,
    romaji: kanaToRomaji(reading),
    meaning,
    pos,
  };
}

async function lookupViaGoogleTranslate(
  query: string,
  fallbackReading?: string
): Promise<{
  entryWord: string;
  baseWord?: string;
  reading: string;
  romaji: string;
  meaning: string;
  pos?: string;
} | null> {
  const isJp = JP_CHAR_RE.test(query);
  if (isJp) {
    const gt = await googleTranslateText(query, "ja", "en", 4500);
    const glossParts: string[] = [];
    if (
      gt.translated &&
      gt.translated.toLowerCase() !== query.toLowerCase() &&
      !JP_CHAR_RE.test(gt.translated)
    ) {
      glossParts.push(gt.translated);
    }
    for (const alt of gt.dictGlosses || []) {
      if (
        !glossParts.some((g) => g.toLowerCase() === alt.toLowerCase()) &&
        !JP_CHAR_RE.test(alt)
      ) {
        glossParts.push(alt);
      }
      if (glossParts.length >= 3) break;
    }
    const meaning = glossParts.join("; ").trim();
    if (!meaning) return null;

    const reading = (fallbackReading || query).trim();
    const romaji =
      fallbackReading && fallbackReading !== query
        ? kanaToRomaji(fallbackReading)
        : gt.romaji
        ? gt.romaji.toLowerCase()
        : kanaToRomaji(reading);

    return {
      entryWord: query,
      reading,
      romaji,
      meaning,
    };
  }

  // English -> Japanese lookup via Google Translate if dictionary providers missed
  const gtJa = await fetchJsonWithTimeout<unknown[]>(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ja&dt=t&dt=rm&dt=bd&q=${encodeURIComponent(
      query
    )}`,
    { method: "GET" },
    4500
  );
  if (!Array.isArray(gtJa)) return null;
  const sentences = gtJa[0];
  let jpWord = "";
  let romaji = "";
  if (Array.isArray(sentences)) {
    for (const seg of sentences) {
      if (!Array.isArray(seg)) continue;
      if (!jpWord && typeof seg[0] === "string" && JP_CHAR_RE.test(seg[0])) {
        jpWord = seg[0].trim();
      }
      if (!romaji && typeof seg[3] === "string" && seg[3].trim()) {
        romaji = seg[3].trim().toLowerCase();
      }
    }
  }
  if (!jpWord) return null;

  return {
    entryWord: jpWord,
    baseWord: jpWord,
    reading: jpWord,
    romaji: romaji || kanaToRomaji(jpWord),
    meaning: query,
  };
}

interface ServerProxyLookupResponse {
  result?: {
    word?: string;
    baseWord?: string;
    reading?: string;
    romaji?: string;
    meaning?: string;
    pos?: string;
    urduMeaning?: string;
    sindhiMeaning?: string;
    kanjiList?: DokkaiKanjiInfo[];
    provider?: OnlineLookupResult["provider"];
  };
}

async function lookupViaServerProxy(
  query: string,
  opts: {
    includeUrdu?: boolean;
    includeSindhi?: boolean;
    fallbackReading?: string;
  }
): Promise<{
  entryWord: string;
  baseWord?: string;
  reading: string;
  romaji: string;
  meaning: string;
  pos?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  kanjiList?: DokkaiKanjiInfo[];
  provider: OnlineLookupResult["provider"];
} | null> {
  if (typeof window === "undefined" || typeof fetch === "undefined") return null;
  if (window.location?.protocol === "file:") return null;
  const res = await fetchJsonWithTimeout<ServerProxyLookupResponse>(
    "/api/dict/lookup",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        includeUrdu: opts.includeUrdu !== false,
        includeSindhi: Boolean(opts.includeSindhi),
        fallbackReading: opts.fallbackReading,
      }),
    },
    8500
  );
  const d = res?.result;
  if (!d || !d.word || !d.meaning) return null;
  const reading = (d.reading || opts.fallbackReading || d.word).trim();
  return {
    entryWord: d.word.trim(),
    baseWord: d.baseWord && d.baseWord !== d.word ? d.baseWord.trim() : undefined,
    reading,
    romaji: d.romaji ? d.romaji.toLowerCase() : kanaToRomaji(reading),
    meaning: d.meaning.trim(),
    pos: d.pos,
    urduMeaning: d.urduMeaning,
    sindhiMeaning: d.sindhiMeaning,
    kanjiList: d.kanjiList,
    provider: d.provider || "Jisho",
  };
}

export async function lookupWordOnline(
  queryWord: string,
  opts: {
    includeUrdu?: boolean;
    includeSindhi?: boolean;
    forceRetry?: boolean;
    fallbackReading?: string;
  } = {}
): Promise<OnlineLookupResult | null> {
  const clean = sanitizeLookupQuery(queryWord);
  if (!clean || !VALID_QUERY_CHAR_RE.test(clean)) return null;

  const isAsciiQuery = !JP_CHAR_RE.test(clean);
  const cacheLookupKey = isAsciiQuery ? clean.toLowerCase() : clean;
  const cached =
    readCachedOnlineWord(clean) ||
    (cacheLookupKey !== clean ? readCachedOnlineWord(cacheLookupKey) : null);

  if (cached && cached.meaning) {
    const needsUr = Boolean(opts.includeUrdu && !cached.urduMeaning);
    const needsSd = Boolean(opts.includeSindhi && !cached.sindhiMeaning);
    if (!needsUr && !needsSd) {
      return {
        entry: buildEntryFromCached(cached),
        pos: cached.pos,
        baseWord: cached.baseWord,
        fromCache: true,
        provider: cached.provider,
      };
    }

    const jpSource = JP_CHAR_RE.test(cached.word) ? cached.word : cached.baseWord;
    const [ur, sd] = await Promise.all([
      needsUr
        ? translateToUrduOrSindhi(cached.meaning, jpSource, "ur")
        : Promise.resolve(cached.urduMeaning),
      needsSd
        ? translateToUrduOrSindhi(cached.meaning, jpSource, "sd")
        : Promise.resolve(cached.sindhiMeaning),
    ]);
    if (ur || sd) {
      const updated: CachedOnlineWord = {
        ...cached,
        urduMeaning: ur || cached.urduMeaning,
        sindhiMeaning: sd || cached.sindhiMeaning,
        cachedAt: Date.now(),
      };
      writeCachedOnlineWords([{ key: cacheLookupKey, value: updated }]);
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

  if (opts.forceRetry) {
    failedLookupCooldown.delete(cacheLookupKey);
  } else {
    const lastFailedAt = failedLookupCooldown.get(cacheLookupKey) || 0;
    if (Date.now() - lastFailedAt < 1200) return null;
  }

  const inflight = inFlightLookups.get(cacheLookupKey);
  if (inflight) return inflight;

  const task = (async (): Promise<OnlineLookupResult | null> => {
    const deinflected = buildJapaneseDeinflectCandidates(clean);
    const fallbackReading = opts.fallbackReading
      ? sanitizeLookupQuery(opts.fallbackReading)
      : undefined;

    let provider: OnlineLookupResult["provider"] = "Jisho";
    let hit: {
      entryWord: string;
      baseWord?: string;
      reading: string;
      romaji: string;
      meaning: string;
      pos?: string;
      urduMeaning?: string;
      sindhiMeaning?: string;
      kanjiList?: DokkaiKanjiInfo[];
      provider?: OnlineLookupResult["provider"];
    } | null = null;

    // 0. Server-side Dictionary Proxy (zero CORS errors, Jisho + Jotoba + Wiktionary + Translate)
    const proxyHit = await lookupViaServerProxy(clean, {
      includeUrdu: opts.includeUrdu,
      includeSindhi: opts.includeSindhi,
      fallbackReading,
    });
    if (proxyHit) {
      hit = proxyHit;
      provider = proxyHit.provider || "Jisho";
    }

    // 1. Direct browser fallback: Jotoba (for standalone offline HTML mode)
    if (!hit) {
      provider = "Jotoba";
      hit = await lookupViaJotoba(clean);
      if (!hit) {
        for (const cand of deinflected) {
          hit = await lookupViaJotoba(cand);
          if (hit) {
            if (!isAsciiQuery) {
              hit.baseWord = hit.baseWord || hit.entryWord;
              hit.entryWord = clean;
            }
            break;
          }
        }
      }
    }

    // 2. Fallback Dictionary: Wiktionary Japanese entries
    if (!hit) {
      for (const cand of [clean, ...deinflected]) {
        const wHit = await lookupViaWiktionary(
          cand,
          cand === clean ? fallbackReading : undefined
        );
        if (wHit) {
          provider = "Wiktionary";
          hit = {
            ...wHit,
            entryWord: clean,
            baseWord: cand !== clean ? cand : undefined,
          };
          break;
        }
      }
    }

    // 3. Universal Fallback: Google Translate
    if (!hit) {
      const gtHit = await lookupViaGoogleTranslate(clean, fallbackReading);
      if (gtHit) {
        provider = "Translate";
        hit = gtHit;
      }
    }

    if (!hit || !hit.meaning) {
      failedLookupCooldown.set(cacheLookupKey, Date.now());
      return null;
    }

    if (hit.kanjiList?.length) {
      writeCachedOnlineKanjiList(hit.kanjiList);
    }

    const jpForTrans = JP_CHAR_RE.test(hit.entryWord)
      ? hit.entryWord
      : hit.baseWord && JP_CHAR_RE.test(hit.baseWord)
      ? hit.baseWord
      : undefined;

    const needsUrFetch = opts.includeUrdu !== false && !hit.urduMeaning;
    const needsSdFetch = Boolean(opts.includeSindhi && !hit.sindhiMeaning);
    const [fetchedUr, fetchedSd] =
      needsUrFetch || needsSdFetch
        ? await Promise.all([
            needsUrFetch
              ? translateToUrduOrSindhi(hit.meaning, jpForTrans, "ur")
              : Promise.resolve(hit.urduMeaning),
            needsSdFetch
              ? translateToUrduOrSindhi(hit.meaning, jpForTrans, "sd")
              : Promise.resolve(hit.sindhiMeaning),
          ])
        : [hit.urduMeaning, hit.sindhiMeaning];
    const urduMeaning = hit.urduMeaning || fetchedUr;
    const sindhiMeaning = hit.sindhiMeaning || fetchedSd;

    const normalizedReading =
      hit.reading && (hit.reading !== hit.entryWord || !fallbackReading)
        ? hit.reading
        : fallbackReading || hit.reading || hit.entryWord;

    const cachedSurface: CachedOnlineWord = {
      word: hit.entryWord,
      baseWord: hit.baseWord && hit.baseWord !== hit.entryWord ? hit.baseWord : undefined,
      reading: normalizedReading,
      romaji: hit.romaji || kanaToRomaji(normalizedReading),
      meaning: hit.meaning,
      pos: hit.pos,
      urduMeaning,
      sindhiMeaning,
      provider,
      cachedAt: Date.now(),
    };

    const recordsToSave: Array<{ key: string; value: CachedOnlineWord }> = [
      { key: cacheLookupKey, value: cachedSurface },
    ];
    if (hit.entryWord !== cacheLookupKey) {
      recordsToSave.push({ key: hit.entryWord, value: cachedSurface });
    }
    if (hit.baseWord && hit.baseWord !== hit.entryWord) {
      recordsToSave.push({
        key: hit.baseWord,
        value: {
          ...cachedSurface,
          word: hit.baseWord,
          baseWord: undefined,
        },
      });
    }
    writeCachedOnlineWords(recordsToSave);

    return {
      entry: buildEntryFromCached(cachedSurface),
      pos: hit.pos,
      baseWord: cachedSurface.baseWord,
      fromCache: false,
      provider,
    };
  })().finally(() => {
    inFlightLookups.delete(cacheLookupKey);
  });

  inFlightLookups.set(cacheLookupKey, task);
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
    new Set(words.map((w) => sanitizeLookupQuery(w)).filter(Boolean))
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
