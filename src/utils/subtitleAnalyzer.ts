import { ALL_GRAMMAR_RULES } from "../data/allGrammar";
import {
  tokenizeSentenceWithFurigana,
  type SentenceWordToken,
} from "../data/dokkaiTokenizer";
import type { EnrichedGrammarRule } from "../types/grammar";
import type { PersonalDictWord } from "./dokkaiStorage";
import { translateFullJapaneseSubtitle } from "./japaneseSentenceTranslator";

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

export interface CueGrammarPattern {
  ruleId: string;
  pattern: string;
  level: "N5" | "N4" | "N3";
  matchedText: string;
  purpose: string;
  purposeUr?: string;
  purposeSd?: string;
}

export interface AnalyzedSubtitleSession {
  tokenizedByCueId: Map<number, SentenceWordToken[]>;
  timedWordsByCueId: Map<number, TimedSubtitleWord[]>;
  lineTranslationByCueId: Map<number, SubtitleLineTranslation>;
  vocabulary: SubtitleVocabItem[];
  grammarPatterns: DetectedSubtitleGrammar[];
  grammarByCueId: Map<number, CueGrammarPattern[]>;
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

function buildLineTranslation(
  cue: SubtitleCueInput,
  tokens: SentenceWordToken[]
): SubtitleLineTranslation {
  return translateFullJapaneseSubtitle(cue.text, tokens, {
    en: cue.translation,
    ur: cue.translationUr,
    sd: cue.translationSd,
  });
}

type GrammarMatcherTier = "rich" | "core" | "particle";

interface GrammarPatternMatcher {
  ruleId: string;
  patterns: RegExp[];
  excludeMatch?: (matchText: string, before: string) => boolean;
  tier?: GrammarMatcherTier;
  customPattern?: string;
  customLevel?: "N5" | "N4" | "N3";
  customPurpose?: string;
  customPurposeUr?: string;
  customPurposeSd?: string;
}

export function summarizeBriefPurpose(raw?: string): string {
  const clean = String(raw || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "";
  if (clean.length <= 155) return clean;
  const sentences = clean
    .replace(/([.!?؟۔])\s+/g, "$1\n")
    .split("\n");
  const first = sentences[0] || clean;
  if (first.length <= 165) return first;
  return `${first.slice(0, 152).trimEnd()}…`;
}

function formatCompactGrammarPattern(rule: EnrichedGrammarRule): string {
  if (rule.id === "n5-14") return "～ではありません / ～でした";
  if (rule.id === "n5-21") return "～ます / ～ました / ～ません";
  if (rule.id === "n5-25") return "～て form";
  if (rule.id === "n5-r53") return "～ない form";
  if (rule.id === "n5-r64") return "～た form";
  const cleaned = rule.pattern.split(/\s*\((?=[-~A-Za-z])/)[0].trim();
  if (
    cleaned === "Potential Form" ||
    cleaned === "Passive Form" ||
    cleaned === "Causative Form"
  ) {
    const kanaPart = stripBrackets(rule.kana).trim();
    return kanaPart ? `${cleaned} (${kanaPart})` : cleaned;
  }
  return cleaned || stripBrackets(rule.kana).trim() || rule.pattern;
}

const GRAMMAR_MATCHERS: GrammarPatternMatcher[] = [
  // Rich N5 & N4 Multi-word / Compound Patterns
  {
    ruleId: "n5-27",
    tier: "rich",
    patterns: [/[てで]ください/, /[てで]下さい/],
    excludeMatch: (_, before) => /ない$/.test(before),
  },
  {
    ruleId: "n5-28",
    tier: "rich",
    patterns: [/ないでください/, /ないで下さい/],
  },
  {
    ruleId: "n5-29",
    tier: "rich",
    patterns: [
      /[てで](?:い|お|き)?(?:ます|ました|ません|いる|いた|いない|なかった)/,
      /(?:てる|てた|てない|でる|でた|でない)(?:[。！？、\s]|$)/,
    ],
  },
  {
    ruleId: "n5-30",
    tier: "rich",
    patterns: [
      /[てで]もいい/,
      /[てで]も(?:構|かま)いません/,
      /[てで]は(?:いけません|いけない|だめ)/,
      /(?:ちゃ|じゃ)(?:いけない|だめ)/,
    ],
  },
  {
    ruleId: "n5-32",
    tier: "rich",
    patterns: [
      /なければ(?:ならない|なりません|いけない|いけません)/,
      /ないといけ(?:ない|ません)/,
      /(?:なくちゃ|なきゃ)/,
    ],
  },
  {
    ruleId: "n5-33",
    tier: "rich",
    patterns: [/なくても(?:いい|かまいません|大丈夫)/],
  },
  {
    ruleId: "n5-42",
    tier: "rich",
    patterns: [/[てで]から/],
  },
  {
    ruleId: "n5-45",
    tier: "rich",
    patterns: [/ながら/],
  },
  {
    ruleId: "n5-34",
    tier: "rich",
    patterns: [
      /たい(?:です|と|けど|んだ|ので|から|[。！？、\s]|$)/,
      /たく(?:ない|なかった|て)/,
      /たかった/,
    ],
  },
  {
    ruleId: "n5-38",
    tier: "rich",
    patterns: [/[ただ]こと(?:が|は|も)?(?:ある|あります|ない|ありません)/],
  },
  {
    ruleId: "n5-39",
    tier: "rich",
    patterns: [/[ただ]り(?:[、,\s]|.)*[ただ]り/],
  },
  {
    ruleId: "n5-65",
    tier: "rich",
    patterns: [/ましょうか/],
  },
  {
    ruleId: "n5-22",
    tier: "rich",
    patterns: [/ましょう(?![か])/],
  },
  {
    ruleId: "n5-r18",
    tier: "rich",
    patterns: [/ませんか(?:[。！？\s]|$)/],
  },
  {
    ruleId: "n5-55",
    tier: "rich",
    patterns: [/と思(?:います|う|って|った)/, /とおも(?:います|う|って|った)/],
  },
  {
    ruleId: "n5-57",
    tier: "rich",
    patterns: [/でしょうか/, /でしょう(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "n5-r67",
    tier: "rich",
    patterns: [/(?:ほう|方)がいい/],
  },
  {
    ruleId: "n5-44",
    tier: "rich",
    patterns: [/(?:時|とき)(?:[はに、。\s]|$)/],
  },
  {
    ruleId: "n5-41",
    tier: "rich",
    patterns: [/(?:前|まえ)に/],
  },
  {
    ruleId: "n5-43",
    tier: "rich",
    patterns: [/(?:後|あと)で/],
  },
  {
    ruleId: "n5-40",
    tier: "rich",
    patterns: [/(?:く|に)な(?:ります|りました|る|った|って)/],
    excludeMatch: (m, before) =>
      m.startsWith("に") && /(?:よう|こと)$/.test(before),
  },
  {
    ruleId: "n5-54",
    tier: "rich",
    patterns: [/のが(?:好き|すき|上手|じょうず|下手|へた|苦手|にがて)/],
  },
  {
    ruleId: "n5-37",
    tier: "rich",
    patterns: [/でき(?:ます|ました|ません|る|ない|た)/, /出来(?:ます|る|ない)/],
  },
  {
    ruleId: "n5-36",
    tier: "rich",
    patterns: [/(?:[いきぎしじちにちびにみり]|買[い]|遊[び])に(?:行|い|来|き|帰|かえ)(?:きます|く|きたい|こう|きました)/],
  },
  {
    ruleId: "n5-62",
    tier: "rich",
    patterns: [/もう[^\s。]+(?:ました|た)/, /まだ[^\s。]+(?:ていません|てない)/],
  },
  {
    ruleId: "n5-48",
    tier: "rich",
    patterns: [/より[^\s。]+(?:です|だ|い|な)/],
  },
  {
    ruleId: "n5-72",
    tier: "rich",
    patterns: [/の(?:ほう|方)が/],
  },
  {
    ruleId: "n5-49",
    tier: "rich",
    patterns: [/(?:いちばん|一番)/],
  },
  {
    ruleId: "n5-64",
    tier: "rich",
    patterns: [/[いきぎしじちにちびにみり](?:方|かた)(?:[がをはにで、。\s]|$)/],
  },
  {
    ruleId: "n5-79",
    tier: "rich",
    patterns: [/ないで(?!ください|下さい)/],
  },
  {
    ruleId: "n5-14",
    tier: "rich",
    patterns: [/ではありません/, /じゃありません/, /ではない/, /じゃない/],
  },
  {
    ruleId: "n5-19",
    tier: "rich",
    patterns: [/(?:あります|います)/],
    excludeMatch: (_, before) => /[てで]$/.test(before),
  },
  {
    ruleId: "n5-20",
    tier: "rich",
    patterns: [/(?:ありません|いません)/],
    excludeMatch: (_, before) => /[てで]$/.test(before),
  },
  {
    ruleId: "n5-46",
    tier: "rich",
    patterns: [/から(?:[。！？、\s]|$)/, /だから/],
    excludeMatch: (m, before) =>
      m.startsWith("から") && /[てで]$/.test(before),
  },

  // N4 Core & Conversational Patterns
  {
    ruleId: "n4-r05",
    tier: "rich",
    patterns: [/[てで]み(?:ます|る|た|て|よう|たい)/],
  },
  {
    ruleId: "n4-57",
    tier: "rich",
    patterns: [
      /[てで]しま(?:う|います|った|いました|って)/,
      /(?:ちゃう|ちゃった|じゃう|じゃった)/,
    ],
  },
  {
    ruleId: "n4-56",
    tier: "rich",
    patterns: [/[てで]お(?:く|きます|いた|いて)/, /(?:とく|といた|といて)/],
  },
  {
    ruleId: "n4-69",
    tier: "rich",
    patterns: [/[てで]あ(?:る|ります|った)/],
  },
  {
    ruleId: "n4-103",
    tier: "rich",
    patterns: [/[てで]い(?:く|きます|った|きました|こう)/],
  },
  {
    ruleId: "n4-104",
    tier: "rich",
    patterns: [/[てで](?:く|き)(?:る|ます|た|ました|て)/],
  },
  {
    ruleId: "n4-11",
    tier: "rich",
    patterns: [
      /[てで](?:あげる|あげます|あげた|くれる|くれます|くれた|もらう|もらいます|もらった|もらえます)/,
    ],
  },
  {
    ruleId: "n4-12",
    tier: "rich",
    patterns: [/[てで]いただけませんか/, /[てで]もらえませんか/],
  },
  {
    ruleId: "n4-r49",
    tier: "rich",
    patterns: [/(?:させ|せ)てください/],
  },
  {
    ruleId: "n4-45",
    tier: "rich",
    patterns: [/たらどうですか/],
  },
  {
    ruleId: "n4-90",
    tier: "rich",
    patterns: [/(?:たら|ば)いいですか/],
  },
  {
    ruleId: "n4-03",
    tier: "rich",
    patterns: [/たら(?!どう|いい)(?:[、。\s]|$)|だったら/],
  },
  {
    ruleId: "n4-04",
    tier: "rich",
    patterns: [/[えけせせてねへめれげぜでべ]ば(?:[、。\s]|$)/],
    excludeMatch: (_, before) => /(?:なけ|なけれ)$/.test(before),
  },
  {
    ruleId: "n4-05",
    tier: "rich",
    patterns: [/なら(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-06",
    tier: "rich",
    patterns: [/[てで]も(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-28",
    tier: "rich",
    patterns: [/かもしれ(?:ない|ません)/],
  },
  {
    ruleId: "n4-26",
    tier: "rich",
    patterns: [/はず(?:です|だ|がない|はない)/],
  },
  {
    ruleId: "n4-29",
    tier: "rich",
    patterns: [/(?:んです|のです|んだ|んだね|んですか|のですか)/],
  },
  {
    ruleId: "n4-30",
    tier: "rich",
    patterns: [/ので(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-31",
    tier: "rich",
    patterns: [/のに(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-20",
    tier: "rich",
    patterns: [/ために|ため(?:です|に)/],
  },
  {
    ruleId: "n4-19",
    tier: "rich",
    patterns: [/ように(?:する|します|している|しています)/],
  },
  {
    ruleId: "n4-18",
    tier: "rich",
    patterns: [/ように(?:なる|なります|なった|なりました)/],
  },
  {
    ruleId: "n4-21",
    tier: "rich",
    patterns: [/ように(?!(?:する|します|なる|なります|なった|なりました))/],
  },
  {
    ruleId: "n4-16",
    tier: "rich",
    patterns: [/ことに(?:する|します|した|しました)/],
  },
  {
    ruleId: "n4-17",
    tier: "rich",
    patterns: [/ことに(?:なる|なります|なった|なりました)/],
  },
  {
    ruleId: "n4-r08",
    tier: "rich",
    patterns: [/つもり(?:です|だ|はない)/],
  },
  {
    ruleId: "n4-86",
    tier: "rich",
    patterns: [/(?:予定|よてい)(?:です|だ)/],
  },
  {
    ruleId: "n4-14",
    tier: "rich",
    patterns: [/[よこ]うとする|[よこ]うとした|[よこ]うとしています/],
  },
  {
    ruleId: "n4-15",
    tier: "rich",
    patterns: [/[よこ]うと思って/],
  },
  {
    ruleId: "n4-22",
    tier: "rich",
    patterns: [/そう(?:です|だ|な)(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "n4-24",
    tier: "rich",
    patterns: [/よう(?:だ|です)|みたい(?:だ|です)/],
  },
  {
    ruleId: "n4-r44",
    tier: "rich",
    patterns: [/みたい(?:な|に)/],
  },
  {
    ruleId: "n4-25",
    tier: "rich",
    patterns: [/らしい(?:です|よ)?(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "n4-34",
    tier: "rich",
    patterns: [/はじめる|はじめます|始めた|始めます/],
  },
  {
    ruleId: "n4-r11",
    tier: "rich",
    patterns: [/つづける|続け(?:ます|る|て|た)/],
  },
  {
    ruleId: "n4-r12",
    tier: "rich",
    patterns: [/おわる|終わ(?:ります|る|った)/],
  },
  {
    ruleId: "n4-35",
    tier: "rich",
    patterns: [
      /[いきぎしじちにちびにみり](?:だす|だします|だした|出す|出します|出した)/,
    ],
    excludeMatch: (_, before) => /思[いっ]?$/.test(before),
  },
  {
    ruleId: "n4-41",
    tier: "rich",
    patterns: [/やすい(?:です)?/],
  },
  {
    ruleId: "n4-r02",
    tier: "rich",
    patterns: [/にくい(?:です)?/],
  },
  {
    ruleId: "n4-66",
    tier: "rich",
    patterns: [/すぎ(?:る|ます|た|て)/],
  },
  {
    ruleId: "n4-36",
    tier: "rich",
    patterns: [/ところ(?:です|だ)/],
  },
  {
    ruleId: "n4-37",
    tier: "rich",
    patterns: [/[ただ]ばかり/],
  },
  {
    ruleId: "n4-55",
    tier: "rich",
    patterns: [/ばかり(?:[、。\s]|$)/],
    excludeMatch: (_, before) => /[ただ]$/.test(before),
  },
  {
    ruleId: "n4-40",
    tier: "rich",
    patterns: [/まま(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-r18",
    tier: "rich",
    patterns: [/(?:間|あいだ)に/],
  },
  {
    ruleId: "n4-38",
    tier: "rich",
    patterns: [/(?:間|あいだ)(?!に)(?:[、。\s]|$)/],
  },
  {
    ruleId: "n4-49",
    tier: "rich",
    patterns: [/かどうか/],
  },
  {
    ruleId: "n4-71",
    tier: "rich",
    patterns: [/という|っていう/],
  },
  {
    ruleId: "n4-r26",
    tier: "rich",
    patterns: [/しか[^\s。]+(?:ない|ません)/],
  },
  {
    ruleId: "n4-r63",
    tier: "rich",
    patterns: [/なかなか[^\s。]+(?:ない|ません)/],
  },
  {
    ruleId: "n4-r72",
    tier: "rich",
    patterns: [/といい(?:ね|な|です|ですね)/],
  },
  {
    ruleId: "n4-46",
    tier: "rich",
    patterns: [/なさい(?:[。！？\s]|$)/],
  },
  {
    ruleId: "n4-95",
    tier: "rich",
    patterns: [/のは[^\s。]+です/],
  },
  {
    ruleId: "n4-61",
    tier: "rich",
    patterns: [/(?:お|ご)[^\s。]{1,6}します/],
  },
  {
    ruleId: "n4-32",
    tier: "rich",
    patterns: [/し[、,]/],
  },
  {
    ruleId: "n4-85",
    tier: "rich",
    patterns: [/までに|まで(?:[はも、。\s]|$)/],
  },
  {
    ruleId: "n4-01",
    tier: "rich",
    patterns: [
      /(?:見|食べ|来|起き|寝|覚え|考え|信じ|助け)られ(?:ます|ません|ました|る|ない)/,
      /(?:行け|話せ|読め|書け|聞け|買え|作れ|使え|飲め|乗れ|泳げ|走れ|持て|待て|歌え|会え|帰れ|入れ)(?:ます|ません|ました|る|ない)/,
    ],
  },

  // Supplementary Conversational / Subtitle Grammar Patterns (not in N5/N4 deck)
  {
    ruleId: "extra-kedo",
    tier: "rich",
    customPattern: "～けど / ～けれど",
    customLevel: "N5",
    customPurpose: "Connects two clauses with 'but / although' or softens a statement politely at the end of a sentence.",
    customPurposeUr: "دو جملوں کو 'لیکن / حالانکہ' سے جوڑنے یا بات کو نرمی سے ختم کرنے کے لیے استعمال ہوتا ہے۔",
    customPurposeSd: "ٻن جملن کي 'پر / جيتوڻيڪ' سان ڳنڍڻ يا ڳالھ کي نرميءَ سان پوري ڪرڻ لاءِ استعمال ٿئي ٿو.",
    patterns: [/けれど(?:も)?(?:[。！？、\s]|$)|けど(?:[。！？、\s]|$)/],
  },
  {
    ruleId: "extra-kana",
    tier: "rich",
    customPattern: "～かな",
    customLevel: "N5",
    customPurpose: "Expresses wondering or thinking aloud to oneself, like 'I wonder if...' or 'maybe?'.",
    customPurposeUr: "خود سے سوچنے یا اندازہ لگانے ('شاید / پتا نہیں...') کے اظہار کے لیے جملے کے آخر میں آتا ہے۔",
    customPurposeSd: "پاڻ سان سوچڻ يا اندازو لڳائڻ ('شايد / خبر ناهي...') جي اظهار لاءِ جملي جي آخر ۾ اچي ٿو.",
    patterns: [/かな(?:[。！？\s]|$)/],
  },
  {
    ruleId: "extra-dake",
    tier: "rich",
    customPattern: "～だけ",
    customLevel: "N4",
    customPurpose: "Limits something to 'only / just' the stated item, amount, or action.",
    customPurposeUr: "کسی چیز، مقدار یا کام کو 'صرف / بس' تک محدود کرنے کے لیے استعمال ہوتا ہے۔",
    customPurposeSd: "ڪنهن شيءِ، مقدار يا ڪم کي 'صرف / رڳو' تائين محدود ڪرڻ لاءِ استعمال ٿئي ٿو.",
    patterns: [/だけ(?:で|に|の|が|を|は|だ|です|[。！？、\s]|$)/],
  },
  {
    ruleId: "extra-nado",
    tier: "rich",
    customPattern: "～など",
    customLevel: "N4",
    customPurpose: "Gives non-exhaustive examples meaning 'etc., and things like that'.",
    customPurposeUr: "چند مثالیں دے کر 'وغیرہ / اس طرح کی چیزیں' ظاہر کرنے کے لیے استعمال ہوتا ہے۔",
    customPurposeSd: "ڪجهه مثالون ڏيئي 'وغيره / اهڙيون شيون' ظاهر ڪرڻ لاءِ استعمال ٿئي ٿو.",
    patterns: [/など(?:[、。\s]|$)/],
  },
  {
    ruleId: "extra-wake",
    tier: "rich",
    customPattern: "～わけ",
    customLevel: "N3",
    customPurpose: "Explains a logical conclusion, reason, or 'that means / it is not the case that'.",
    customPurposeUr: "منطقی نتیجہ، وجہ یا 'اس کا مطلب یہ ہے / ایسا نہیں ہے کہ' بیان کرنے کے لیے آتا ہے۔",
    customPurposeSd: "منطقي نتيجو، سبب يا 'ان جو مطلب اهو آهي / ائين ناهي ته' بيان ڪرڻ لاءِ اچي ٿو.",
    patterns: [/わけ(?:だ|です|ではない|じゃない|がない|にはいかない)/],
  },
  {
    ruleId: "extra-beki",
    tier: "rich",
    customPattern: "～べき",
    customLevel: "N3",
    customPurpose: "States what one should or ought to do based on duty or common sense.",
    customPurposeUr: "فرض یا اخلاقی طور پر بتانے کے لیے کہ کوئی کام 'کرنا چاہیے'۔",
    customPurposeSd: "فرض يا اصول طور ٻڌائڻ لاءِ ته ڪو ڪم 'ڪرڻ گهرجي'.",
    patterns: [/べき(?:だ|です|ではない|じゃない|[。！？\s]|$)/],
  },

  // Core Form / Sentence-Structure Patterns
  {
    ruleId: "n5-25",
    tier: "core",
    patterns: [
      /[てで](?:[、,\s]|$)/,
      /(?:して|って|いて|んで|きて)(?!(?:い|お|み|しま|あ|あげ|くれ|もら|から|も|は|くだ|下さ))/,
    ],
  },
  {
    ruleId: "n5-r53",
    tier: "core",
    patterns: [
      /[あかさたなはまやらわがざだばわ]ない(?!で|といけ|と|ければ|くて)/,
    ],
    excludeMatch: (m, before) =>
      /(?:では|じゃ|かもしれ)$/.test(before) ||
      (m.startsWith("れ") && /かもし$/.test(before)) ||
      /しか[^\s。]{1,8}$/.test(before),
  },
  {
    ruleId: "n5-21",
    tier: "core",
    patterns: [/ました|ません|ませんでした/],
  },
  {
    ruleId: "n5-01",
    tier: "core",
    patterns: [/は[^\s。]+です/],
  },
  {
    ruleId: "n5-12",
    tier: "core",
    patterns: [/ですか(?:[。！？\s]|$)|ますか(?:[。！？\s]|$)/],
  },

  // Basic Particle Fallbacks (shown in per-line box if no richer grammar matched)
  {
    ruleId: "n5-08",
    tier: "particle",
    patterns: [/[^\s。、]+も[^\s。、]+/],
  },
  {
    ruleId: "n5-03",
    tier: "particle",
    patterns: [/[^\s。、]+を[^\s。、]+/],
  },
  {
    ruleId: "n5-04",
    tier: "particle",
    patterns: [/[^\s。、]+に[^\s。、]+/],
  },
  {
    ruleId: "n5-05",
    tier: "particle",
    patterns: [/[^\s。、]+で[^\s。、]+/],
  },
  {
    ruleId: "n5-09",
    tier: "particle",
    patterns: [/[^\s。、]+と[^\s。、]+/],
  },
  {
    ruleId: "n5-07",
    tier: "particle",
    patterns: [/[^\s。、]+の[^\s。、]+/],
  },
];

const RULES_BY_ID = new Map<string, EnrichedGrammarRule>(
  ALL_GRAMMAR_RULES.map((rule) => [rule.id, rule])
);

function findGrammarSnippet(
  cleanText: string,
  matcher: GrammarPatternMatcher
): string | null {
  for (const re of matcher.patterns) {
    if (!matcher.excludeMatch) {
      const m = cleanText.match(re);
      if (m && m[0]) return m[0].trim();
      continue;
    }
    const flags = re.flags.includes("g") ? re.flags : `${re.flags}g`;
    const globalRe = new RegExp(re.source, flags);
    let m: RegExpExecArray | null;
    while ((m = globalRe.exec(cleanText)) !== null) {
      if (!m[0]) {
        globalRe.lastIndex += 1;
        continue;
      }
      const before = cleanText.slice(0, m.index);
      if (!matcher.excludeMatch(m[0], before)) {
        return m[0].trim();
      }
    }
  }
  return null;
}

export function analyzeSubtitleSession(
  cues: SubtitleCueInput[],
  personalDict: PersonalDictWord[] = []
): AnalyzedSubtitleSession {
  const tokenizedByCueId = new Map<number, SentenceWordToken[]>();
  const timedWordsByCueId = new Map<number, TimedSubtitleWord[]>();
  const lineTranslationByCueId = new Map<number, SubtitleLineTranslation>();
  const vocabMap = new Map<string, SubtitleVocabItem>();
  const grammarMatchesByRuleId = new Map<string, GrammarCueMatch[]>();
  const grammarByCueId = new Map<number, CueGrammarPattern[]>();

  for (const cue of cues) {
    const cleanText = stripBrackets(cue.text).trim();
    if (!cleanText) {
      tokenizedByCueId.set(cue.id, []);
      timedWordsByCueId.set(cue.id, []);
      grammarByCueId.set(cue.id, []);
      lineTranslationByCueId.set(cue.id, {
        en: cue.translation?.trim() || "",
        ur: cue.translationUr?.trim() || undefined,
        sd: cue.translationSd?.trim() || undefined,
        isEmbedded: Boolean(
          cue.translation?.trim() ||
            cue.translationUr?.trim() ||
            cue.translationSd?.trim()
        ),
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
    const cueRichMatches: CueGrammarPattern[] = [];
    const cueCoreMatches: CueGrammarPattern[] = [];
    const cueParticleMatches: CueGrammarPattern[] = [];
    const seenPatternLabels = new Set<string>();

    for (const matcher of GRAMMAR_MATCHERS) {
      const rule = RULES_BY_ID.get(matcher.ruleId);
      const patternLabel = rule
        ? formatCompactGrammarPattern(rule)
        : matcher.customPattern || "";
      if (!patternLabel) continue;

      const matchedSnippet = findGrammarSnippet(cleanText, matcher);

      if (matchedSnippet) {
        const tier = matcher.tier || "rich";
        // Populate Grammar Patterns tab with non-particle rules that exist in ALL_GRAMMAR_RULES
        if (rule && tier !== "particle") {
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

        if (!seenPatternLabels.has(patternLabel)) {
          seenPatternLabels.add(patternLabel);
          const rawPurpose =
            matcher.customPurpose ||
            rule?.explanation ||
            rule?.meaning ||
            patternLabel;
          const rawPurposeUr =
            matcher.customPurposeUr ||
            rule?.explanationUr ||
            rule?.meaningUr ||
            undefined;
          const rawPurposeSd =
            matcher.customPurposeSd ||
            rule?.explanationSd ||
            rule?.meaningSd ||
            undefined;
          const cueItem: CueGrammarPattern = {
            ruleId: matcher.ruleId,
            pattern: patternLabel,
            level: rule?.level || matcher.customLevel || "N5",
            matchedText: matchedSnippet,
            purpose: summarizeBriefPurpose(rawPurpose),
            purposeUr: rawPurposeUr ? summarizeBriefPurpose(rawPurposeUr) : undefined,
            purposeSd: rawPurposeSd ? summarizeBriefPurpose(rawPurposeSd) : undefined,
          };
          if (tier === "rich") {
            cueRichMatches.push(cueItem);
          } else if (tier === "core") {
            cueCoreMatches.push(cueItem);
          } else {
            cueParticleMatches.push(cueItem);
          }
        }
      }
    }

    const cueCombined =
      cueRichMatches.length > 0
        ? [...cueRichMatches, ...cueCoreMatches].slice(0, 4)
        : cueCoreMatches.length > 0
        ? [...cueCoreMatches, ...cueParticleMatches].slice(0, 3)
        : cueParticleMatches.slice(0, 2);
    grammarByCueId.set(cue.id, cueCombined);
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
    grammarByCueId,
  };
}
