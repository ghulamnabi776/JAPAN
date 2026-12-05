import { ALL_GRAMMAR_RULES } from "../data/allGrammar";
import {
  tokenizeSentenceWithFurigana,
  type SentenceWordToken,
} from "../data/dokkaiTokenizer";
import type { EnrichedGrammarRule } from "../types/grammar";
import type { PersonalDictWord } from "./dokkaiStorage";

export interface SubtitleCueInput {
  id: number;
  start: number;
  end: number;
  text: string;
  rawCueText?: string;
  translation?: string;
  translationUr?: string;
  translationSd?: string;
}

export interface TimedSubtitleWord {
  index: number;
  token: SentenceWordToken;
  start: number;
  end: number;
}

export interface SubtitleLineTranslation {
  en: string;
  ur?: string;
  sd?: string;
  isEmbedded: boolean;
}

export interface SubtitleVocabOccurrence {
  cueId: number;
  start: number;
  text: string;
}

export interface SubtitleVocabItem {
  key: string;
  word: string;
  surfaceSample: string;
  reading: string;
  romaji: string;
  pos: string;
  meaning: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  isGrammarPart: boolean;
  count: number;
  occurrences: SubtitleVocabOccurrence[];
  token: SentenceWordToken;
}

export interface GrammarCueMatch {
  cueId: number;
  start: number;
  text: string;
  matchedText: string;
}

export interface DetectedSubtitleGrammar {
  rule: EnrichedGrammarRule;
  matches: GrammarCueMatch[];
}

export interface AnalyzedSubtitleSession {
  tokenizedByCueId: Map<number, SentenceWordToken[]>;
  timedWordsByCueId: Map<number, TimedSubtitleWord[]>;
  lineTranslationByCueId: Map<number, SubtitleLineTranslation>;
  vocabulary: SubtitleVocabItem[];
  grammarPatterns: DetectedSubtitleGrammar[];
}

const GRAMMAR_POS_SET = new Set([
  "Particle",
  "Auxiliary",
  "Copula",
  "Suffix",
  "Conjunction",
  "Grammar",
]);

function stripBrackets(text: string): string {
  return String(text || "").replace(/\[[^\]]+\]/g, "");
}

function parseInlineTimestampSec(ts: string): number | null {
  const clean = ts.trim().replace(",", ".");
  const parts = clean.split(":");
  if (parts.length === 3) {
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    const s = Number(parts[2]);
    if (Number.isFinite(h) && Number.isFinite(m) && Number.isFinite(s)) {
      return h * 3600 + m * 60 + s;
    }
  } else if (parts.length === 2) {
    const m = Number(parts[0]);
    const s = Number(parts[1]);
    if (Number.isFinite(m) && Number.isFinite(s)) {
      return m * 60 + s;
    }
  }
  return null;
}

interface TimedTextSpan {
  text: string;
  start: number;
  end: number;
}

function extractInlineTimedSpans(
  rawCueText: string | undefined,
  cueStart: number,
  cueEnd: number
): TimedTextSpan[] | null {
  if (!rawCueText || !/<\d{1,2}:\d{2}/.test(rawCueText)) return null;

  // Match either timestamp tags like <00:00:01.200> / <01:12.400> or formatting tags like <c> / </c>
  const tagRe = /<([^>]+)>/g;
  const spans: TimedTextSpan[] = [];
  let cursor = 0;
  let currentStart = cueStart;
  let foundTimestamp = false;
  let buffer = "";

  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(rawCueText)) !== null) {
    buffer += rawCueText.slice(cursor, match.index);
    cursor = match.index + match[0].length;

    const inner = match[1].trim();
    if (/^(?:\d{1,2}:)?\d{2}:\d{2}[.,]\d{1,3}$/.test(inner)) {
      const ts = parseInlineTimestampSec(inner);
      if (ts !== null) {
        foundTimestamp = true;
        const clampedTs = Math.max(currentStart, Math.min(cueEnd, ts));
        if (buffer) {
          spans.push({
            text: buffer,
            start: currentStart,
            end: Math.max(currentStart + 0.05, clampedTs),
          });
          buffer = "";
        }
        currentStart = clampedTs;
      }
    }
  }

  buffer += rawCueText.slice(cursor);
  if (buffer) {
    spans.push({
      text: buffer,
      start: currentStart,
      end: Math.max(currentStart + 0.05, cueEnd),
    });
  }

  return foundTimestamp && spans.length > 0 ? spans : null;
}

function getTokenSpeakingWeight(tok: SentenceWordToken): number {
  if (tok.isPunctuation) return 0.2;
  const base = (tok.reading || tok.surface || "").replace(/\s+/g, "");
  if (!base) return 0.6;
  let weight = 0;
  for (const ch of base) {
    if ("ゃゅょぁぃぅぇぉャュョァィゥェォ".includes(ch)) {
      weight += 0.35;
    } else if (ch === "ー" || ch === "っ" || ch === "ッ") {
      weight += 0.85;
    } else {
      weight += 1;
    }
  }
  return Math.max(0.6, weight);
}

function computeWordTimingsForCue(
  cue: SubtitleCueInput,
  tokens: SentenceWordToken[]
): TimedSubtitleWord[] {
  if (!tokens.length) return [];
  const cueStart = cue.start;
  const cueEnd = Math.max(cueStart + 0.25, cue.end);

  const inlineSpans = extractInlineTimedSpans(cue.rawCueText, cueStart, cueEnd);
  if (inlineSpans) {
    // Map character positions of inline spans to tokens
    let fullText = "";
    const charSpans: Array<{ startIdx: number; endIdx: number; start: number; end: number }> = [];
    for (const sp of inlineSpans) {
      const cleaned = sp.text.replace(/\s+/g, "");
      if (!cleaned) continue;
      const sIdx = fullText.length;
      fullText += cleaned;
      charSpans.push({
        startIdx: sIdx,
        endIdx: fullText.length,
        start: sp.start,
        end: sp.end,
      });
    }

    if (charSpans.length > 0 && fullText.length > 0) {
      const timed: TimedSubtitleWord[] = [];
      let searchFrom = 0;
      let prevEnd = cueStart;

      for (let i = 0; i < tokens.length; i += 1) {
        const tok = tokens[i];
        const cleanSurface = stripBrackets(tok.surface).replace(/\s+/g, "");
        let matchStart = cleanSurface ? fullText.indexOf(cleanSurface, searchFrom) : -1;
        if (matchStart === -1 && cleanSurface) {
          matchStart = fullText.indexOf(cleanSurface);
        }

        if (matchStart >= 0 && cleanSurface.length > 0) {
          const matchEnd = matchStart + cleanSurface.length;
          searchFrom = matchEnd;
          const overlapping = charSpans.filter(
            (cs) => cs.endIdx > matchStart && cs.startIdx < matchEnd
          );
          if (overlapping.length > 0) {
            const first = overlapping[0];
            const last = overlapping[overlapping.length - 1];
            const firstSpanLen = Math.max(1, first.endIdx - first.startIdx);
            const lastSpanLen = Math.max(1, last.endIdx - last.startIdx);
            const sRatio = Math.max(0, (matchStart - first.startIdx) / firstSpanLen);
            const eRatio = Math.min(1, (matchEnd - last.startIdx) / lastSpanLen);
            const start = Math.max(
              prevEnd,
              first.start + (first.end - first.start) * sRatio
            );
            const end = Math.max(
              start + 0.04,
              last.start + (last.end - last.start) * eRatio
            );
            prevEnd = Math.min(cueEnd, end);
            timed.push({ index: i, token: tok, start, end: prevEnd });
            continue;
          }
        }

        const fallbackEnd = Math.min(cueEnd, prevEnd + 0.08);
        timed.push({ index: i, token: tok, start: prevEnd, end: fallbackEnd });
        prevEnd = fallbackEnd;
      }

      // Stretch last word cleanly to cueEnd if close
      if (timed.length > 0) {
        timed[timed.length - 1].end = Math.max(timed[timed.length - 1].end, cueEnd);
      }
      return timed;
    }
  }

  // Fallback: proportional mora-weighted timing across [cueStart, cueEnd]
  const weights = tokens.map(getTokenSpeakingWeight);
  const totalWeight = weights.reduce((acc, w) => acc + w, 0) || tokens.length;
  const totalDur = cueEnd - cueStart;
  let cursor = cueStart;

  return tokens.map((tok, i) => {
    const slice = (weights[i] / totalWeight) * totalDur;
    const start = cursor;
    const end = i === tokens.length - 1 ? cueEnd : Math.min(cueEnd, cursor + slice);
    cursor = end;
    return {
      index: i,
      token: tok,
      start,
      end: Math.max(start + 0.02, end),
    };
  });
}

const SKIP_GLOSS_PARTICLES = new Set(["は", "が", "を", "よ", "ね", "な", "わ"]);

function cleanGlossSense(raw: string | undefined, maxSemicolons = 1): string {
  if (!raw) return "";
  const parts = raw
    .split(/[;]/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) return "";
  return parts
    .slice(0, maxSemicolons)
    .join("; ")
    .replace(/\s*\([^)]{22,}\)\s*/g, " ")
    .trim();
}

function buildLineTranslation(
  cue: SubtitleCueInput,
  tokens: SentenceWordToken[]
): SubtitleLineTranslation {
  if (cue.translation && cue.translation.trim()) {
    return {
      en: cue.translation.trim(),
      ur: cue.translationUr?.trim() || undefined,
      sd: cue.translationSd?.trim() || undefined,
      isEmbedded: true,
    };
  }

  const enParts: string[] = [];
  const urParts: string[] = [];
  const sdParts: string[] = [];

  for (const tok of tokens) {
    if (tok.isPunctuation) continue;
    const cleanSurf = stripBrackets(tok.surface).trim();
    const pos = tok.partOfSpeech || tok.entry?.scriptType || "";
    const isFillerParticle =
      SKIP_GLOSS_PARTICLES.has(cleanSurf) &&
      (pos === "Particle" || pos === "Grammar" || !tok.entry?.meaning);
    if (isFillerParticle) continue;

    const en = cleanGlossSense(tok.entry?.meaning);
    if (en) {
      enParts.push(en);
    } else if (cleanSurf) {
      enParts.push(cleanSurf);
    }

    const ur = cleanGlossSense(tok.entry?.urduMeaning);
    if (ur) urParts.push(ur);

    const sd = cleanGlossSense(tok.entry?.sindhiMeaning);
    if (sd) sdParts.push(sd);
  }

  return {
    en:
      enParts.length > 0
        ? enParts.join(" · ")
        : "Word-by-word translation unavailable for this line.",
    ur: urParts.length > 0 ? urParts.join(" · ") : undefined,
    sd: sdParts.length > 0 ? sdParts.join(" · ") : undefined,
    isEmbedded: false,
  };
}

interface GrammarPatternMatcher {
  ruleId: string;
  patterns: RegExp[];
}

const GRAMMAR_MATCHERS: GrammarPatternMatcher[] = [
  // Verb & Polite Te-form / Requests / Continuous
  {
    ruleId: "n5-27",
    patterns: [/[てで]ください/, /[てで]下さい/],
  },
  {
    ruleId: "n5-28",
    patterns: [/ないでください/, /ないで下さい/],
  },
  {
    ruleId: "n5-29",
    patterns: [
      /[てで](?:い|お|き)?(?:ます|ました|ません|ません|いる|いた|いない|なかった)/,
      /(?:てる|てた|てない|でる|でた|でない)(?:[。！？、\s]|$)/,
    ],
  },
  {
    ruleId: "n5-30",
    patterns: [
      /[てで]もいい/,
      /[てで]も(?:構|かま)いません/,
      /[てで]は(?:いけません|いけない|だめ)/,
      /(?:ちゃ|じゃ)(?:いけない|だめ)/,
    ],
  },
  {
    ruleId: "n5-32",
    patterns: [
      /なければ(?:ならない|なりません|いけない|いけません)/,
      /ないといけ(?:ない|ません)/,
      /(?:なくちゃ|なきゃ)(?:いけ)?/,
    ],
  },
  {
    ruleId: "n5-33",
    patterns: [/なくても(?:いい|かまいません|大丈夫)/],
  },
  {
    ruleId: "n5-42",
    patterns: [/[てで]から/],
  },
  {
    ruleId: "n5-45",
    patterns: [/ながら/],
  },
  {
    ruleId: "n5-34",
    patterns: [
      /たい(?:です|と|けど|んだ|ので|から|[。！？、\s]|$)/,
      /たく(?:ない|なかった|て)/,
      /たかった/,
    ],
  },
  {
    ruleId: "n5-38",
    patterns: [/[ただ]こと(?:が|は|も)?(?:ある|あります|ない|ありません)/],
  },
  {
    ruleId: "n5-39",
    patterns: [/[ただ]り(?:[、,\s]|.)*[ただ]り/],
  },
  {
    ruleId: "n5-22",
    patterns: [/ましょう(?![か])/],
  },
  {
    ruleId: "n5-65",
    patterns: [/ましょうか/],
  },
  {
    ruleId: "n5-r18",
    patterns: [/ませんか(?:[。！？\s]|$)/],
  },
  {
    ruleId: "n5-55",
    patterns: [/と思(?:います|う|って|った)/, /とおも(?:います|う|って|った)/],
  },
  {
    ruleId: "n5-57",
    patterns: [/でしょうか/, /でしょう(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "n5-r67",
    patterns: [/(?:ほう|方)がいい/],
  },
  {
    ruleId: "n5-44",
    patterns: [/(?:時|とき)(?:[はに、。\s]|$)/],
  },
  {
    ruleId: "n5-41",
    patterns: [/(?:前|まえ)に/],
  },
  {
    ruleId: "n5-43",
    patterns: [/(?:後|あと)で/],
  },
  {
    ruleId: "n5-40",
    patterns: [/(?:く|に)な(?:ります|りました|る|った|って)/],
  },
  {
    ruleId: "n5-54",
    patterns: [/のが(?:好き|すき|上手|じょうず|下手|へた|苦手|にがて)/],
  },
  {
    ruleId: "n5-37",
    patterns: [/でき(?:ます|ました|ません|る|ない|た)/, /出来(?:ます|る|ない)/],
  },
  {
    ruleId: "n5-36",
    patterns: [/に(?:行|い|来|き|帰|かえ)(?:きます|く|きたい|こう|きました)/],
  },
  {
    ruleId: "n5-62",
    patterns: [/もう[^\s。]+(?:ました|た)/, /まだ[^\s。]+(?:ていません|てない)/],
  },
  {
    ruleId: "n5-48",
    patterns: [/より[^\s。]+(?:です|だ|い|な)/],
  },
  {
    ruleId: "n5-72",
    patterns: [/の(?:ほう|方)が/],
  },
  {
    ruleId: "n5-14",
    patterns: [/ではありません/, /じゃありません/, /ではない/, /じゃない/],
  },
  {
    ruleId: "n5-19",
    patterns: [/(?<![てで])(?:あります|います)/],
  },
  {
    ruleId: "n5-20",
    patterns: [/(?<![てで])(?:ありません|いません)/],
  },
  {
    ruleId: "n5-46",
    patterns: [/から(?:[。！？、\s]|$)|だから/],
  },

  // N4 Core & Conversational Patterns
  {
    ruleId: "n4-r05",
    patterns: [/[てで]み(?:ます|る|た|て|よう|たい)/],
  },
  {
    ruleId: "n4-57",
    patterns: [
      /[てで]しま(?:う|います|った|いました|って)/,
      /(?:ちゃう|ちゃった|じゃう|じゃった)/,
    ],
  },
  {
    ruleId: "n4-56",
    patterns: [/[てで]お(?:く|きます|いた|いて)/, /(?:とく|といた|といて)/],
  },
  {
    ruleId: "n4-69",
    patterns: [/[てで]あ(?:る|ります|った)/],
  },
  {
    ruleId: "n4-103",
    patterns: [/[てで]い(?:く|きます|った|きました|こう)/],
  },
  {
    ruleId: "n4-104",
    patterns: [/[てで](?:く|き)(?:る|ます|た|ました|て)/],
  },
  {
    ruleId: "n4-11",
    patterns: [
      /[てで](?:あげる|あげます|あげた|くれる|くれます|くれた|もらう|もらいます|もらった|もらえます)/,
    ],
  },
  {
    ruleId: "n4-12",
    patterns: [/[てで]いただけませんか/, /[てで]もらえませんか/],
  },
  {
    ruleId: "n4-r49",
    patterns: [/(?:させ|せ)てください/],
  },
  {
    ruleId: "n4-03",
    patterns: [/たら(?:[、。\s]|$)|だったら/],
  },
  {
    ruleId: "n4-04",
    patterns: [/(?<!なけ)(?<!なけれ)[えけせせてねへめれげぜでべ]ば(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-05",
    patterns: [/なら(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-06",
    patterns: [/[てで]も(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-45",
    patterns: [/たらどうですか/],
  },
  {
    ruleId: "n4-90",
    patterns: [/(?:たら|ば)いいですか/],
  },
  {
    ruleId: "n4-28",
    patterns: [/かもしれ(?:ない|ません)/],
  },
  {
    ruleId: "n4-26",
    patterns: [/はず(?:です|だ|がない|はない)/],
  },
  {
    ruleId: "n4-29",
    patterns: [/(?:んです|のです|んだ|んだね|んですか|のですか)/],
  },
  {
    ruleId: "n4-30",
    patterns: [/ので(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-31",
    patterns: [/のに(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-20",
    patterns: [/ために|ため(?:です|に)/],
  },
  {
    ruleId: "n4-19",
    patterns: [/ように(?:する|します|している|しています)/],
  },
  {
    ruleId: "n4-18",
    patterns: [/ように(?:なる|なります|なった|なりました)/],
  },
  {
    ruleId: "n4-16",
    patterns: [/ことに(?:する|します|した|しました)/],
  },
  {
    ruleId: "n4-17",
    patterns: [/ことに(?:なる|なります|なった|なりました)/],
  },
  {
    ruleId: "n4-r08",
    patterns: [/つもり(?:です|だ|はない)/],
  },
  {
    ruleId: "n4-86",
    patterns: [/(?:予定|よてい)(?:です|だ)/],
  },
  {
    ruleId: "n4-14",
    patterns: [/[よこ]うとする|[よこ]うとした|[よこ]うとしています/],
  },
  {
    ruleId: "n4-15",
    patterns: [/[よこ]うと思って/],
  },
  {
    ruleId: "n4-22",
    patterns: [/そう(?:です|だ|な)(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "n4-24",
    patterns: [/よう(?:だ|です)|みたい(?:だ|です)/],
  },
  {
    ruleId: "n4-r44",
    patterns: [/みたい(?:な|に)/],
  },
  {
    ruleId: "n4-25",
    patterns: [/らしい(?:です|よ)?(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "n4-34",
    patterns: [/はじめる|はじめます|始めた|始めます/],
  },
  {
    ruleId: "n4-r11",
    patterns: [/つづける|続け(?:ます|る|て|た)/],
  },
  {
    ruleId: "n4-r12",
    patterns: [/おわる|終わ(?:ります|る|った)/],
  },
  {
    ruleId: "n4-35",
    patterns: [/だす|だした|出(?:す|します|した)/],
  },
  {
    ruleId: "n4-41",
    patterns: [/やすい(?:です)?/],
  },
  {
    ruleId: "n4-r02",
    patterns: [/にくい(?:です)?/],
  },
  {
    ruleId: "n4-66",
    patterns: [/すぎ(?:る|ます|た|て)/],
  },
  {
    ruleId: "n4-36",
    patterns: [/ところ(?:です|だ)/],
  },
  {
    ruleId: "n4-37",
    patterns: [/[ただ]ばかり/],
  },
  {
    ruleId: "n4-55",
    patterns: [/ばかり(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-40",
    patterns: [/まま(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-r18",
    patterns: [/(?:間|あいだ)に/],
  },
  {
    ruleId: "n4-38",
    patterns: [/(?:間|あいだ)(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-49",
    patterns: [/かどうか/],
  },
  {
    ruleId: "n4-71",
    patterns: [/という|っていう/],
  },
  {
    ruleId: "n4-r26",
    patterns: [/しか[^\s。]+(?:ない|ません)/],
  },
  {
    ruleId: "n4-r63",
    patterns: [/なかなか[^\s。]+(?:ない|ません)/],
  },
  {
    ruleId: "n4-r72",
    patterns: [/といい(?:ね|な|です|ですね)/],
  },
  {
    ruleId: "n4-46",
    patterns: [/なさい(?:[。！？\s]|$)/],
  },
  {
    ruleId: "n4-95",
    patterns: [/のは[^\s。]+です/],
  },
  {
    ruleId: "n4-61",
    patterns: [/(?:お|ご)[^\s。]{1,6}します/],
  },
  {
    ruleId: "n4-32",
    patterns: [/し[、,]/],
  },
  // Basic N5 catch-all fallback patterns (shown after richer rules)
  {
    ruleId: "n5-25",
    patterns: [/[てで](?:[、,\s]|$)/],
  },
  {
    ruleId: "n5-21",
    patterns: [/ました|ません|ませんでした/],
  },
  {
    ruleId: "n5-01",
    patterns: [/は[^\s。]+です/],
  },
  {
    ruleId: "n5-12",
    patterns: [/ですか(?:[。！？\s]|$)|ますか(?:[。！？\s]|$)/],
  },
];

const RULES_BY_ID = new Map<string, EnrichedGrammarRule>(
  ALL_GRAMMAR_RULES.map((rule) => [rule.id, rule])
);

export function analyzeSubtitleSession(
  cues: SubtitleCueInput[],
  personalDict: PersonalDictWord[] = []
): AnalyzedSubtitleSession {
  const tokenizedByCueId = new Map<number, SentenceWordToken[]>();
  const timedWordsByCueId = new Map<number, TimedSubtitleWord[]>();
  const lineTranslationByCueId = new Map<number, SubtitleLineTranslation>();
  const vocabMap = new Map<string, SubtitleVocabItem>();
  const grammarMatchesByRuleId = new Map<string, GrammarCueMatch[]>();

  for (const cue of cues) {
    const cleanText = stripBrackets(cue.text).trim();
    if (!cleanText) {
      tokenizedByCueId.set(cue.id, []);
      timedWordsByCueId.set(cue.id, []);
      lineTranslationByCueId.set(cue.id, {
        en: cue.translation?.trim() || "",
        ur: cue.translationUr?.trim() || undefined,
        sd: cue.translationSd?.trim() || undefined,
        isEmbedded: Boolean(cue.translation?.trim()),
      });
      continue;
    }

    // 1. Tokenize cue for interactive word clicking, timed word highlighting, & vocabulary extraction
    const tokens = tokenizeSentenceWithFurigana(cue.text, [], personalDict);
    tokenizedByCueId.set(cue.id, tokens);
    timedWordsByCueId.set(cue.id, computeWordTimingsForCue(cue, tokens));
    lineTranslationByCueId.set(cue.id, buildLineTranslation(cue, tokens));

    for (const tok of tokens) {
      if (tok.isPunctuation) continue;
      const baseWord = (
        tok.entry?.word ||
        tok.matchedBaseWord ||
        tok.surface
      ).trim();
      if (!baseWord) continue;

      const pos =
        tok.partOfSpeech ||
        (tok.entry ? tok.entry.scriptType : "Word");
      const isGrammarPart =
        GRAMMAR_POS_SET.has(pos) ||
        (/^[ぁ-ん]{1,2}$/.test(baseWord) &&
          ["は", "が", "を", "に", "へ", "で", "と", "も", "の", "や", "か", "ね", "よ"].includes(baseWord));

      const existing = vocabMap.get(baseWord);
      if (existing) {
        existing.count += 1;
        if (
          existing.occurrences.length < 5 &&
          !existing.occurrences.some((occ) => occ.cueId === cue.id)
        ) {
          existing.occurrences.push({
            cueId: cue.id,
            start: cue.start,
            text: cleanText,
          });
        }
      } else {
        vocabMap.set(baseWord, {
          key: baseWord,
          word: baseWord,
          surfaceSample: tok.surface,
          reading: tok.entry?.reading || tok.reading || tok.surface,
          romaji: tok.entry?.romaji || tok.romaji || "",
          pos,
          meaning: tok.entry?.meaning || "",
          meaningUrRo: tok.entry?.meaningUrRo,
          urduMeaning: tok.entry?.urduMeaning,
          sindhiMeaning: tok.entry?.sindhiMeaning,
          isGrammarPart,
          count: 1,
          occurrences: [
            {
              cueId: cue.id,
              start: cue.start,
              text: cleanText,
            },
          ],
          token: tok,
        });
      }
    }

    // 2. Match grammar patterns in this subtitle cue
    for (const matcher of GRAMMAR_MATCHERS) {
      const rule = RULES_BY_ID.get(matcher.ruleId);
      if (!rule) continue;

      let matchedSnippet: string | null = null;
      for (const re of matcher.patterns) {
        const m = cleanText.match(re);
        if (m && m[0]) {
          matchedSnippet = m[0].trim();
          break;
        }
      }

      if (matchedSnippet) {
        const list = grammarMatchesByRuleId.get(rule.id) || [];
        if (!list.some((item) => item.cueId === cue.id)) {
          list.push({
            cueId: cue.id,
            start: cue.start,
            text: cleanText,
            matchedText: matchedSnippet,
          });
          grammarMatchesByRuleId.set(rule.id, list);
        }
      }
    }
  }

  // Prioritize meaningful content vocabulary first, then by frequency/appearance
  const vocabulary = Array.from(vocabMap.values()).sort((a, b) => {
    if (a.isGrammarPart !== b.isGrammarPart) {
      return a.isGrammarPart ? 1 : -1;
    }
    if (b.count !== a.count) return b.count - a.count;
    return 0;
  });

  // Order grammar patterns: N5/N4 richer rules with most occurrences first
  const grammarPatterns: DetectedSubtitleGrammar[] = [];
  for (const [ruleId, matches] of grammarMatchesByRuleId.entries()) {
    const rule = RULES_BY_ID.get(ruleId);
    if (!rule) continue;
    grammarPatterns.push({ rule, matches });
  }
  grammarPatterns.sort((a, b) => b.matches.length - a.matches.length);

  return {
    tokenizedByCueId,
    timedWordsByCueId,
    lineTranslationByCueId,
    vocabulary,
    grammarPatterns,
  };
}
