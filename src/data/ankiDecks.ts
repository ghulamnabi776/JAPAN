import type { AnkiCard, AnkiDeckMeta } from "../types/anki";
import { ENRICHED_N4_RULES, ENRICHED_N5_RULES } from "./allGrammar";
import { CORE_2000_VOCAB } from "./core2000Vocab";
import { kanaToRomaji } from "./dokkaiDictionary";
import { DOKKAI_EXTRA_KANJI_BANK } from "./dokkaiExtraKanjiBank";
import { DOKKAI_EXTRA_WORD_MEANINGS } from "./dokkaiExtraMeanings";
import { DOKKAI_CORE_WORD_INFO, DOKKAI_KANJI_BANK } from "./dokkaiKanjiBank";
import { DOKKAI_PASSAGE_LEXICON } from "./dokkaiPassageLexicon";
import { DOKKAI_SINDHI_MEANINGS } from "./dokkaiSindhiMeanings";
import { formatCleanPattern, stripFuriganaBrackets } from "../utils/speech";

export const BUILTIN_ANKI_DECKS: AnkiDeckMeta[] = [
  {
    id: "core-2000",
    name: "Core 2000",
    description:
      "2,007 high-frequency Japanese words ranked by everyday corpus frequency with readings and Urdu/Sindhi notes.",
    newPerDay: 20,
    reviewsPerDay: 200,
  },
  {
    id: "jlpt-kanji",
    name: "JLPT Kanji Deck",
    description:
      "Graded N5–N2+ Kanji deck with On'yomi, Kun'yomi, English, Urdu, and Sindhi meanings.",
    newPerDay: 20,
    reviewsPerDay: 150,
  },
  {
    id: "jlpt-n4",
    name: "JLPT N4",
    description:
      "Essential JLPT N4 / JFT A2 kanji compounds, daily notices, and practical expressions.",
    newPerDay: 20,
    reviewsPerDay: 150,
  },
  {
    id: "jlpt-n4-grammar",
    name: "JLPT N4 Grammar",
    description:
      "Complete JLPT N4 grammar patterns with formation rules, multilingual explanations, and examples.",
    newPerDay: 15,
    reviewsPerDay: 120,
  },
  {
    id: "jlpt-n5-grammar",
    name: "JLPT N5 Grammar",
    description:
      "Foundational JLPT N5 grammar structures with step-by-step formation and example sentences.",
    newPerDay: 15,
    reviewsPerDay: 120,
  },
  {
    id: "n4-vocab",
    name: "N4 Vocab",
    description:
      "Practical N5–N3 & N4 reading passage vocabulary across verbs, adjectives, daily life, and workplace terms.",
    newPerDay: 20,
    reviewsPerDay: 200,
  },
];

let cachedBuiltInByDeck: Record<string, AnkiCard[]> | null = null;
let cachedAllBuiltIn: AnkiCard[] | null = null;

function buildCore2000Cards(): AnkiCard[] {
  return CORE_2000_VOCAB.map(([num, word, reading, meaning]) => {
    const coreExtra = DOKKAI_CORE_WORD_INFO[word];
    const extraUr = DOKKAI_EXTRA_WORD_MEANINGS[word];
    const extraSd = DOKKAI_SINDHI_MEANINGS[word];
    const cleanReading = reading || word;

    return {
      id: `core2000-${num}`,
      deckId: "core-2000",
      front: word,
      reading: cleanReading,
      romaji: kanaToRomaji(cleanReading),
      meaning: coreExtra?.meaning || meaning,
      urduMeaning: coreExtra?.urduMeaning || extraUr?.ur,
      sindhiMeaning: coreExtra?.sindhiMeaning || extraUr?.sd || extraSd,
      pos: `Core #${num}`,
      jlpt: num <= 650 ? "N5" : num <= 1400 ? "N4" : "N3",
    };
  });
}

function buildKanjiCards(): AnkiCard[] {
  const levelOrder: Record<string, number> = { N5: 0, N4: 1, N3: 2, "N2+": 3 };
  const merged = {
    ...DOKKAI_KANJI_BANK,
    ...DOKKAI_EXTRA_KANJI_BANK,
  };
  return Object.values(merged)
    .sort((a, b) => (levelOrder[a.jlpt] ?? 9) - (levelOrder[b.jlpt] ?? 9))
    .map((k, idx) => ({
      id: `kanji-${k.kanji}-${idx}`,
      deckId: "jlpt-kanji",
      front: k.kanji,
      reading: [
        k.kunyomi && k.kunyomi !== "—" ? `Kun: ${k.kunyomi}` : "",
        k.onyomi && k.onyomi !== "—" ? `On: ${k.onyomi}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
      onyomi: k.onyomi,
      kunyomi: k.kunyomi,
      meaning: k.englishMeaning,
      urduMeaning: k.urduMeaning,
      sindhiMeaning: k.sindhiMeaning,
      pos: `Kanji · ${k.jlpt}`,
      jlpt: k.jlpt,
    }));
}

function buildJlptN4Cards(): AnkiCard[] {
  const seen = new Set<string>();
  const cards: AnkiCard[] = [];

  // 1) N4-tier entries from passage lexicon (nouns, compounds, workplace/notice/travel terms)
  for (let i = 0; i < DOKKAI_PASSAGE_LEXICON.length; i += 1) {
    const item = DOKKAI_PASSAGE_LEXICON[i];
    if (seen.has(item.w)) continue;
    // Focus on compounds, workplace, lifestyle, and intermediate nouns/adverbs for JLPT N4
    const isNounOrExpr =
      !item.pos ||
      item.pos === "Noun" ||
      item.pos === "Expression" ||
      item.pos === "Adverb" ||
      item.pos === "Na-adj";
    if (!isNounOrExpr && cards.length > 180) continue;

    seen.add(item.w);
    const coreInfo = DOKKAI_CORE_WORD_INFO[item.w];
    const extraUr = DOKKAI_EXTRA_WORD_MEANINGS[item.w];
    cards.push({
      id: `jlptn4-${i}`,
      deckId: "jlpt-n4",
      front: item.w,
      reading: item.r,
      romaji: kanaToRomaji(item.r),
      meaning: item.en,
      urduMeaning: item.ur || coreInfo?.urduMeaning || extraUr?.ur,
      sindhiMeaning:
        item.sd || coreInfo?.sindhiMeaning || DOKKAI_SINDHI_MEANINGS[item.w],
      pos: item.pos || "N4 Vocab",
      jlpt: "N4",
    });
    if (cards.length >= 420) break;
  }

  // 2) Add Core 2000 mid-frequency N4 band (#651–#950) if not already in deck
  for (let i = 0; i < CORE_2000_VOCAB.length && cards.length < 560; i += 1) {
    const [num, word, reading, meaning] = CORE_2000_VOCAB[i];
    if (num < 651 || num > 1100 || seen.has(word)) continue;
    seen.add(word);
    const coreExtra = DOKKAI_CORE_WORD_INFO[word];
    cards.push({
      id: `jlptn4-core-${num}`,
      deckId: "jlpt-n4",
      front: word,
      reading,
      romaji: kanaToRomaji(reading),
      meaning: coreExtra?.meaning || meaning,
      urduMeaning: coreExtra?.urduMeaning || DOKKAI_EXTRA_WORD_MEANINGS[word]?.ur,
      sindhiMeaning: coreExtra?.sindhiMeaning || DOKKAI_SINDHI_MEANINGS[word],
      pos: `N4 · #${num}`,
      jlpt: "N4",
    });
  }

  return cards;
}

function buildGrammarCards(level: "N4" | "N5", deckId: string): AnkiCard[] {
  const rules = level === "N4" ? ENRICHED_N4_RULES : ENRICHED_N5_RULES;
  return rules.map((rule) => {
    const ex = rule.examples[0];
    return {
      id: `grammar-${rule.id}`,
      deckId,
      front: formatCleanPattern(rule.pattern),
      reading: rule.kana,
      romaji: rule.romaji,
      meaning: rule.meaning,
      urduMeaning: rule.meaningUr || rule.explanationUr,
      sindhiMeaning: rule.meaningSd || rule.explanationSd,
      formation: rule.formation || rule.verbForm,
      exampleJp: ex ? stripFuriganaBrackets(ex.jp) : undefined,
      exampleRomaji: ex?.romaji,
      exampleEn: ex?.en,
      pos: `${level} · ${rule.category}`,
      jlpt: level,
    };
  });
}

function buildN4VocabCards(): AnkiCard[] {
  const seen = new Set<string>();
  const cards: AnkiCard[] = [];

  for (let i = 0; i < DOKKAI_PASSAGE_LEXICON.length; i += 1) {
    const item = DOKKAI_PASSAGE_LEXICON[i];
    if (seen.has(item.w)) continue;
    seen.add(item.w);
    const coreInfo = DOKKAI_CORE_WORD_INFO[item.w];
    const extraUr = DOKKAI_EXTRA_WORD_MEANINGS[item.w];
    cards.push({
      id: `n4vocab-${i}`,
      deckId: "n4-vocab",
      front: item.w,
      reading: item.r,
      romaji: kanaToRomaji(item.r),
      meaning: item.en,
      urduMeaning: item.ur || coreInfo?.urduMeaning || extraUr?.ur,
      sindhiMeaning:
        item.sd || coreInfo?.sindhiMeaning || DOKKAI_SINDHI_MEANINGS[item.w],
      pos: item.pos || "Vocabulary",
      jlpt: "N4",
    });
  }
  return cards;
}

function ensureBuiltInCache(): Record<string, AnkiCard[]> {
  if (cachedBuiltInByDeck) return cachedBuiltInByDeck;
  cachedBuiltInByDeck = {
    "core-2000": buildCore2000Cards(),
    "jlpt-kanji": buildKanjiCards(),
    "jlpt-n4": buildJlptN4Cards(),
    "jlpt-n4-grammar": buildGrammarCards("N4", "jlpt-n4-grammar"),
    "jlpt-n5-grammar": buildGrammarCards("N5", "jlpt-n5-grammar"),
    "n4-vocab": buildN4VocabCards(),
  };
  cachedAllBuiltIn = Object.values(cachedBuiltInByDeck).flat();
  return cachedBuiltInByDeck;
}

export function getBuiltInCardsByDeck(deckId: string): AnkiCard[] {
  const map = ensureBuiltInCache();
  return map[deckId] || [];
}

export function getAllBuiltInAnkiCards(): AnkiCard[] {
  ensureBuiltInCache();
  return cachedAllBuiltIn || [];
}
