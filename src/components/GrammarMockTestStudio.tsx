import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALL_GRAMMAR_RULES } from "../data/allGrammar";
import { MOCK_GRAMMAR_QUESTIONS } from "../data/mockGrammarTest";
import type { EnrichedGrammarRule, ExplanationLang } from "../types/grammar";
import type {
  ErrorSpotQuestion,
  FormChangeQuestion,
  MockGrammarQuestion,
  MockMeaningLang,
  MockQuestionKind,
  MockScriptMode,
  MockTestMode,
  OrderChunk,
  ParticleFillQuestion,
  SentenceOrderQuestion,
} from "../types/mockTest";
import { formatCleanPattern, speakJapanese, stopJapaneseSpeech } from "../utils/speech";
import { scheduleProgressIdbSync } from "../utils/webProgressBackup";
import { RubyText } from "./RubyText";

type LevelFilterScope = "ALL" | "N5" | "N4" | "CUSTOM";

const MOCK_TEST_PROGRESS_KEY = "nihongo_mocktest_progress_v1";

interface StoredMockTestProgress {
  mode: MockTestMode;
  levelFilter: LevelFilterScope;
  questionLimit: 8 | 12 | 18;
  customRuleIds: string[];
  completedSessions: number;
  totalAnswered: number;
  totalCorrect: number;
  bestScorePct: number;
  lastScorePct: number | null;
}

function loadMockTestProgress(): StoredMockTestProgress {
  try {
    const raw = localStorage.getItem(MOCK_TEST_PROGRESS_KEY);
    if (!raw) {
      return {
        mode: "mixed",
        levelFilter: "ALL",
        questionLimit: 8,
        customRuleIds: [],
        completedSessions: 0,
        totalAnswered: 0,
        totalCorrect: 0,
        bestScorePct: 0,
        lastScorePct: null,
      };
    }
    const p = JSON.parse(raw) as Partial<StoredMockTestProgress>;
    const customRuleIds = Array.isArray(p.customRuleIds)
      ? p.customRuleIds.filter((id): id is string => typeof id === "string")
      : [];
    const mode: MockTestMode =
      p.mode === "mixed" ||
      p.mode === "particle" ||
      p.mode === "form" ||
      p.mode === "order" ||
      p.mode === "error"
        ? p.mode
        : "mixed";
    const levelFilter: LevelFilterScope =
      p.levelFilter === "ALL" ||
      p.levelFilter === "N5" ||
      p.levelFilter === "N4" ||
      (p.levelFilter === "CUSTOM" && customRuleIds.length > 0)
        ? p.levelFilter
        : "ALL";
    const questionLimit: 8 | 12 | 18 =
      p.questionLimit === 8 || p.questionLimit === 12 || p.questionLimit === 18
        ? p.questionLimit
        : 8;
    return {
      mode,
      levelFilter,
      questionLimit,
      customRuleIds,
      completedSessions:
        typeof p.completedSessions === "number" && p.completedSessions >= 0
          ? p.completedSessions
          : 0,
      totalAnswered:
        typeof p.totalAnswered === "number" && p.totalAnswered >= 0
          ? p.totalAnswered
          : 0,
      totalCorrect:
        typeof p.totalCorrect === "number" && p.totalCorrect >= 0
          ? p.totalCorrect
          : 0,
      bestScorePct:
        typeof p.bestScorePct === "number" && p.bestScorePct >= 0
          ? Math.min(100, p.bestScorePct)
          : 0,
      lastScorePct:
        typeof p.lastScorePct === "number" && p.lastScorePct >= 0
          ? Math.min(100, p.lastScorePct)
          : null,
    };
  } catch {
    return {
      mode: "mixed",
      levelFilter: "ALL",
      questionLimit: 8,
      customRuleIds: [],
      completedSessions: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      bestScorePct: 0,
      lastScorePct: null,
    };
  }
}

interface GrammarMockTestStudioProps {
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
}

interface QueueEntry {
  instanceId: string;
  question: MockGrammarQuestion;
  isRetest: boolean;
  retestSourceRule?: string;
}

interface AnswerRecord {
  questionId: string;
  kind: MockQuestionKind;
  ruleKey: string;
  ruleTitle: string;
  isCorrect: boolean;
  isRetest: boolean;
  retestScheduled: boolean;
}

interface ActiveEvaluation {
  isCorrect: boolean;
  userAnswerSummary: string;
  correctAnswerSummary: string;
  retestScheduled: boolean;
}

const MODE_OPTIONS: Array<{
  id: MockTestMode;
  label: string;
  jp: string;
  desc: string;
}> = [
  { id: "mixed", label: "Mixed Mock Test", jp: "総合", desc: "All 4 grammar modes" },
  { id: "particle", label: "1. Particle Fill-in", jp: "助詞", desc: "wa, ga, ni, de, o, mo" },
  { id: "form", label: "2. Form Change", jp: "活用", desc: "te, past, neg, -tai" },
  { id: "order", label: "3. Sentence Order", jp: "語順", desc: "Arrange word chunks" },
  { id: "error", label: "4. Error Spot", jp: "誤文訂正", desc: "Find & fix 1 mistake" },
];

const KIND_LABELS: Record<MockQuestionKind, { label: string; jp: string }> = {
  particle: { label: "Particle Fill-in", jp: "助詞" },
  form: { label: "Form Change", jp: "活用変化" },
  order: { label: "Sentence Order", jp: "語順並べ替え" },
  error: { label: "Error Spot", jp: "誤り訂正" },
};

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildShuffledChunks(q: SentenceOrderQuestion): OrderChunk[] {
  const firstValid = q.validOrders[0]?.join("|") || "";
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = shuffleList(q.chunks);
    if (candidate.map((c) => c.id).join("|") !== firstValid || q.chunks.length <= 1) {
      return candidate;
    }
  }
  return [...q.chunks].reverse();
}

function toPureKana(rubyStr: string): string {
  return rubyStr
    .replace(/[\u4E00-\u9FAF\u3400-\u4DBF々ヶ]+\[([^\]]+)\]/g, "$1")
    .replace(/\[[^\]]*\]/g, "");
}

function toPlainJp(rubyStr: string): string {
  return rubyStr.replace(/\[[^\]]*\]/g, "");
}

interface MockRuleSlot {
  beforeRuby: string;
  afterRuby: string;
  answer: string;
  kind: string;
  priority: number;
  needsContext: boolean;
  blankWrongs: string[];
  errorWrongs: string[];
  fullPlain: string;
}

const MOCK_SPECIAL_PROMPTS: Record<
  string,
  { prompt: string; promptEn: string; correctOpt: string; wrongOpts: string[] }
> = {
  "n5-r21": {
    prompt: "今月[こんげつ]の（　　）にテストがあります。（20日）",
    promptEn: "There is a test on the 20th of this month.",
    correctOpt: "はつか",
    wrongOpts: ["にじゅうにち", "ふつか", "とおか"],
  },
  "n5-25": {
    prompt: "明日[あした]、学校[がっこう]へ（　　）ください。",
    promptEn: "Please go to school tomorrow.",
    correctOpt: "いって",
    wrongOpts: ["いいて", "いんで", "いして"],
  },
  "n5-r53": {
    prompt: "今日[きょう]はスーパーでパンを（　　）。",
    promptEn: "I will not buy bread at the supermarket today.",
    correctOpt: "かわない",
    wrongOpts: ["かいない", "かあない", "からない"],
  },
  "n5-r64": {
    prompt: "今朝[けさ]、コーヒーを（　　）。",
    promptEn: "I drank coffee this morning.",
    correctOpt: "のんだ",
    wrongOpts: ["のんた", "のみた", "のった"],
  },
};

const MOCK_HARD_SLOT_DEFS: Array<{
  regex: RegExp;
  captureIndex?: number;
  priority: number;
  kind: string;
  needsContext: boolean;
  blankPool: string[];
  errorPool: string[];
}> = [
  {
    regex:
      /([てで])(はいけません|もいいですか|もいいです|みてもいいですか|みてください|みます|みました|おきます|おきました|しまいます|しまいました|あります|います|いました|いきます|きました|きます|いただきます|いただけませんか|くれました|もらいました|あげました|ください)/,
    captureIndex: 2,
    priority: 10,
    kind: "te-aux",
    needsContext: true,
    blankPool: [
      "います",
      "あります",
      "みます",
      "おきます",
      "しまいます",
      "きます",
      "いきます",
      "ください",
      "はいけません",
      "もいいです",
    ],
    errorPool: ["あります", "います", "いきます", "おきます", "しまいます", "みます"],
  },
  {
    regex:
      /(?:なければなりません|なくてもいいです|ことができます|ことがあります|ほうがいいです|かもしれません|と思います|と言いました|ようにします|ようになります|ことにします|ことになります|つもりです|はずです|ようです|みたいです|そうです|らしいです)/,
    priority: 9,
    kind: "modal",
    needsContext: true,
    blankPool: [
      "つもりです",
      "はずです",
      "ようです",
      "みたいです",
      "そうです",
      "らしいです",
      "かもしれません",
      "ことができます",
      "ほうがいいです",
      "ことにします",
    ],
    errorPool: [
      "つもりです",
      "はずです",
      "ようです",
      "らしいです",
      "かもしれません",
      "ことがあります",
    ],
  },
  {
    regex: /(?:させられました|させられます|させました|させます|られました|られます|わされました)/,
    priority: 10,
    kind: "voice",
    needsContext: true,
    blankPool: ["られました", "させました", "させられました", "ました"],
    errorPool: ["させました", "られました", "ました", "させられました"],
  },
  {
    regex: /(?:やすいです|にくいです|すぎます|たいです|たくないです|たかったです|たがっています|たことがあります)/,
    priority: 8,
    kind: "aspect",
    needsContext: true,
    blankPool: ["やすいです", "にくいです", "すぎます", "たいです", "たくないです", "たことがあります"],
    errorPool: ["にくいです", "やすいです", "すぎます", "たくないです", "たいです"],
  },
  {
    regex:
      /(?:ながら|ので|のに|けれど|けれども|ために|ように|ばかり|ところ|あいだに|あいだ|うちに|しか|だけ|ほど|より|まで|から|なら)/,
    priority: 9,
    kind: "conn",
    needsContext: false,
    blankPool: [
      "ので",
      "のに",
      "から",
      "けれど",
      "ために",
      "ように",
      "しか",
      "だけ",
      "ばかり",
      "より",
      "まで",
      "なら",
    ],
    errorPool: ["のに", "ので", "から", "だけ", "しか", "より", "まで", "なら"],
  },
  {
    regex: /(?:たらどうですか|ませんか|ましょうか|ましょう|なさい|いたしました)/,
    priority: 7,
    kind: "request",
    needsContext: true,
    blankPool: ["ましょう", "ましょうか", "ませんか", "たらどうですか", "なさい", "てください"],
    errorPool: ["ませんか", "ましょうか", "たらどうですか", "なさい"],
  },
  {
    regex:
      /(?:ではありませんでした|じゃありませんでした|ではありません|じゃありません|ませんでした|じゃないです|んですか|んです|でした|でしょう)/,
    priority: 3,
    kind: "copula",
    needsContext: true,
    blankPool: ["ではありません", "でした", "でしょう", "んです", "です", "ませんでした"],
    errorPool: ["ではありません", "でした", "でしょう", "です"],
  },
  {
    regex: /(?:ました|ません|ます)(?=[。？！\s、かねよ]|$)/,
    priority: 2,
    kind: "polite",
    needsContext: true,
    blankPool: ["ます", "ません", "ました", "ましょう"],
    errorPool: ["ません", "ました", "ましょう", "ます"],
  },
  {
    regex: /です(?=[。？！\s、かねよ]|$)/,
    priority: 1,
    kind: "copula",
    needsContext: true,
    blankPool: ["です", "でした", "ではありません", "でしょう"],
    errorPool: ["でした", "ではありません", "でしょう"],
  },
];

const MOCK_PARTICLE_CONTRASTS: Record<string, string[]> = {
  は: ["が", "を", "に", "も"],
  が: ["は", "を", "に", "で"],
  を: ["が", "に", "で", "は"],
  に: ["で", "を", "が", "から"],
  で: ["に", "を", "から", "と"],
  へ: ["で", "を", "から", "と"],
  と: ["に", "で", "や", "も"],
  も: ["は", "が", "しか", "だけ"],
  の: ["に", "で", "と", "が"],
  から: ["まで", "より", "に", "で"],
};

const MOCK_PARTICLE_POOL = ["は", "が", "を", "に", "で", "へ", "と", "も", "から", "まで"];

function stripRubyStr(rubyStr: string): string {
  return String(rubyStr || "").replace(/\[([^\]]*)\]/g, "");
}

function replaceBlankStr(prompt: string, replacement: string): string {
  const raw = String(prompt || "");
  if (/（[　\s]*）|\(\s*\)|_{2,}/.test(raw)) {
    return raw.replace(/（[　\s]*）|\(\s*\)|_{2,}/, replacement);
  }
  return `${raw} ${replacement}`.trim();
}

function splitPromptAroundBlank(
  prompt: string,
  correctOpt: string
): { before: string; token: string; after: string } {
  const match = prompt.match(/（[　\s]*）|\(\s*\)|_{2,}/);
  if (match && match.index !== undefined) {
    return {
      before: prompt.slice(0, match.index),
      token: correctOpt,
      after: prompt.slice(match.index + match[0].length),
    };
  }
  return { before: prompt, token: correctOpt, after: "" };
}

function extractMockRuleSlots(
  jpWithRuby: string,
  correctOpt: string,
  wrongOpts: string[]
): MockRuleSlot[] {
  const slots: MockRuleSlot[] = [];
  const usedRanges: Array<[number, number]> = [];
  const overlaps = (s: number, e: number) =>
    usedRanges.some(([us, ue]) => s < ue && e > us);
  const fullPlain = stripRubyStr(jpWithRuby);

  if (correctOpt.length >= 2) {
    const idx = jpWithRuby.indexOf(correctOpt);
    if (idx !== -1) {
      usedRanges.push([idx, idx + correctOpt.length]);
      slots.push({
        beforeRuby: jpWithRuby.slice(0, idx),
        afterRuby: jpWithRuby.slice(idx + correctOpt.length),
        answer: correctOpt,
        kind: "rule",
        priority: 12,
        needsContext: true,
        blankWrongs: wrongOpts.filter((x) => x !== correctOpt),
        errorWrongs: wrongOpts.filter((x) => x !== correctOpt),
        fullPlain,
      });
    } else {
      const pIdx = fullPlain.indexOf(correctOpt);
      if (pIdx !== -1 && !/[\u4E00-\u9FAF]/.test(fullPlain[pIdx - 1] || "")) {
        slots.push({
          beforeRuby: fullPlain.slice(0, pIdx),
          afterRuby: fullPlain.slice(pIdx + correctOpt.length),
          answer: correctOpt,
          kind: "rule",
          priority: 12,
          needsContext: true,
          blankWrongs: wrongOpts.filter((x) => x !== correctOpt),
          errorWrongs: wrongOpts.filter((x) => x !== correctOpt),
          fullPlain,
        });
      }
    }
  }

  for (const def of MOCK_HARD_SLOT_DEFS) {
    const m = jpWithRuby.match(def.regex);
    if (m && m.index !== undefined) {
      const ci = def.captureIndex;
      const tok = ci ? m[ci] : m[0];
      if (!tok) continue;
      const s = ci ? m.index + (m[1]?.length || 0) : m.index;
      const e = s + tok.length;
      if (!overlaps(s, e) && !slots.some((x) => x.answer === tok)) {
        usedRanges.push([s, e]);
        const sameTok = tok === correctOpt && wrongOpts.length >= 3;
        slots.push({
          beforeRuby: jpWithRuby.slice(0, s),
          afterRuby: jpWithRuby.slice(e),
          answer: tok,
          kind: def.kind,
          priority: def.priority,
          needsContext: def.needsContext,
          blankWrongs: sameTok
            ? wrongOpts.filter((x) => x !== tok)
            : def.blankPool.filter((x) => x !== tok),
          errorWrongs: sameTok
            ? wrongOpts.filter((x) => x !== tok)
            : def.errorPool.filter((x) => x !== tok),
          fullPlain,
        });
      }
    }
  }

  const partRe =
    /(\]|[\u4E00-\u9FAF]|[ァ-ヶー]|の|わたし|あなた|かれ|かのじょ|ここ|そこ|あそこ|どこ|これ|それ|あれ|どれ|ごはん)(は|が|を|に|で|へ|と|も)(?=[^\]]*(?:$|。|、|？|！|[\u4E00-\u9FAF]|[ァ-ヶー]|[ぁ-ん]))/g;
  let pm: RegExpExecArray | null;
  while ((pm = partRe.exec(jpWithRuby)) !== null) {
    const tok = pm[2];
    const startIdx = pm.index + pm[1].length;
    const endIdx = startIdx + tok.length;
    const afterStr = jpWithRuby.slice(endIdx);
    if (tok === "で" && /^(?:す|した|しょう|き)/.test(afterStr)) continue;
    if (overlaps(startIdx, endIdx)) continue;
    if (!slots.some((s) => s.answer === tok)) {
      usedRanges.push([startIdx, endIdx]);
      const isRulePart = tok === correctOpt && wrongOpts.length >= 3;
      const pool = MOCK_PARTICLE_CONTRASTS[tok] || MOCK_PARTICLE_POOL;
      slots.push({
        beforeRuby: jpWithRuby.slice(0, startIdx),
        afterRuby: jpWithRuby.slice(endIdx),
        answer: tok,
        kind: "particle",
        priority: isRulePart ? 11 : 6,
        needsContext: false,
        blankWrongs: isRulePart
          ? wrongOpts.filter((x) => x !== tok)
          : pool.filter((x) => x !== tok),
        errorWrongs: isRulePart
          ? wrongOpts.filter((x) => x !== tok)
          : pool.filter((x) => x !== tok && x !== "は" && x !== "も"),
        fullPlain,
      });
    }
  }

  slots.sort((a, b) => b.priority - a.priority);
  return slots;
}

function pickUniqueOptions(
  correctVal: string,
  candidates: string[],
  fallbacks: string[],
  count = 4
): { options: string[]; correctIndex: number } {
  const seen = new Set<string>([correctVal]);
  const distractors: string[] = [];
  for (const raw of [...candidates, ...fallbacks]) {
    const val = String(raw || "").trim();
    if (!val || seen.has(val)) continue;
    seen.add(val);
    distractors.push(val);
    if (distractors.length >= count - 1) break;
  }
  const options = shuffleList([correctVal, ...distractors]);
  return { options, correctIndex: options.indexOf(correctVal) };
}

const MOCK_EN_PAST_TO_BASE: Record<string, string> = {
  went: "go",
  ate: "eat",
  drank: "drink",
  bought: "buy",
  studied: "study",
  wrote: "write",
  read: "read",
  saw: "see",
  watched: "watch",
  met: "meet",
  came: "come",
  did: "do",
  made: "make",
  took: "take",
  gave: "give",
  got: "get",
  had: "have",
  left: "leave",
  arrived: "arrive",
  stayed: "stay",
  worked: "work",
  waited: "wait",
  woke: "wake",
  slept: "sleep",
  ran: "run",
  walked: "walk",
  lived: "live",
  played: "play",
  forgot: "forget",
  lost: "lose",
  broke: "break",
  cleaned: "clean",
  cooked: "cook",
  helped: "help",
  opened: "open",
  closed: "close",
  turned: "turn",
  sat: "sit",
  stood: "stand",
  put: "put",
  sent: "send",
  told: "tell",
  said: "say",
  heard: "hear",
  felt: "feel",
  thought: "think",
  knew: "know",
  learned: "learn",
  used: "use",
  tried: "try",
  started: "start",
  began: "begin",
  finished: "finish",
  stopped: "stop",
  fell: "fall",
  paid: "pay",
  chose: "choose",
  decided: "decide",
  asked: "ask",
  answered: "answer",
  moved: "move",
  brought: "bring",
};

function capMockClause(text: string): string {
  const s = String(text || "").trim();
  if (/^I(?:\b|'|’)/.test(s)) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function buildMockEnglishContrast(en: string, sibEn: string[]) {
  const s = String(en || "").trim();
  const cands: string[] = [];
  const isQ = /\?$/.test(s);
  if (!isQ) {
    const negPairs: Array<[RegExp, string]> = [
      [/\bcan\b(?!not|'t)/i, "cannot"],
      [/\bcannot\b|\bcan't\b/i, "can"],
      [/\bmust not\b/i, "don't have to"],
      [/\bdo not have to\b|\bdon't have to\b/i, "must"],
      [/\bhave to\b|\bmust\b/i, "don't have to"],
      [/\bshould\b(?! not)/i, "should not"],
      [/\bshould not\b|\bshouldn't\b/i, "should"],
      [/\bwill not\b|\bwon't\b/i, "will"],
      [/\bwill\b/i, "will not"],
      [/\bis not\b|\bisn't\b/i, "is"],
      [/\bis\b/i, "is not"],
      [/\bare not\b|\baren't\b/i, "are"],
      [/\bare\b/i, "are not"],
      [/\bwas not\b|\bwasn't\b/i, "was"],
      [/\bwas\b/i, "was not"],
      [/\bwere not\b|\bweren't\b/i, "were"],
      [/\bwere\b/i, "were not"],
      [/\bdo not\b|\bdon't\b/i, "rarely"],
      [/\bdoes not\b|\bdoesn't\b/i, "rarely"],
      [/\bdid not\b|\bdidn't\b/i, "forgot to"],
      [/^Please don't\b/i, "Please"],
      [/^Please\b/i, "Please don't"],
    ];
    for (const [re, rep] of negPairs) {
      if (re.test(s)) {
        const mut = s.replace(re, rep);
        if (mut && mut !== s) cands.push(mut);
      }
    }
    const mSubjPast = s.match(
      /^(I|We|You|He|She|They|My friend|My mother|My father|My sister|My brother)\s+([a-z]+)\b(.*)$/i
    );
    if (mSubjPast) {
      const subj = mSubjPast[1];
      const v = mSubjPast[2].toLowerCase();
      const rest = mSubjPast[3];
      if (MOCK_EN_PAST_TO_BASE[v]) {
        const base = MOCK_EN_PAST_TO_BASE[v];
        cands.push(`${subj} didn't ${base}${rest}`);
        cands.push(`${subj} wasn't able to ${base}${rest}`);
        cands.push(`${subj} promised to ${base}${rest}`);
      } else if (/^am$/i.test(v)) {
        cands.push(`${subj} used to be${rest}`, `${subj} want to become${rest}`);
      } else if (
        !/^(am|is|are|was|were|have|had|can|could|will|would|must|should|do|don't|didn't|used|plan|want|heard|think|need|tried)$/i.test(
          v
        )
      ) {
        const aux = /^(He|She|My )/i.test(subj) ? "doesn't" : "don't";
        cands.push(`${subj} ${aux} ${v.replace(/s$/, "")}${rest}`);
        cands.push(`${subj} used to ${v.replace(/s$/, "")}${rest}`);
      }
    }
    if (/\bbecause\b|\bsince\b/i.test(s))
      cands.push(s.replace(/\b(because|since)\b/i, "even though"));
    if (/\beven if\b|\beven though\b/i.test(s))
      cands.push(s.replace(/\b(even if|even though)\b/i, "only because"));
    if (/\bbefore\b/i.test(s)) cands.push(s.replace(/\bbefore\b/i, "right after"));
    if (/\bafter\b/i.test(s)) cands.push(s.replace(/\bafter\b/i, "right before"));
    if (/\bonly\b/i.test(s)) cands.push(s.replace(/\bonly\b/i, "more than"));
    if (/\bI'll\b|\bI’ll\b/i.test(s))
      cands.push(
        s.replace(/\bI['’]ll\b/i, "I won't"),
        s.replace(/\bI['’]ll\b/i, "I forgot to"),
        s.replace(/\bI['’]ll\b/i, "I didn't plan to")
      );
    if (!/^Please/i.test(s)) {
      const lc = capMockClause(s.replace(/^(I heard that |It seems that )/i, ""));
      if (!/^I used to/i.test(s)) cands.push(`It seems that ${lc}`);
      if (!/^I heard/i.test(s)) cands.push(`I heard that ${lc}`);
    } else {
      cands.push(s.replace(/^Please\s+/i, "You don't have to "));
      cands.push(s.replace(/^Please\s+/i, "May I "));
      cands.push(s.replace(/^Please\s+/i, "You must not "));
    }
  } else {
    if (/^Can you /i.test(s))
      cands.push(
        s.replace(/^Can you /i, "Are you going to "),
        s.replace(/^Can you /i, "Do you have to "),
        s.replace(/^Can you /i, "Did you ask to ")
      );
    else if (/^Will you /i.test(s))
      cands.push(
        s.replace(/^Will you /i, "Did you "),
        s.replace(/^Will you /i, "Won't you "),
        s.replace(/^Will you /i, "Do you prefer to ")
      );
    else if (/^Do you /i.test(s))
      cands.push(
        s.replace(/^Do you /i, "Did you "),
        s.replace(/^Do you /i, "Have you ever "),
        s.replace(/^Do you /i, "Should you ")
      );
    else if (/^Could you /i.test(s))
      cands.push(
        s.replace(/^Could you /i, "Did you already "),
        s.replace(/^Could you /i, "Why wouldn't you "),
        s.replace(/^Could you /i, "Shall I ")
      );
    else if (/^What is /i.test(s))
      cands.push(
        s.replace(/^What is /i, "What was "),
        s.replace(/^What is /i, "Do you remember "),
        s.replace(/^What is /i, "May I ask about ")
      );
    else if (/^Where is /i.test(s))
      cands.push(
        s.replace(/^Where is /i, "How far is "),
        s.replace(/^Where is /i, "When does it open near "),
        s.replace(/^Where is /i, "Which way is ")
      );
    else if (/^Which /i.test(s))
      cands.push(
        s.replace(/^Which /i, "Whose "),
        s.replace(/^Which /i, "What price is "),
        s.replace(/^Which /i, "Where did you buy ")
      );
    else {
      const lc = capMockClause(s.replace(/\?$/, ""));
      cands.push(
        `Didn't you ask whether ${lc}?`,
        `I wonder if ${lc}.`,
        `Is it true that ${lc}?`
      );
    }
    if (cands.length < 3) {
      const lc = capMockClause(s.replace(/\?$/, ""));
      cands.push(
        `Is it true that ${lc}?`,
        `I wanted to know if ${lc}.`,
        `Did someone say ${lc}?`
      );
    }
  }
  return pickUniqueOptions(s, cands, sibEn, 4);
}

function buildMockJapaneseContrast(
  jpWithRuby: string,
  correctOpt: string,
  wrongOpts: string[],
  sibJp: string[]
) {
  const plain = toPlainJp(jpWithRuby);
  const cands: string[] = [];
  if (correctOpt && wrongOpts.length > 0 && plain.includes(correctOpt)) {
    for (const w of wrongOpts) {
      if (w && w !== correctOpt && !plain.includes(w)) {
        if ((correctOpt === "に" && w === "へ") || (correctOpt === "へ" && w === "に"))
          continue;
        cands.push(plain.replace(correctOpt, w));
      }
    }
  }
  const jpMutators: Array<[RegExp, string]> = [
    [/てきます([ねよ]?[。？！]?)$/, "ていきます$1"],
    [/てきます([ねよ]?[。？！]?)$/, "ておきます$1"],
    [/てきます([ねよ]?[。？！]?)$/, "てしまいました$1"],
    [/てきます([ねよ]?[。？！]?)$/, "ていません$1"],
    [/ていきます([ねよ]?[。？！]?)$/, "てきます$1"],
    [/てみます([ねよ]?[。？！]?)$/, "てしまいます$1"],
    [/てみます([ねよ]?[。？！]?)$/, "てみませんでした$1"],
    [/ています([ねよ]?[。？！]?)$/, "ていません$1"],
    [/ています([ねよ]?[。？！]?)$/, "ていました$1"],
    [/ていました([ねよ]?[。？！]?)$/, "ていませんでした$1"],
    [/てください([ねよ]?[。？！]?)$/, "ないでください$1"],
    [/てください([ねよ]?[。？！]?)$/, "てもいいですか？"],
    [/てください([ねよ]?[。？！]?)$/, "てはいけません。"],
    [/ないでください([ねよ]?[。？！]?)$/, "てください$1"],
    [/ないでください([ねよ]?[。？！]?)$/, "てもいいです$1"],
    [/ないでください([ねよ]?[。？！]?)$/, "てしまいました$1"],
    [/てはいけません([ねよ]?[。？！]?)$/, "てもいいです$1"],
    [/てはいけません([ねよ]?[。？！]?)$/, "てください$1"],
    [/てはいけません([ねよ]?[。？！]?)$/, "なくてもいいです$1"],
    [/てもいいですか([。？！]?)$/, "てはいけませんか$1"],
    [/てもいいですか([。？！]?)$/, "なければなりませんか$1"],
    [/てもいいですか([。？！]?)$/, "ないでください$1"],
    [/なければなりません([ねよ]?[。？！]?)$/, "なくてもいいです$1"],
    [/なければなりません([ねよ]?[。？！]?)$/, "てはいけません$1"],
    [/なければなりません([ねよ]?[。？！]?)$/, "たほうがいいです$1"],
    [/なくてもいいです([ねよ]?[。？！]?)$/, "なければなりません$1"],
    [/ことができます([ねよ]?[。？！]?)$/, "ことがありません$1"],
    [/ことができます([ねよ]?[。？！]?)$/, "つもりです$1"],
    [/ことがあります([ねよ]?[。？！]?)$/, "ことがありません$1"],
    [/ことがあります([ねよ]?[。？！]?)$/, "かもしれません$1"],
    [/つもりです([ねよ]?[。？！]?)$/, "つもりはありません$1"],
    [/つもりです([ねよ]?[。？！]?)$/, "はずです$1"],
    [/はずです([ねよ]?[。？！]?)$/, "はずがありません$1"],
    [/はずです([ねよ]?[。？！]?)$/, "かもしれません$1"],
    [/ようです([ねよ]?[。？！]?)$/, "ようではありません$1"],
    [/そうです([ねよ]?[。？！]?)$/, "そうではありません$1"],
    [/らしいです([ねよ]?[。？！]?)$/, "ではないようです$1"],
    [/られます([ねよ]?[。？！]?)$/, "られません$1"],
    [/られます([ねよ]?[。？！]?)$/, "られました$1"],
    [/られます([ねよ]?[。？！]?)$/, "られますか？"],
    [/られました([ねよ]?[。？！]?)$/, "られませんでした$1"],
    [/られました([ねよ]?[。？！]?)$/, "させられました$1"],
    [/させました([ねよ]?[。？！]?)$/, "させませんでした$1"],
    [/させました([ねよ]?[。？！]?)$/, "られました$1"],
    [/させられました([ねよ]?[。？！]?)$/, "させませんでした$1"],
    [/られますか([。？！]?)$/, "られましたか$1"],
    [/めますか([。？！]?)$/, "みませんか$1"],
    [/めますか([。？！]?)$/, "まれましたか$1"],
    [/ました([ねよ]?[。？！]?)$/, "ませんでした$1"],
    [/ました([ねよ]?[。？！]?)$/, "ます$1"],
    [/ました([ねよ]?[。？！]?)$/, "たいと思いました$1"],
    [/ませんでした([ねよ]?[。？！]?)$/, "ました$1"],
    [/ませんでした([ねよ]?[。？！]?)$/, "ません$1"],
    [/ませんでした([ねよ]?[。？！]?)$/, "ていませんでした$1"],
    [/ます([ねよ]?[。？！]?)$/, "ません$1"],
    [/ます([ねよ]?[。？！]?)$/, "ました$1"],
    [/ます([ねよ]?[。？！]?)$/, "たいです$1"],
    [/ます([ねよ]?[。？！]?)$/, "ましょうか？"],
    [/ません([ねよ]?[。？！]?)$/, "ます$1"],
    [/ません([ねよ]?[。？！]?)$/, "ませんでした$1"],
    [/ません([ねよ]?[。？！]?)$/, "ますか？"],
    [/ましたか([。？！]?)$/, "ませんか$1"],
    [/ましたか([。？！]?)$/, "ませんでしたか$1"],
    [/ますか([。？！]?)$/, "ましたか$1"],
    [/ますか([。？！]?)$/, "ませんか$1"],
    [/ますか([。？！]?)$/, "たいですか$1"],
    [/ませんか([。？！]?)$/, "ましょうか$1"],
    [/ませんか([。？！]?)$/, "ましたか$1"],
    [/ませんか([。？！]?)$/, "ますか$1"],
    [/ましょうか([。？！]?)$/, "ませんか$1"],
    [/ましょうか([。？！]?)$/, "ましたか$1"],
    [/ましょうか([。？！]?)$/, "ましょう$1"],
    [/ましょうか([。？！]?)$/, "たいですか$1"],
    [/ましょう([ねよ]?[。？！]?)$/, "ません$1"],
    [/ましょう([ねよ]?[。？！]?)$/, "ました$1"],
    [/ましょう([ねよ]?[。？！]?)$/, "ましょうか？"],
    [/ましょう([ねよ]?[。？！]?)$/, "たいです$1"],
    [/でした([ねよ]?[。？！]?)$/, "ではありませんでした$1"],
    [/でした([ねよ]?[。？！]?)$/, "です$1"],
    [/でした([ねよ]?[。？！]?)$/, "でしょう$1"],
    [/ではありません([ねよ]?[。？！]?)$/, "です$1"],
    [/ではありません([ねよ]?[。？！]?)$/, "でした$1"],
    [/ではありません([ねよ]?[。？！]?)$/, "かもしれません$1"],
    [/でしょう([ねよ]?[。？！]?)$/, "ではないでしょう$1"],
    [/でしょう([ねよ]?[。？！]?)$/, "ではありませんでした$1"],
    [/でしょう([ねよ]?[。？！]?)$/, "かもしれません$1"],
    [/でしょう([ねよ]?[。？！]?)$/, "でしたか？"],
    [/です([ねよ]?[。？！]?)$/, "ではありません$1"],
    [/です([ねよ]?[。？！]?)$/, "でした$1"],
    [/です([ねよ]?[。？！]?)$/, "でしょう$1"],
    [/ですか([。？！]?)$/, "でしたか$1"],
    [/ですか([。？！]?)$/, "ではありませんか$1"],
    [/ですか([。？！]?)$/, "でしょうか$1"],
    [/たいです([ねよ]?[。？！]?)$/, "たくないです$1"],
    [/たいです([ねよ]?[。？！]?)$/, "たかったです$1"],
    [/たくないです([ねよ]?[。？！]?)$/, "たいです$1"],
    [/たくないです([ねよ]?[。？！]?)$/, "たくなかったです$1"],
    [/ください([ねよ]?[。？！]?)$/, "あげます$1"],
    [/ください([ねよ]?[。？！]?)$/, "いりません$1"],
    [/ください([ねよ]?[。？！]?)$/, "ありません$1"],
    [/なさい([。？！]?)$/, "ません$1"],
    [/なさい([。？！]?)$/, "ましたか？"],
    [/なさい([。？！]?)$/, "ませんか？"],
    [/だ([。？！]?)$/, "ではない$1"],
    [/だ([。？！]?)$/, "だった$1"],
    [/だ([。？！]?)$/, "だろう$1"],
    [/た([。？！]?)$/, "なかった$1"],
    [/た([。？！]?)$/, "ていない$1"],
    [/た([。？！]?)$/, "るつもりだ$1"],
    [/ない([。？！]?)$/, "た$1"],
    [/ない([。？！]?)$/, "なかった$1"],
    [/ない([。？！]?)$/, "るはずだ$1"],
    [/といいなあ([。？！]?)$/, "のは無理でしょう$1"],
    [/といいなあ([。？！]?)$/, "つもりはありません$1"],
    [/といいなあ([。？！]?)$/, "わけがありません$1"],
    [/しか([^。]+)ません/, "だけ$1ます"],
    [/という(?!のは)/, "といった"],
    [/のに/, "ので"],
    [/ので/, "のに"],
    [/てくれました/, "てもらいました"],
    [/てもらいました/, "てあげました"],
    [/られました/, "させました"],
    [/させました/, "られました"],
  ];
  for (const [re, rep] of jpMutators) {
    if (re.test(plain)) {
      const m = plain.replace(re, rep);
      if (m !== plain) cands.push(m);
    }
  }
  return pickUniqueOptions(plain, shuffleList(cands), sibJp, 4);
}

function buildMockMutatedVariant(jpWithRuby: string, en: string) {
  const plain = stripRubyStr(jpWithRuby);
  const enStr = String(en || "").trim();
  const flips: Array<[RegExp, string, RegExp, string]> = [
    [/ことができます([。？！]?)$/, "ことができません$1", /\bcan\b/i, "cannot"],
    [/ます([。]?)$/, "ませんか？", /\b(I|We)\s+/i, "Question: "],
    [
      /ました([。]?)$/,
      "ませんでした。",
      /\b(went|ate|drank|bought|studied|worked|watched|read|wrote)\b/i,
      "didn't ",
    ],
    [/です([。]?)$/, "ではありません。", /\bis\b/i, "is not"],
    [/てはいけません([。]?)$/, "てもいいです。", /\bmust not\b/i, "may / it is okay to"],
    [
      /なければなりません([。]?)$/,
      "なくてもいいです。",
      /\bmust\b|\bhave to\b/i,
      "don't have to",
    ],
  ];
  for (const [jpRe, jpRep, enRe, enRep] of flips) {
    if (jpRe.test(plain) && enRe.test(enStr)) {
      const newJp = jpWithRuby.replace(jpRe, jpRep);
      if (newJp !== jpWithRuby) {
        let newEn = enStr.replace(enRe, enRep);
        if (enRep === "didn't ") {
          const m = enStr.match(enRe);
          const base = m && MOCK_EN_PAST_TO_BASE[m[1].toLowerCase()];
          if (base) newEn = enStr.replace(enRe, `didn't ${base}`);
          else continue;
        } else if (enRep === "Question: ") {
          newEn = `Question: ${capMockClause(enStr)}?`;
        }
        return { jp: newJp, en: newEn };
      }
    }
  }
  return null;
}

function injectMockGrammarError(
  jpWithRuby: string
): { brokenPlain: string; correctPlain: string; explanation: string } | null {
  const plain = stripRubyStr(jpWithRuby);
  if (/しか([^。]+?)(?:ません|ありません|書けません|できません|いません)/.test(plain)) {
    const broken = plain.replace(
      /しか([^。]+?)(?:ません|ありません|書けません|できません|いません)/,
      (_, mid) => `しか${mid}ます`
    );
    if (broken !== plain) {
      return {
        brokenPlain: broken,
        correctPlain: plain,
        explanation: "「しか」must always end with a negative verb (しか〜ません).",
      };
    }
  }
  const simpleTraps: Array<[RegExp, string, string]> = [
    [/([いきしちにひみり])てはいけません/, "$1ていけません", "Prohibition requires 「は」: 「〜てはいけません」."],
    [/つもりです/, "つもりだです", "Never put 「だ」 between 「つもり」 and 「です」."],
    [/はずです/, "はずがです", "Do not insert 「が」 between 「はず」 and 「です」."],
    [/やすいです/, "やすいだです", "Never attach 「だ」 after an い-adjective before 「です」."],
    [/にくいです/, "にくいだです", "Never attach 「だ」 after an い-adjective before 「です」."],
    [/たら([、。])/, "たれば$1", "「たれば」 is ungrammatical — use 「〜たら」 or 「〜ば」."],
    [/って([、。きいおし])/, "いて$1", "Check て-form sound change (って vs いて)."],
    [/ました([。？！]?)$/, "ますた$1", "Past polite form is 「〜ました」, never 「〜ますた」."],
    [/ます([。？！]?)$/, "ますだ$1", "Never attach 「だ」 after polite 「〜ます」."],
    [/です([。？！]?)$/, "ですだ$1", "Never attach 「だ」 after 「です」."],
  ];
  for (const [re, rep, note] of simpleTraps) {
    if (re.test(plain)) {
      const broken = plain.replace(re, rep);
      if (broken !== plain) {
        return { brokenPlain: broken, correctPlain: plain, explanation: note };
      }
    }
  }
  return null;
}

function ruleToTenMockQuestions(
  rule: EnrichedGrammarRule,
  allRules: EnrichedGrammarRule[]
): MockGrammarQuestion[] {
  const cleanPattern = formatCleanPattern(rule.pattern);
  const special = MOCK_SPECIAL_PROMPTS[rule.id];
  const quizOpts = special
    ? [special.correctOpt, ...special.wrongOpts]
    : Array.isArray(rule.quiz?.options) && rule.quiz.options.length > 0
    ? rule.quiz.options
    : [cleanPattern];
  const safeCorrectIdx = special
    ? 0
    : rule.quiz?.correctIndex >= 0 && rule.quiz.correctIndex < quizOpts.length
    ? rule.quiz.correctIndex
    : 0;
  const correctOpt = quizOpts[safeCorrectIdx];
  const wrongOpts = quizOpts.filter((_, i) => i !== safeCorrectIdx);

  const basePrompt = special ? special.prompt : rule.quiz.prompt;
  const basePromptEn = special ? special.promptEn : rule.quiz.promptEn;

  const ex0 = rule.examples?.[0] || {
    jp: basePrompt,
    romaji: rule.romaji,
    en: basePromptEn,
  };
  const ex1 = rule.examples?.[1] || ex0;

  const crossMatched: Array<{ jp: string; romaji: string; en: string }> = [];
  for (const o of allRules) {
    if (o.id === rule.id) continue;
    for (const ex of o.examples || []) {
      const p = toPlainJp(ex.jp);
      if (
        correctOpt.length >= 2 &&
        ex.jp.includes(correctOpt) &&
        toPlainJp(ex0.jp) !== p &&
        toPlainJp(ex1.jp) !== p
      ) {
        crossMatched.push(ex);
      }
    }
  }
  const completedBase = {
    jp: replaceBlankStr(basePrompt, correctOpt),
    en: basePromptEn,
    romaji: rule.romaji,
  };
  const mutatedVariant =
    buildMockMutatedVariant(completedBase.jp, completedBase.en) ||
    buildMockMutatedVariant(ex0.jp, ex0.en);
  const sentenceThree = crossMatched[0] || mutatedVariant || completedBase;

  const sameCat = shuffleList(
    allRules.filter((o) => o.id !== rule.id && o.category === rule.category)
  );
  const sameLvl = shuffleList(
    allRules.filter(
      (o) => o.id !== rule.id && o.level === rule.level && o.category !== rule.category
    )
  );
  const siblings = [...sameCat, ...sameLvl];
  const sibEn = siblings
    .flatMap((o) => [o.examples?.[0]?.en, o.examples?.[1]?.en, o.quiz?.promptEn])
    .filter(Boolean);
  const sibJp = siblings
    .flatMap((o) => [toPlainJp(o.examples?.[0]?.jp || ""), toPlainJp(o.examples?.[1]?.jp || "")])
    .filter(Boolean);

  const s0 = extractMockRuleSlots(ex0.jp, correctOpt, wrongOpts);
  const s1 = extractMockRuleSlots(ex1.jp, correctOpt, wrongOpts);
  const s3 = extractMockRuleSlots(sentenceThree.jp, correctOpt, wrongOpts);
  const extraSentences = [
    ...(rule.examples || []).slice(2),
    ...(rule.exercises || []).slice(0, 6),
  ];
  const extraSlots = extraSentences.flatMap((ex) =>
    extractMockRuleSlots(ex.jp, correctOpt, wrongOpts)
  );
  const basePromptSplit = splitPromptAroundBlank(basePrompt, correctOpt);
  const fallbackSlot: MockRuleSlot = {
    beforeRuby: basePromptSplit.before,
    afterRuby: basePromptSplit.after,
    answer: correctOpt,
    kind: "rule",
    priority: 1,
    needsContext: true,
    blankWrongs: wrongOpts.filter((x) => x !== correctOpt),
    errorWrongs: wrongOpts.filter((x) => x !== correctOpt),
    fullPlain: `${toPlainJp(basePromptSplit.before)}${correctOpt}${toPlainJp(basePromptSplit.after)}`,
  };
  const allSlots = [...s0, ...s1, ...s3, ...extraSlots, fallbackSlot];
  const slotA = s0[0] || s1[0] || extraSlots[0] || fallbackSlot;
  const slotB =
    s1.find((s) => s.kind !== slotA.kind || s.answer !== slotA.answer) ||
    s1[0] ||
    extraSlots.find((s) => s.kind !== slotA.kind || s.answer !== slotA.answer) ||
    s0[1] ||
    slotA;
  const slotC =
    s3.find(
      (s) => s.fullPlain !== slotA.fullPlain || s.answer !== slotA.answer
    ) ||
    allSlots.find(
      (s) =>
        (s.beforeRuby !== slotA.beforeRuby || s.answer !== slotA.answer) &&
        (s.beforeRuby !== slotB.beforeRuby || s.answer !== slotB.answer)
    ) ||
    s0[1] ||
    s1[1] ||
    slotA;
  const slotErr =
    allSlots.find((s) => s.errorWrongs.length >= 2 && s.kind !== "copula") ||
    allSlots.find((s) => s.errorWrongs.length >= 2) ||
    slotA;

  const baseWhy = {
    ruleTitle: cleanPattern,
    rulePattern: rule.kana,
    summaryEn: rule.quiz?.explanation || rule.explanation,
    summaryUr: rule.explanationUr || "",
    wrongReasons: [],
  };

  const out: MockGrammarQuestion[] = [];

  // 1. Fill in the Blanks #1 (Official rule prompt)
  {
    const sp = splitPromptAroundBlank(basePrompt, correctOpt);
    const mc = pickUniqueOptions(correctOpt, wrongOpts, MOCK_PARTICLE_POOL, 4);
    const showMeaningClue = wrongOpts.some((w) => w.length >= 2);
    out.push({
      id: `cr-${rule.id}-1-blank`,
      kind: "particle",
      level: rule.level,
      ruleKey: rule.id,
      romaji: rule.romaji,
      en: showMeaningClue ? basePromptEn : "",
      ur: showMeaningClue ? rule.meaningUr || "" : "",
      fullJpSpeech: `${toPlainJp(sp.before)}${correctOpt}${toPlainJp(sp.after)}`,
      beforeRuby: sp.before,
      beforeKana: toPureKana(sp.before),
      afterRuby: sp.after,
      afterKana: toPureKana(sp.after),
      options: mc.options.map((v) => ({ value: v, romaji: "" })),
      correctValue: correctOpt,
      why: baseWhy,
    });
  }

  // 2-4. Fill in the Blanks #2, #3, #4 (Distinct high-difficulty grammar/particle slots)
  [slotA, slotB, slotC].forEach((sl, idx) => {
    const exObj = s0.includes(sl) ? ex0 : s1.includes(sl) ? ex1 : sentenceThree;
    const mc = pickUniqueOptions(sl.answer, sl.blankWrongs, MOCK_PARTICLE_POOL, 4);
    const hideSpoiler = sl.kind === "particle" || sl.kind === "conn";
    out.push({
      id: `cr-${rule.id}-${idx + 2}-slot`,
      kind: "particle",
      level: rule.level,
      ruleKey: rule.id,
      romaji: exObj.romaji || rule.romaji,
      en: hideSpoiler ? "" : exObj.en,
      ur: hideSpoiler ? "" : rule.meaningUr || "",
      fullJpSpeech: sl.fullPlain,
      beforeRuby: sl.beforeRuby,
      beforeKana: toPureKana(sl.beforeRuby),
      afterRuby: sl.afterRuby,
      afterKana: toPureKana(sl.afterRuby),
      options: mc.options.map((v) => ({ value: v, romaji: "" })),
      correctValue: sl.answer,
      why: { ...baseWhy, summaryEn: `${sl.fullPlain} — "${exObj.en}". ${baseWhy.summaryEn}` },
    });
  });

  // 5. Translation #1 (JP -> EN minimal-pair grammar nuances)
  {
    const mc = buildMockEnglishContrast(ex0.en, sibEn);
    out.push({
      id: `cr-${rule.id}-5-tr1`,
      kind: "form",
      level: rule.level,
      ruleKey: rule.id,
      romaji: ex0.romaji || rule.romaji,
      en: ex0.en,
      ur: rule.meaningUr || "",
      fullJpSpeech: toPlainJp(ex0.jp),
      targetForm: "negative",
      targetFormLabel: "Translation (JP → EN)",
      baseRuby: cleanPattern,
      baseKana: rule.kana,
      baseRomaji: rule.romaji,
      baseMeaningEn: "Watch tense, polarity & grammar nuance",
      contextBeforeRuby: ex0.jp,
      contextBeforeKana: toPureKana(ex0.jp),
      contextAfterRuby: "",
      contextAfterKana: "",
      options: mc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
      correctIndex: mc.correctIndex,
      why: baseWhy,
    });
  }

  // 6. Translation #2 (EN -> JP identical-vocab Japanese grammar traps)
  {
    const mc = buildMockJapaneseContrast(ex1.jp, correctOpt, wrongOpts, sibJp);
    out.push({
      id: `cr-${rule.id}-6-tr2`,
      kind: "form",
      level: rule.level,
      ruleKey: rule.id,
      romaji: ex1.romaji || rule.romaji,
      en: ex1.en,
      ur: rule.meaningUr || "",
      fullJpSpeech: toPlainJp(ex1.jp),
      targetForm: "-tai",
      targetFormLabel: "Translation (EN → JP)",
      baseRuby: cleanPattern,
      baseKana: rule.kana,
      baseRomaji: rule.romaji,
      baseMeaningEn: "Spot the exact Japanese grammar",
      contextBeforeRuby: ex1.en,
      contextBeforeKana: ex1.en,
      contextAfterRuby: "",
      contextAfterKana: "",
      options: mc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
      correctIndex: mc.correctIndex,
      why: baseWhy,
    });
  }

  // 7. Translation #3 (Sentence 3: JP -> EN minimal-pair contrast)
  {
    const mc = buildMockEnglishContrast(sentenceThree.en, sibEn);
    out.push({
      id: `cr-${rule.id}-7-tr3`,
      kind: "form",
      level: rule.level,
      ruleKey: rule.id,
      romaji: sentenceThree.romaji || rule.romaji,
      en: sentenceThree.en,
      ur: rule.meaningUr || "",
      fullJpSpeech: toPlainJp(sentenceThree.jp),
      targetForm: "past",
      targetFormLabel: "Translation (JP → EN)",
      baseRuby: cleanPattern,
      baseKana: rule.kana,
      baseRomaji: rule.romaji,
      baseMeaningEn: "Distinguish the exact meaning",
      contextBeforeRuby: sentenceThree.jp,
      contextBeforeKana: toPureKana(sentenceThree.jp),
      contextAfterRuby: "",
      contextAfterKana: "",
      options: mc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
      correctIndex: mc.correctIndex,
      why: baseWhy,
    });
  }

  // 8. Sentence Correction #1 (Choose ONLY grammatically correct sentence — no English giveaway)
  {
    const good = stripRubyStr(replaceBlankStr(basePrompt, correctOpt));
    const bads = wrongOpts.map((w) => stripRubyStr(replaceBlankStr(basePrompt, w)));
    const mc = pickUniqueOptions(good, bads, sibJp, 4);
    out.push({
      id: `cr-${rule.id}-8-cor1`,
      kind: "form",
      level: rule.level,
      ruleKey: rule.id,
      romaji: rule.romaji,
      en: basePromptEn,
      ur: rule.meaningUr || "",
      fullJpSpeech: good,
      targetForm: "te-form",
      targetFormLabel: "Sentence Correction",
      baseRuby: cleanPattern,
      baseKana: rule.kana,
      baseRomaji: rule.romaji,
      baseMeaningEn: "Pick the ONLY grammatically correct Japanese sentence",
      contextBeforeRuby: `Check grammar (${rule.level} · ${cleanPattern})`,
      contextBeforeKana: `Check grammar (${rule.level} · ${cleanPattern})`,
      contextAfterRuby: "",
      contextAfterKana: "",
      options: mc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
      correctIndex: mc.correctIndex,
      why: baseWhy,
    });
  }

  // 9. Sentence Correction #2 (Hard Error Verification: pick the ONE sentence with a grammar error)
  {
    const injected = injectMockGrammarError(s1.length > 0 ? ex1.jp : ex0.jp);
    if (injected) {
      const validSet = [
        stripRubyStr(completedBase.jp),
        stripRubyStr(ex0.jp),
        stripRubyStr(ex1.jp),
        ...sibJp,
      ].filter((s) => s && s !== injected.correctPlain);
      const mc = pickUniqueOptions(injected.brokenPlain, validSet, sibJp, 4);
      out.push({
        id: `cr-${rule.id}-9-err1`,
        kind: "form",
        level: rule.level,
        ruleKey: rule.id,
        romaji: rule.romaji,
        en: injected.explanation,
        ur: rule.meaningUr || "",
        fullJpSpeech: injected.correctPlain,
        targetForm: "negative",
        targetFormLabel: "Sentence Correction · Spot Error",
        baseRuby: cleanPattern,
        baseKana: rule.kana,
        baseRomaji: rule.romaji,
        baseMeaningEn: "Three sentences are valid. Pick the ONE with a grammar error",
        contextBeforeRuby: "Which sentence contains a grammar mistake?",
        contextBeforeKana: "Which sentence contains a grammar mistake?",
        contextAfterRuby: "",
        contextAfterKana: "",
        options: mc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
        correctIndex: mc.correctIndex,
        why: {
          ...baseWhy,
          summaryEn: `Error: 「${injected.brokenPlain}」 → Correct: 「${injected.correctPlain}」. ${injected.explanation}`,
        },
      });
    } else {
      const sp = splitPromptAroundBlank(basePrompt, correctOpt);
      const shuffledWrongs = shuffleList(wrongOpts.filter((w) => w !== correctOpt));
      const wrongTok = shuffledWrongs[0] || "？";
      const fixMc = pickUniqueOptions(
        correctOpt,
        shuffledWrongs.slice(1),
        MOCK_PARTICLE_POOL.filter((p) => p !== wrongTok),
        3
      );
      out.push({
        id: `cr-${rule.id}-9-err1`,
        kind: "error",
        level: rule.level,
        ruleKey: rule.id,
        romaji: rule.romaji,
        en: basePromptEn,
        ur: rule.meaningUr || "",
        fullJpSpeech: `${toPlainJp(sp.before)}${correctOpt}${toPlainJp(sp.after)}`,
        segments: [
          ...(sp.before
            ? [{ id: "seg-pre", jpRuby: sp.before, kana: toPureKana(sp.before), romaji: "" }]
            : []),
          { id: "seg-wrong", jpRuby: wrongTok, kana: wrongTok, romaji: "" },
          ...(sp.after
            ? [{ id: "seg-post", jpRuby: sp.after, kana: toPureKana(sp.after), romaji: "" }]
            : []),
        ],
        wrongSegmentId: "seg-wrong",
        fixOptions: fixMc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
        correctFixIndex: fixMc.correctIndex,
        why: baseWhy,
      });
    }
  }

  // 10. Sentence Correction #3 (Interactive Error Spot — excludes broken token from fix options)
  {
    const errWrongs = shuffleList(
      slotErr.errorWrongs.filter((w) => w && w !== slotErr.answer)
    );
    const wrongTok =
      errWrongs[0] || MOCK_PARTICLE_POOL.find((p) => p !== slotErr.answer) || "？";
    const exObj = s0.includes(slotErr) ? ex0 : s1.includes(slotErr) ? ex1 : sentenceThree;
    const cleanFixPool = [...slotErr.blankWrongs, ...errWrongs.slice(1)].filter(
      (w) => w !== wrongTok && w !== slotErr.answer
    );
    const fixMc = pickUniqueOptions(
      slotErr.answer,
      cleanFixPool,
      MOCK_PARTICLE_POOL.filter((p) => p !== wrongTok),
      3
    );
    out.push({
      id: `cr-${rule.id}-10-err2`,
      kind: "error",
      level: rule.level,
      ruleKey: rule.id,
      romaji: exObj.romaji || rule.romaji,
      en: exObj.en,
      ur: rule.meaningUr || "",
      fullJpSpeech: slotErr.fullPlain,
      segments: [
        ...(slotErr.beforeRuby
          ? [
              {
                id: "seg-pre2",
                jpRuby: slotErr.beforeRuby,
                kana: toPureKana(slotErr.beforeRuby),
                romaji: "",
              },
            ]
          : []),
        { id: "seg-wrong2", jpRuby: wrongTok, kana: wrongTok, romaji: "" },
        ...(slotErr.afterRuby
          ? [
              {
                id: "seg-post2",
                jpRuby: slotErr.afterRuby,
                kana: toPureKana(slotErr.afterRuby),
                romaji: "",
              },
            ]
          : []),
      ],
      wrongSegmentId: "seg-wrong2",
      fixOptions: fixMc.options.map((v) => ({ jpRuby: v, kana: v, romaji: "" })),
      correctFixIndex: fixMc.correctIndex,
      why: baseWhy,
    });
  }

  return shuffleList(out);
}

function buildInitialQueue(
  mode: MockTestMode,
  levelFilter: LevelFilterScope,
  targetCount: number,
  customRuleIds: string[] = []
): QueueEntry[] {
  if (levelFilter === "CUSTOM") {
    const selectedSet = new Set(customRuleIds);
    const chosenRules = ALL_GRAMMAR_RULES.filter((r) => selectedSet.has(r.id));
    if (chosenRules.length === 0) return [];
    const customQuestions = chosenRules.flatMap((rule) => {
      const ten = ruleToTenMockQuestions(rule, ALL_GRAMMAR_RULES);
      if (mode === "mixed") return ten;
      const byMode = ten.filter((q) => q.kind === mode);
      return byMode.length > 0 ? byMode : ten;
    });
    return shuffleList(customQuestions).map((question, idx) => ({
      instanceId: `custom-${Date.now()}-${idx}-${question.id}`,
      question,
      isRetest: false,
    }));
  }

  const pool = MOCK_GRAMMAR_QUESTIONS.filter((q) => {
    const modeOk = mode === "mixed" || q.kind === mode;
    const lvlOk = levelFilter === "ALL" || q.level === levelFilter;
    return modeOk && lvlOk;
  });

  // Pick 1 random starter sentence per ruleKey so sibling variants remain unseen for mistake retesting
  const byRule = new Map<string, MockGrammarQuestion[]>();
  for (const q of pool) {
    const arr = byRule.get(q.ruleKey) || [];
    arr.push(q);
    byRule.set(q.ruleKey, arr);
  }

  const starters: MockGrammarQuestion[] = [];
  for (const group of byRule.values()) {
    const picked = group[Math.floor(Math.random() * group.length)];
    starters.push(picked);
  }

  let ordered = shuffleList(starters);

  // If user requested more questions than unique ruleKeys in a single-mode filter, draw extra distinct variants
  if (ordered.length < targetCount) {
    const usedIds = new Set(ordered.map((q) => q.id));
    const extras = shuffleList(pool.filter((q) => !usedIds.has(q.id)));
    ordered = [...ordered, ...extras];
  }

  const sliced = ordered.slice(0, Math.min(targetCount, ordered.length));
  return sliced.map((question, idx) => ({
    instanceId: `init-${idx}-${question.id}`,
    question,
    isRetest: false,
  }));
}

export function GrammarMockTestStudio({
  showFurigana,
  showRomaji,
  explanationLang,
}: GrammarMockTestStudioProps) {
  // Persisted quiz config & lifetime stats
  const [initialSavedMock] = useState(() => loadMockTestProgress());
  const [mode, setMode] = useState<MockTestMode>(initialSavedMock.mode);
  const [levelFilter, setLevelFilter] = useState<LevelFilterScope>(
    initialSavedMock.levelFilter
  );
  const [questionLimit, setQuestionLimit] = useState<8 | 12 | 18>(
    initialSavedMock.questionLimit
  );
  const [customRuleIds, setCustomRuleIds] = useState<string[]>(
    initialSavedMock.customRuleIds
  );
  const [lifetimeStats, setLifetimeStats] = useState({
    completedSessions: initialSavedMock.completedSessions,
    totalAnswered: initialSavedMock.totalAnswered,
    totalCorrect: initialSavedMock.totalCorrect,
    bestScorePct: initialSavedMock.bestScorePct,
    lastScorePct: initialSavedMock.lastScorePct,
  });
  const [rulePickerOpen, setRulePickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerLevelTab, setPickerLevelTab] = useState<"ALL" | "N5" | "N4">("ALL");
  const [draftCustomIds, setDraftCustomIds] = useState<string[]>([]);
  const [pickerHighlightTop, setPickerHighlightTop] = useState(false);
  const pickerListRef = useRef<HTMLDivElement>(null);

  // Live visibility controls (Romaji, Kana/Kanji, English/Urdu meaning)
  const [showRomajiLocal, setShowRomajiLocal] = useState<boolean>(showRomaji);
  const [scriptMode, setScriptMode] = useState<MockScriptMode>(
    showFurigana ? "furigana" : "kanji"
  );
  const [showJpScript, setShowJpScript] = useState<boolean>(true);
  const [showMeaning, setShowMeaning] = useState<boolean>(true);
  const [meaningLang, setMeaningLang] = useState<MockMeaningLang>(
    explanationLang === "ur" ? "ur" : explanationLang === "en" ? "en" : "both"
  );

  // Session state
  const [sessionNum, setSessionNum] = useState(1);
  const [queue, setQueue] = useState<QueueEntry[]>(() =>
    buildInitialQueue(
      initialSavedMock.mode,
      initialSavedMock.levelFilter,
      initialSavedMock.questionLimit,
      initialSavedMock.customRuleIds
    )
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [evaluation, setEvaluation] = useState<ActiveEvaluation | null>(null);
  const [whyExpanded, setWhyExpanded] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    try {
      const payload: StoredMockTestProgress = {
        mode,
        levelFilter,
        questionLimit,
        customRuleIds,
        completedSessions: lifetimeStats.completedSessions,
        totalAnswered: lifetimeStats.totalAnswered,
        totalCorrect: lifetimeStats.totalCorrect,
        bestScorePct: lifetimeStats.bestScorePct,
        lastScorePct: lifetimeStats.lastScorePct,
      };
      localStorage.setItem(MOCK_TEST_PROGRESS_KEY, JSON.stringify(payload));
      scheduleProgressIdbSync();
    } catch {
      // ignore storage quota errors
    }
  }, [mode, levelFilter, questionLimit, customRuleIds, lifetimeStats]);

  useEffect(() => {
    const onRestored = () => {
      const restored = loadMockTestProgress();
      setMode(restored.mode);
      setLevelFilter(restored.levelFilter);
      setQuestionLimit(restored.questionLimit);
      setCustomRuleIds(restored.customRuleIds);
      setLifetimeStats({
        completedSessions: restored.completedSessions,
        totalAnswered: restored.totalAnswered,
        totalCorrect: restored.totalCorrect,
        bestScorePct: restored.bestScorePct,
        lastScorePct: restored.lastScorePct,
      });
    };
    window.addEventListener("nihongo-web-progress-restored", onRestored);
    return () => {
      window.removeEventListener("nihongo-web-progress-restored", onRestored);
    };
  }, []);

  // Mode-specific interaction states
  const [selectedParticle, setSelectedParticle] = useState<string | null>(null);
  const [selectedFormIdx, setSelectedFormIdx] = useState<number | null>(null);
  const [shuffledChunks, setShuffledChunks] = useState<OrderChunk[]>([]);
  const [placedChunkIds, setPlacedChunkIds] = useState<string[]>([]);
  const [selectedErrorSegId, setSelectedErrorSegId] = useState<string | null>(null);
  const [selectedFixIdx, setSelectedFixIdx] = useState<number | null>(null);

  const isCompleted = currentIdx >= queue.length && queue.length > 0;
  const activeEntry = !isCompleted ? queue[currentIdx] : null;
  const activeQuestion = activeEntry?.question ?? null;

  useEffect(() => {
    setShowRomajiLocal(showRomaji);
  }, [showRomaji]);

  useEffect(() => {
    setScriptMode(showFurigana ? "furigana" : "kanji");
  }, [showFurigana]);

  useEffect(() => {
    if (explanationLang === "ur") setMeaningLang("ur");
    else if (explanationLang === "en") setMeaningLang("en");
    else setMeaningLang("both");
  }, [explanationLang]);

  useEffect(() => {
    return () => stopJapaneseSpeech();
  }, []);

  const resetInteractionState = useCallback((q: MockGrammarQuestion | null) => {
    setEvaluation(null);
    setWhyExpanded(true);
    setSelectedParticle(null);
    setSelectedFormIdx(null);
    setPlacedChunkIds([]);
    setSelectedErrorSegId(null);
    setSelectedFixIdx(null);
    if (q && q.kind === "order") {
      setShuffledChunks(buildShuffledChunks(q));
    } else {
      setShuffledChunks([]);
    }
  }, []);

  // Initialize shuffled chunks whenever activeQuestion changes
  useEffect(() => {
    if (activeQuestion && activeQuestion.kind === "order") {
      setShuffledChunks(buildShuffledChunks(activeQuestion));
    }
  }, [activeEntry?.instanceId, activeQuestion]);

  const startSession = useCallback(
    (
      nextMode: MockTestMode = mode,
      nextLevel: LevelFilterScope = levelFilter,
      nextLimit: 8 | 12 | 18 = questionLimit,
      customQueue?: QueueEntry[],
      nextCustomIds: string[] = customRuleIds
    ) => {
      stopJapaneseSpeech();
      const nextQ =
        customQueue ?? buildInitialQueue(nextMode, nextLevel, nextLimit, nextCustomIds);
      setQueue(nextQ);
      setCurrentIdx(0);
      setSeenIds(new Set());
      setRecords([]);
      setSessionNum((s) => s + 1);
      resetInteractionState(nextQ[0]?.question ?? null);
    },
    [mode, levelFilter, questionLimit, customRuleIds, resetInteractionState]
  );

  const handleChangeMode = (nextMode: MockTestMode) => {
    setMode(nextMode);
    if (levelFilter === "CUSTOM") {
      setLevelFilter("ALL");
      startSession(nextMode, "ALL", questionLimit);
      return;
    }
    startSession(nextMode, levelFilter, questionLimit);
  };

  const handleChangeLevel = (nextLevel: LevelFilterScope) => {
    if (nextLevel === "CUSTOM") {
      setDraftCustomIds(customRuleIds);
      setPickerSearch("");
      setRulePickerOpen(true);
      return;
    }
    setLevelFilter(nextLevel);
    startSession(mode, nextLevel, questionLimit);
  };

  const handleChangeLimit = (nextLimit: 8 | 12 | 18) => {
    setQuestionLimit(nextLimit);
    startSession(mode, levelFilter, nextLimit);
  };

  const filteredPickerRules = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return ALL_GRAMMAR_RULES.filter((rule) => {
      if (pickerLevelTab !== "ALL" && rule.level !== pickerLevelTab) return false;
      if (!q) return true;
      return (
        rule.pattern.toLowerCase().includes(q) ||
        rule.kana.toLowerCase().includes(q) ||
        rule.romaji.toLowerCase().includes(q) ||
        rule.meaning.toLowerCase().includes(q) ||
        (rule.meaningUr && rule.meaningUr.toLowerCase().includes(q)) ||
        rule.category.toLowerCase().includes(q)
      );
    });
  }, [pickerSearch, pickerLevelTab]);

  const applyCustomRulesQuiz = () => {
    if (draftCustomIds.length === 0) return;
    setCustomRuleIds(draftCustomIds);
    setLevelFilter("CUSTOM");
    setRulePickerOpen(false);
    startSession(mode, "CUSTOM", questionLimit, undefined, draftCustomIds);
  };

  const handlePickerSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pickerListRef.current) {
      pickerListRef.current.scrollTo({ top: 0, behavior: "smooth" });
      pickerListRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    setPickerHighlightTop(true);
    window.setTimeout(() => setPickerHighlightTop(false), 1100);
  };

  // Render helper respecting scriptMode (furigana | kanji | kana)
  const renderJp = (rubyStr: string, kanaStr: string, className = "") => {
    if (!showJpScript) {
      return (
        <span className={`italic text-[var(--lj-muted)] text-sm ${className}`}>
          [JP hidden — use Audio or Meaning]
        </span>
      );
    }
    if (scriptMode === "kana") {
      return <span className={`font-[var(--font-jp)] jp-scaled ${className}`}>{kanaStr}</span>;
    }
    return (
      <RubyText
        text={rubyStr}
        showFurigana={scriptMode === "furigana"}
        className={className}
      />
    );
  };

  // Core evaluation & adaptive mistake re-test scheduler
  const finalizeAnswer = (
    question: MockGrammarQuestion,
    isRetestEntry: boolean,
    isCorrect: boolean,
    userSummary: string,
    correctSummary: string
  ) => {
    const nextSeen = new Set(seenIds);
    nextSeen.add(question.id);
    setSeenIds(nextSeen);

    let retestScheduled = false;

    if (!isCorrect && levelFilter !== "CUSTOM") {
      // Find a DIFFERENT unseen sentence sharing the same ruleKey within the active level scope
      const candidates = MOCK_GRAMMAR_QUESTIONS.filter(
        (candidate) =>
          candidate.ruleKey === question.ruleKey &&
          (levelFilter === "ALL" || candidate.level === levelFilter) &&
          candidate.id !== question.id &&
          !nextSeen.has(candidate.id) &&
          !queue.slice(currentIdx + 1).some((entry) => entry.question.id === candidate.id)
      );

      // Prefer same mode if multiple exist, otherwise any unseen variant for this rule
      const sameModeCandidate = candidates.find((c) => c.kind === question.kind);
      const picked =
        sameModeCandidate ||
        (candidates.length > 0
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : null);

      if (picked) {
        retestScheduled = true;
        const insertOffset = Math.min(queue.length, currentIdx + 3);
        const retestEntry: QueueEntry = {
          instanceId: `retest-${sessionNum}-${currentIdx}-${picked.id}`,
          question: picked,
          isRetest: true,
          retestSourceRule: question.why.ruleTitle,
        };
        setQueue((prev) => {
          const copy = [...prev];
          copy.splice(insertOffset, 0, retestEntry);
          return copy;
        });
      }
    }

    setEvaluation({
      isCorrect,
      userAnswerSummary: userSummary,
      correctAnswerSummary: correctSummary,
      retestScheduled,
    });

    setRecords((prev) => [
      ...prev,
      {
        questionId: question.id,
        kind: question.kind,
        ruleKey: question.ruleKey,
        ruleTitle: question.why.ruleTitle,
        isCorrect,
        isRetest: isRetestEntry,
        retestScheduled,
      },
    ]);

    setLifetimeStats((prev) => ({
      ...prev,
      totalAnswered: prev.totalAnswered + 1,
      totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    }));
  };

  // Mode 1: Particle submission
  const handleSelectParticle = (q: ParticleFillQuestion, particleVal: string) => {
    if (evaluation) return;
    setSelectedParticle(particleVal);
    const chosen = q.options.find((o) => o.value === particleVal);
    const correct = q.options.find((o) => o.value === q.correctValue);
    finalizeAnswer(
      q,
      Boolean(activeEntry?.isRetest),
      particleVal === q.correctValue,
      `${chosen?.value || particleVal} (${chosen?.romaji || ""})`,
      `${correct?.value || q.correctValue} (${correct?.romaji || ""})`
    );
  };

  // Mode 2: Form Change submission
  const handleSelectFormOption = (q: FormChangeQuestion, idx: number) => {
    if (evaluation) return;
    setSelectedFormIdx(idx);
    const chosen = q.options[idx];
    const correct = q.options[q.correctIndex];
    finalizeAnswer(
      q,
      Boolean(activeEntry?.isRetest),
      idx === q.correctIndex,
      `${chosen.kana} (${chosen.romaji})`,
      `${correct.kana} (${correct.romaji})`
    );
  };

  // Mode 3: Sentence Order submission
  const handleSubmitOrder = (q: SentenceOrderQuestion) => {
    if (evaluation || placedChunkIds.length !== q.chunks.length) return;
    const isCorrect = q.validOrders.some(
      (valid) =>
        valid.length === placedChunkIds.length &&
        valid.every((id, i) => id === placedChunkIds[i])
    );
    const chunkMap = new Map(q.chunks.map((c) => [c.id, c]));
    const userStr = placedChunkIds.map((id) => chunkMap.get(id)?.kana || "").join(" ");
    const correctStr = (q.validOrders[0] || [])
      .map((id) => chunkMap.get(id)?.kana || "")
      .join(" ");

    finalizeAnswer(q, Boolean(activeEntry?.isRetest), isCorrect, userStr, correctStr);
  };

  // Mode 4: Error Spot submission
  const handleSubmitErrorFix = (q: ErrorSpotQuestion) => {
    if (evaluation || !selectedErrorSegId || selectedFixIdx === null) return;
    const isCorrect =
      selectedErrorSegId === q.wrongSegmentId && selectedFixIdx === q.correctFixIndex;
    const pickedSeg = q.segments.find((s) => s.id === selectedErrorSegId);
    const wrongSeg = q.segments.find((s) => s.id === q.wrongSegmentId);
    const pickedFix = q.fixOptions[selectedFixIdx];
    const rightFix = q.fixOptions[q.correctFixIndex];

    finalizeAnswer(
      q,
      Boolean(activeEntry?.isRetest),
      isCorrect,
      `${pickedSeg?.kana || ""} → ${pickedFix?.kana || ""}`,
      `${wrongSeg?.kana || ""} → ${rightFix?.kana || ""}`
    );
  };

  const handleNext = () => {
    stopJapaneseSpeech();
    setIsSpeaking(false);
    const nextIdx = currentIdx + 1;
    if (nextIdx >= queue.length && records.length > 0) {
      const correctCount = records.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctCount / records.length) * 100);
      setLifetimeStats((prev) => ({
        ...prev,
        completedSessions: prev.completedSessions + 1,
        bestScorePct: Math.max(prev.bestScorePct, pct),
        lastScorePct: pct,
      }));
    }
    setCurrentIdx(nextIdx);
    const nextQ = queue[nextIdx]?.question ?? null;
    resetInteractionState(nextQ);
  };

  const handleSpeakSentence = (jpText: string) => {
    if (isSpeaking) {
      stopJapaneseSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakJapanese(jpText, undefined, () => setIsSpeaking(false));
  };

  // Stats for Summary Screen
  const summaryStats = useMemo(() => {
    const total = records.length;
    const correct = records.filter((r) => r.isCorrect).length;
    const retests = records.filter((r) => r.isRetest);
    const retestsPassed = retests.filter((r) => r.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const byKind = (["particle", "form", "order", "error"] as MockQuestionKind[]).map(
      (k) => {
        const sub = records.filter((r) => r.kind === k);
        const subCorrect = sub.filter((r) => r.isCorrect).length;
        return {
          kind: k,
          label: KIND_LABELS[k].label,
          jp: KIND_LABELS[k].jp,
          total: sub.length,
          correct: subCorrect,
        };
      }
    );

    const missedRuleKeys = Array.from(
      new Set(records.filter((r) => !r.isCorrect).map((r) => r.ruleKey))
    );

    return {
      total,
      correct,
      accuracy,
      retestsTotal: retests.length,
      retestsPassed,
      byKind,
      missedRuleKeys,
    };
  }, [records]);

  const handlePracticeMissedRules = () => {
    if (summaryStats.missedRuleKeys.length === 0) {
      startSession();
      return;
    }
    const missedPool = MOCK_GRAMMAR_QUESTIONS.filter(
      (q) => summaryStats.missedRuleKeys.includes(q.ruleKey) && !seenIds.has(q.id)
    );
    const fallbackPool =
      missedPool.length > 0
        ? missedPool
        : MOCK_GRAMMAR_QUESTIONS.filter((q) =>
            summaryStats.missedRuleKeys.includes(q.ruleKey)
          );
    const entries: QueueEntry[] = shuffleList(fallbackPool).map((question, i) => ({
      instanceId: `retry-${sessionNum}-${i}-${question.id}`,
      question,
      isRetest: true,
      retestSourceRule: question.why.ruleTitle,
    }));
    startSession(mode, levelFilter, questionLimit, entries);
  };

  const progressPct =
    queue.length > 0
      ? Math.round(
          (Math.min(currentIdx + (evaluation ? 1 : 0), queue.length) / queue.length) * 100
        )
      : 0;

  return (
    <div className="lj-container space-y-5">
      {/* Mode Selector + Visibility Controls Card */}
      <section className="lj-neu-card p-4 sm:p-5 space-y-4">
        {/* Quiz Mode Strip */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lj-muted)]">
                Quiz Modes
              </span>
              {lifetimeStats.totalAnswered > 0 && (
                <span className="text-[11px] font-semibold text-[var(--lj-muted)] tabular-nums">
                  Saved Progress:{" "}
                  <strong className="text-[var(--lj-text)]">
                    {lifetimeStats.completedSessions} tests
                  </strong>
                  {" · "}
                  {Math.round(
                    (lifetimeStats.totalCorrect / lifetimeStats.totalAnswered) * 100
                  )}
                  % avg
                  {lifetimeStats.bestScorePct > 0
                    ? ` · ${lifetimeStats.bestScorePct}% best`
                    : ""}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["ALL", "N5", "N4", "CUSTOM"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleChangeLevel(lvl)}
                  className={`lj-seg-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    levelFilter === lvl ? "is-active" : ""
                  }`}
                >
                  {lvl === "CUSTOM" && <SlidersHorizontal className="h-3 w-3" />}
                  <span>
                    {lvl === "ALL"
                      ? "All (N5+N4)"
                      : lvl === "CUSTOM"
                      ? customRuleIds.length > 0 && levelFilter === "CUSTOM"
                        ? `Customized (${customRuleIds.length})`
                        : "Customized"
                      : lvl}
                  </span>
                </button>
              ))}
              {levelFilter !== "CUSTOM" && (
                <>
                  <span className="mx-1 text-[var(--lj-muted)] opacity-40">|</span>
                  {([8, 12, 18] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => handleChangeLimit(cnt)}
                      className={`lj-seg-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        questionLimit === cnt ? "is-active" : ""
                      }`}
                    >
                      {cnt === 18 ? "Full" : `${cnt} Qs`}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {MODE_OPTIONS.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleChangeMode(m.id)}
                  className={`lj-drawer-card flex flex-col items-start gap-0.5 px-3 py-2.5 text-left cursor-pointer ${
                    active ? "is-active" : ""
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--lj-text)]">
                      {m.label}
                    </span>
                    <span className="font-[var(--font-jp)] text-[10px] font-semibold text-[var(--lj-accent)]">
                      {m.jp}
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--lj-muted)] leading-tight">
                    {m.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Display Visibility Toggles: Romaji, Kana/Kanji, English/Urdu Meaning */}
        <div className="lj-neu-well rounded-[18px] p-3 sm:p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* 1. Romaji Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={showRomajiLocal}
              onClick={() => setShowRomajiLocal((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--lj-text)] cursor-pointer transition-colors hover:border-[var(--lj-accent)]"
            >
              {showRomajiLocal ? (
                <Eye className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 text-[var(--lj-muted)]" />
              )}
              <span>Romaji: {showRomajiLocal ? "On" : "Off"}</span>
            </button>

            {/* 2. Kana / Kanji Script Selector + Visibility Toggle */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={showJpScript}
                onClick={() => setShowJpScript((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--lj-text)] cursor-pointer hover:border-[var(--lj-accent)]"
                title="Show or hide Japanese Kana/Kanji text"
              >
                {showJpScript ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[var(--lj-muted)]" />
                )}
                <span>Kana/Kanji</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] p-0.5">
                {(
                  [
                    { id: "furigana", label: "漢字+かな" },
                    { id: "kanji", label: "Kanji" },
                    { id: "kana", label: "Kana" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!showJpScript}
                    onClick={() => setScriptMode(opt.id)}
                    className={`lj-seg-btn px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-45 ${
                      scriptMode === opt.id ? "is-active" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. English / Urdu Meaning Toggle + Language Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={showMeaning}
                onClick={() => setShowMeaning((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--lj-text)] cursor-pointer hover:border-[var(--lj-accent)]"
              >
                {showMeaning ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[var(--lj-muted)]" />
                )}
                <span>Meaning: {showMeaning ? "On" : "Off"}</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] p-0.5">
                {(
                  [
                    { id: "en", label: "EN" },
                    { id: "ur", label: "اردو" },
                    { id: "both", label: "EN+UR" },
                  ] as const
                ).map((lng) => (
                  <button
                    key={lng.id}
                    type="button"
                    disabled={!showMeaning}
                    onClick={() => setMeaningLang(lng.id)}
                    className={`lj-seg-btn px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-45 ${
                      meaningLang === lng.id ? "is-active" : ""
                    }`}
                  >
                    {lng.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Progress Bar */}
      {!isCompleted && activeQuestion && (
        <div className="lj-neu-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="font-[var(--font-mono)] text-xs font-bold text-[var(--lj-accent)] tabular-nums shrink-0">
              Q{currentIdx + 1} / {queue.length}
            </span>
            <div className="ns-progress-track flex-1 max-w-md">
              <div
                className="ns-progress-fill-blue"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[var(--lj-muted)] tabular-nums">
              Score:{" "}
              <strong className="text-[var(--lj-text)]">
                {records.filter((r) => r.isCorrect).length}/{records.length}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => startSession()}
              className="lj-tab-btn text-[11px] py-1 px-2.5"
              title="Restart mock test"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Restart</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Question Stage */}
      {!isCompleted && activeQuestion && activeEntry && (
        <section className="lj-neu-card p-5 sm:p-7 space-y-5">
          {/* Card Top Metadata & Audio Button */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-[var(--lj-border)] bg-[var(--lj-inset)] px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase text-[var(--lj-accent)]">
                {activeQuestion.kind === "form" && activeQuestion.id.startsWith("cr-") ? (
                  activeQuestion.targetFormLabel
                ) : (
                  <>
                    {KIND_LABELS[activeQuestion.kind].label} ·{" "}
                    <span className="font-[var(--font-jp)]">
                      {KIND_LABELS[activeQuestion.kind].jp}
                    </span>
                  </>
                )}
              </span>
              <span className="rounded-lg border border-[var(--lj-border)] px-2 py-1 text-[11px] font-bold text-[var(--lj-muted)]">
                JLPT {activeQuestion.level}
              </span>
              {activeEntry.isRetest && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/12 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  <span>Adaptive Re-test · New Sentence</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleSpeakSentence(activeQuestion.fullJpSpeech)}
              className="lj-tab-btn text-xs py-1.5 px-3"
              aria-label="Listen to Japanese sentence"
            >
              <Volume2 className={`h-3.5 w-3.5 ${isSpeaking ? "text-[var(--lj-accent)]" : ""}`} />
              <span>{isSpeaking ? "Speaking..." : "Listen"}</span>
            </button>
          </div>

          {/* ============================================================== */}
          {/* MODE 1: PARTICLE FILL-IN                                        */}
          {/* ============================================================== */}
          {activeQuestion.kind === "particle" && (
            <div className="space-y-5">
              <div className="lj-neu-well rounded-[20px] p-5 sm:p-6 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Fill in the missing particle
                </div>
                <div className="text-xl sm:text-2xl font-medium leading-relaxed text-[var(--lj-text)]">
                  {renderJp(activeQuestion.beforeRuby, activeQuestion.beforeKana)}
                  <span
                    className={`mx-1.5 inline-flex min-w-[3rem] items-center justify-center rounded-xl border-2 px-3 py-0.5 font-[var(--font-jp)] text-lg sm:text-xl font-bold align-middle transition-colors ${
                      evaluation
                        ? evaluation.isCorrect
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "border-dashed border-[var(--lj-accent)] bg-[var(--lj-surface)] text-[var(--lj-accent)]"
                    }`}
                  >
                    {selectedParticle || "___"}
                  </span>
                  {renderJp(activeQuestion.afterRuby, activeQuestion.afterKana)}
                </div>

                {showRomajiLocal && (
                  <div className="text-sm font-medium text-[var(--lj-accent)]">
                    {evaluation
                      ? activeQuestion.romaji
                      : "Select the matching particle chip below"}
                  </div>
                )}

                {showMeaning && activeQuestion.en && (
                  <div className="pt-2 border-t border-[var(--lj-border)] space-y-1">
                    {(meaningLang === "en" || meaningLang === "both") && (
                      <div className="text-sm text-[var(--lj-text)]">
                        {activeQuestion.en}
                      </div>
                    )}
                    {(meaningLang === "ur" || meaningLang === "both") && activeQuestion.ur && (
                      <div
                        dir="rtl"
                        className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                      >
                        {activeQuestion.ur}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div
                className={`grid gap-2.5 ${
                  activeQuestion.options.some((o) => o.value.length > 5)
                    ? "grid-cols-1 sm:grid-cols-2"
                    : activeQuestion.options.length === 4
                    ? "grid-cols-2 sm:grid-cols-4"
                    : "grid-cols-3 sm:grid-cols-6"
                }`}
              >
                {activeQuestion.options.map((opt) => {
                  const isPicked = selectedParticle === opt.value;
                  const isRight = opt.value === activeQuestion.correctValue;
                  let btnState =
                    "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                  if (evaluation) {
                    if (isRight) {
                      btnState =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                    } else if (isPicked && !isRight) {
                      btnState =
                        "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                    } else {
                      btnState = "border-[var(--lj-border)] opacity-55";
                    }
                  }
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => handleSelectParticle(activeQuestion, opt.value)}
                      className={`cursor-pointer rounded-2xl border-2 px-3 py-3.5 text-center transition-all ${btnState}`}
                    >
                      <div className="font-[var(--font-jp)] text-xl font-bold">
                        {opt.value}
                      </div>
                      {showRomajiLocal && (
                        <div className="mt-0.5 text-[11px] font-semibold text-[var(--lj-muted)]">
                          {opt.romaji}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 2: FORM CHANGE (te-form, past, negative, -tai)            */}
          {/* ============================================================== */}
          {activeQuestion.kind === "form" && (
            <div className="space-y-5">
              <div className="lj-neu-well rounded-[20px] p-5 sm:p-6 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--lj-accent)]/12 px-2.5 py-1 text-xs font-bold text-[var(--lj-accent)]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>{activeQuestion.targetFormLabel}</span>
                  </span>

                  <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-3 py-1.5 text-xs">
                    {(!activeQuestion.id.startsWith("cr-") || evaluation) && (
                      <>
                        <span className="text-[var(--lj-muted)] font-semibold">Rule:</span>
                        <span className="font-bold text-[var(--lj-text)]">
                          {renderJp(activeQuestion.baseRuby, activeQuestion.baseKana)}
                        </span>
                        {showRomajiLocal && (
                          <span className="text-[var(--lj-accent)]">
                            ({activeQuestion.baseRomaji})
                          </span>
                        )}
                        <span className="text-[var(--lj-muted)]">—</span>
                      </>
                    )}
                    <span className="text-[var(--lj-muted)]">
                      {activeQuestion.baseMeaningEn}
                    </span>
                  </div>
                </div>

                <div className="text-xl sm:text-2xl font-medium leading-relaxed text-[var(--lj-text)]">
                  {renderJp(
                    activeQuestion.contextBeforeRuby,
                    activeQuestion.contextBeforeKana
                  )}
                  {(activeQuestion.contextAfterRuby || !activeQuestion.id.startsWith("cr-")) && (
                    <>
                      <span
                        className={`mx-1.5 inline-flex min-w-[5rem] items-center justify-center rounded-xl border-2 px-3 py-0.5 font-[var(--font-jp)] text-lg sm:text-xl font-bold align-middle ${
                          evaluation
                            ? evaluation.isCorrect
                              ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            : "border-dashed border-[var(--lj-accent)] bg-[var(--lj-surface)] text-[var(--lj-accent)]"
                        }`}
                      >
                        {selectedFormIdx !== null
                          ? renderJp(
                              activeQuestion.options[selectedFormIdx].jpRuby,
                              activeQuestion.options[selectedFormIdx].kana
                            )
                          : "______"}
                      </span>
                      {renderJp(
                        activeQuestion.contextAfterRuby,
                        activeQuestion.contextAfterKana
                      )}
                    </>
                  )}
                </div>

                {showRomajiLocal && evaluation && (
                  <div className="text-sm font-medium text-[var(--lj-accent)]">
                    {activeQuestion.romaji}
                  </div>
                )}

                {showMeaning && (!activeQuestion.targetFormLabel?.startsWith("Translation") || Boolean(evaluation)) && (
                  <div className="pt-2 border-t border-[var(--lj-border)] space-y-1">
                    {(meaningLang === "en" || meaningLang === "both") && (
                      <div className="text-sm text-[var(--lj-text)]">
                        {activeQuestion.en}
                      </div>
                    )}
                    {(meaningLang === "ur" || meaningLang === "both") && (
                      <div
                        dir="rtl"
                        className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                      >
                        {activeQuestion.ur}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeQuestion.options.map((opt, idx) => {
                  const isPicked = selectedFormIdx === idx;
                  const isRight = idx === activeQuestion.correctIndex;
                  let cls =
                    "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                  if (evaluation) {
                    if (isRight) {
                      cls =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                    } else if (isPicked && !isRight) {
                      cls =
                        "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                    } else {
                      cls = "border-[var(--lj-border)] opacity-55";
                    }
                  }
                  return (
                    <button
                      key={`${opt.kana}-${idx}`}
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => handleSelectFormOption(activeQuestion, idx)}
                      className={`cursor-pointer flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${cls}`}
                    >
                      <span className="text-lg font-bold">
                        {renderJp(opt.jpRuby, opt.kana)}
                      </span>
                      {showRomajiLocal && (
                        <span className="text-xs font-semibold text-[var(--lj-muted)]">
                          {opt.romaji}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 3: SENTENCE ORDER                                          */}
          {/* ============================================================== */}
          {activeQuestion.kind === "order" && (
            <div className="space-y-4">
              <div className="lj-neu-well rounded-[20px] p-5 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Arrange shuffled chunks into valid Japanese word order
                </div>
                <div className="text-sm font-semibold text-[var(--lj-text)]">
                  {activeQuestion.promptEn}
                </div>

                {showMeaning && (meaningLang === "ur" || meaningLang === "both") && (
                  <div
                    dir="rtl"
                    className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                  >
                    {activeQuestion.ur}
                  </div>
                )}

                {/* Sentence Assembly Tray */}
                <div
                  className={`min-h-[68px] rounded-2xl border-2 p-3 flex flex-wrap items-center gap-2 transition-colors ${
                    evaluation
                      ? evaluation.isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/10"
                        : "border-rose-500/60 bg-rose-500/10"
                      : "border-dashed border-[var(--lj-border)] bg-[var(--lj-surface)]"
                  }`}
                >
                  {placedChunkIds.length === 0 ? (
                    <span className="text-xs text-[var(--lj-muted)]">
                      Tap the Japanese word chunks below in order...
                    </span>
                  ) : (
                    placedChunkIds.map((cid, pos) => {
                      const chunk = activeQuestion.chunks.find((c) => c.id === cid);
                      if (!chunk) return null;
                      return (
                        <button
                          key={`${cid}-${pos}`}
                          type="button"
                          disabled={Boolean(evaluation)}
                          onClick={() =>
                            setPlacedChunkIds((prev) =>
                              prev.filter((_, i) => i !== pos)
                            )
                          }
                          className="cursor-pointer rounded-xl border border-[var(--lj-accent)]/45 bg-[var(--lj-accent)]/12 px-3 py-2 text-left transition-transform hover:-translate-y-0.5"
                        >
                          <div className="text-base font-bold text-[var(--lj-text)]">
                            {renderJp(chunk.jpRuby, chunk.kana)}
                          </div>
                          {showRomajiLocal && (
                            <div className="text-[10px] font-semibold text-[var(--lj-accent)]">
                              {chunk.romaji}
                            </div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Shuffled Chunk Bank */}
              <div className="flex flex-wrap items-center gap-2.5">
                {shuffledChunks.map((chunk) => {
                  const isPlaced = placedChunkIds.includes(chunk.id);
                  return (
                    <button
                      key={chunk.id}
                      type="button"
                      disabled={isPlaced || Boolean(evaluation)}
                      onClick={() =>
                        setPlacedChunkIds((prev) => [...prev, chunk.id])
                      }
                      className={`cursor-pointer rounded-xl border-2 px-3.5 py-2.5 text-left transition-all ${
                        isPlaced
                          ? "border-dashed border-[var(--lj-border)] opacity-30 cursor-default"
                          : "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)] hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="text-base font-bold text-[var(--lj-text)]">
                        {renderJp(chunk.jpRuby, chunk.kana)}
                      </div>
                      {showRomajiLocal && (
                        <div className="text-[11px] font-medium text-[var(--lj-muted)]">
                          {chunk.romaji}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {!evaluation && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPlacedChunkIds([])}
                    disabled={placedChunkIds.length === 0}
                    className="lj-tab-btn text-xs py-2 px-3 disabled:opacity-45"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear Order</span>
                  </button>

                  <button
                    type="button"
                    disabled={placedChunkIds.length !== activeQuestion.chunks.length}
                    onClick={() => handleSubmitOrder(activeQuestion)}
                    className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Check className="h-4 w-4" />
                    <span>Check Sentence Order</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 4: ERROR SPOT (Find & Fix 1 Mistake)                       */}
          {/* ============================================================== */}
          {activeQuestion.kind === "error" && (
            <div className="space-y-4">
              <div className="lj-neu-well rounded-[20px] p-5 sm:p-6 space-y-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Step 1 · Tap the part with an intentional grammar or particle mistake
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeQuestion.segments.map((seg) => {
                    const isPicked = selectedErrorSegId === seg.id;
                    const isActualWrong = seg.id === activeQuestion.wrongSegmentId;

                    let segStyle =
                      "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                    if (evaluation) {
                      if (isActualWrong) {
                        segStyle =
                          "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                      } else if (isPicked && !isActualWrong) {
                        segStyle =
                          "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                      }
                    } else if (isPicked) {
                      segStyle =
                        "border-amber-500 bg-amber-500/15 ring-2 ring-amber-400/30";
                    }

                    return (
                      <button
                        key={seg.id}
                        type="button"
                        disabled={Boolean(evaluation)}
                        onClick={() => setSelectedErrorSegId(seg.id)}
                        className={`cursor-pointer rounded-xl border-2 px-3.5 py-2 text-left transition-all ${segStyle}`}
                      >
                        <div className="text-lg sm:text-xl font-bold">
                          {renderJp(seg.jpRuby, seg.kana)}
                        </div>
                        {showRomajiLocal && (
                          <div className="text-[11px] font-medium text-[var(--lj-muted)]">
                            {seg.romaji}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {showMeaning && (
                  <div className="pt-2 border-t border-[var(--lj-border)] space-y-1">
                    {(meaningLang === "en" || meaningLang === "both") && (
                      <div className="text-sm text-[var(--lj-text)]">
                        Intended meaning: {activeQuestion.en}
                      </div>
                    )}
                    {(meaningLang === "ur" || meaningLang === "both") && (
                      <div
                        dir="rtl"
                        className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                      >
                        {activeQuestion.ur}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Step 2: Replacement Fix Choices */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Step 2 · Choose the correct replacement fix
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {activeQuestion.fixOptions.map((fix, idx) => {
                    const isPicked = selectedFixIdx === idx;
                    const isRight = idx === activeQuestion.correctFixIndex;
                    let fixCls =
                      "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                    if (evaluation) {
                      if (isRight) {
                        fixCls =
                          "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                      } else if (isPicked && !isRight) {
                        fixCls =
                          "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                      } else {
                        fixCls = "border-[var(--lj-border)] opacity-55";
                      }
                    } else if (isPicked) {
                      fixCls =
                        "border-[var(--lj-accent)] bg-[var(--lj-accent)]/14 ring-2 ring-[var(--lj-accent)]/25";
                    }

                    return (
                      <button
                        key={`${fix.kana}-${idx}`}
                        type="button"
                        disabled={Boolean(evaluation)}
                        onClick={() => setSelectedFixIdx(idx)}
                        className={`cursor-pointer rounded-xl border-2 px-3.5 py-3 text-left transition-all ${fixCls}`}
                      >
                        <div className="text-base font-bold">
                          {renderJp(fix.jpRuby, fix.kana)}
                        </div>
                        {showRomajiLocal && (
                          <div className="text-[11px] font-medium text-[var(--lj-muted)]">
                            {fix.romaji}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!evaluation && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={!selectedErrorSegId || selectedFixIdx === null}
                    onClick={() => handleSubmitErrorFix(activeQuestion)}
                    className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Check className="h-4 w-4" />
                    <span>Submit Error Fix</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* POST-ANSWER FEEDBACK + "WHY?" EXPLANATION CARD                  */}
          {/* ============================================================== */}
          {evaluation && (
            <div className="space-y-4 pt-2 border-t border-[var(--lj-border)]">
              <div
                className={`rounded-2xl border p-4 space-y-2 ${
                  evaluation.isCorrect
                    ? "border-emerald-500/45 bg-emerald-500/10"
                    : "border-rose-500/45 bg-rose-500/10"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {evaluation.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    )}
                    <span
                      className={
                        evaluation.isCorrect
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-rose-700 dark:text-rose-300"
                      }
                    >
                      {evaluation.isCorrect
                        ? "Correct! Great grammar."
                        : "Not quite — review the rule below."}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-[var(--lj-muted)]">
                    Answer:{" "}
                    <strong className="text-[var(--lj-text)]">
                      {evaluation.correctAnswerSummary}
                    </strong>
                  </span>
                </div>

                {!evaluation.isCorrect && evaluation.retestScheduled && (
                  <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>
                      Mistake logged: You&apos;ll be re-tested on{" "}
                      <strong>{activeQuestion.why.ruleTitle}</strong> later using a
                      brand-new sentence!
                    </span>
                  </div>
                )}
              </div>

              {/* "Why?" Rule & Wrong Choices Explanation Box */}
              <div className="rounded-2xl border border-[var(--lj-border)] bg-[var(--lj-surface)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setWhyExpanded((w) => !w)}
                  className="cursor-pointer w-full flex items-center justify-between gap-3 px-4 py-3 text-left bg-[var(--lj-inset)]/60 hover:bg-[var(--lj-inset)] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-[var(--lj-accent)]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--lj-text)]">
                      Why? · {activeQuestion.why.ruleTitle}
                    </span>
                    <span className="rounded-md bg-[var(--lj-accent)]/12 px-2 py-0.5 text-[10px] font-bold text-[var(--lj-accent)]">
                      {activeQuestion.why.rulePattern}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--lj-muted)]">
                    {whyExpanded ? "Hide" : "Show"}
                  </span>
                </button>

                {whyExpanded && (
                  <div className="p-4 space-y-3.5 text-xs sm:text-sm">
                    <div className="space-y-1.5">
                      {(meaningLang === "en" || meaningLang === "both") && (
                        <p className="text-[var(--lj-text)] leading-relaxed">
                          {activeQuestion.why.summaryEn}
                        </p>
                      )}
                      {(meaningLang === "ur" || meaningLang === "both") && (
                        <p
                          dir="rtl"
                          className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)] leading-relaxed"
                        >
                          {activeQuestion.why.summaryUr}
                        </p>
                      )}
                    </div>

                    {activeQuestion.why.wrongReasons.length > 0 && (
                      <div className="pt-2.5 border-t border-[var(--lj-border)] space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                          Why other choices don&apos;t work
                        </div>
                        <div className="space-y-2">
                          {activeQuestion.why.wrongReasons.map((wr, idx) => (
                            <div
                              key={`${wr.choice}-${idx}`}
                              className="rounded-xl border border-[var(--lj-border)] bg-[var(--lj-inset)]/45 p-2.5 space-y-1"
                            >
                              <div className="font-bold text-xs text-rose-700 dark:text-rose-300">
                                ✕ {wr.choice}
                              </div>
                              {(meaningLang === "en" || meaningLang === "both") && (
                                <div className="text-xs text-[var(--lj-text)]">
                                  {wr.reasonEn}
                                </div>
                              )}
                              {(meaningLang === "ur" || meaningLang === "both") && (
                                <div
                                  dir="rtl"
                                  className="font-['Noto_Naskh_Arabic',sans-serif] text-sm text-[var(--lj-muted)]"
                                >
                                  {wr.reasonUr}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-wider"
                >
                  <span>
                    {currentIdx + 1 >= queue.length
                      ? "Finish & View Results"
                      : "Next Question"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ============================================================== */}
      {/* MOCK TEST SUMMARY VIEW                                         */}
      {/* ============================================================== */}
      {isCompleted && (
        <section className="lj-neu-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--lj-border)] pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--lj-accent)]/15 text-[var(--lj-accent)]">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Grammar Mock Test Complete
                </div>
                <h2 className="font-[var(--font-display)] text-2xl font-bold text-[var(--lj-text)]">
                  {summaryStats.correct} / {summaryStats.total} Correct (
                  {summaryStats.accuracy}%)
                </h2>
              </div>
            </div>

            {summaryStats.retestsTotal > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/12 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
                Adaptive Re-tests Passed:{" "}
                <strong>
                  {summaryStats.retestsPassed} / {summaryStats.retestsTotal}
                </strong>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summaryStats.byKind.map((row) => (
              <div
                key={row.kind}
                className="lj-neu-well rounded-2xl p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--lj-text)]">
                    {row.label}
                  </span>
                  <span className="font-[var(--font-jp)] text-xs text-[var(--lj-accent)]">
                    {row.jp}
                  </span>
                </div>
                <div className="font-[var(--font-mono)] text-xl font-bold text-[var(--lj-text)] tabular-nums">
                  {row.total > 0 ? `${row.correct} / ${row.total}` : "—"}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {summaryStats.missedRuleKeys.length > 0 && (
              <button
                type="button"
                onClick={handlePracticeMissedRules}
                className="lj-tab-btn py-2.5 px-4 text-xs font-bold"
              >
                <Sparkles className="h-4 w-4 text-[var(--lj-accent)]" />
                <span>
                  Practice {summaryStats.missedRuleKeys.length} Missed Rule
                  {summaryStats.missedRuleKeys.length > 1 ? "s" : ""} (New Sentences)
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => startSession()}
              className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Start Fresh Mock Test</span>
            </button>
          </div>
        </section>
      )}
      {rulePickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Select custom grammar rules for quiz"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="lj-neu-card flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--lj-border)] px-5 py-4">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-bold text-[var(--lj-text)]">
                  Customized Grammar Quiz — Select Rules
                </h2>
                <p className="text-xs text-[var(--lj-muted)] mt-0.5">
                  Check any N5 or N4 grammar rules below. Only your selected rules will be quizzed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRulePickerOpen(false)}
                aria-label="Close rule selector"
                className="lj-tab-btn p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 border-b border-[var(--lj-border)] px-5 py-3.5">
              <form onSubmit={handlePickerSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lj-muted)]" />
                  <input
                    type="text"
                    autoFocus
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="Search rule pattern, romaji, English, or Urdu..."
                    className="w-full rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] py-2 pl-9 pr-8 text-sm text-[var(--lj-text)] focus:border-[var(--lj-accent)] focus:outline-none"
                  />
                  {pickerSearch && (
                    <button
                      type="button"
                      onClick={() => setPickerSearch("")}
                      aria-label="Clear search"
                      className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--lj-muted)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="accent-primary-btn cursor-pointer flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-inset)] p-1">
                  {(["ALL", "N5", "N4"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setPickerLevelTab(lvl)}
                      className={`lj-seg-btn px-2.5 py-1 rounded-lg text-xs cursor-pointer ${
                        pickerLevelTab === lvl ? "is-active" : ""
                      }`}
                    >
                      {lvl === "ALL" ? `All (${ALL_GRAMMAR_RULES.length})` : lvl}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setDraftCustomIds((prev) =>
                        Array.from(new Set([...prev, ...filteredPickerRules.map((r) => r.id)]))
                      )
                    }
                    className="cursor-pointer font-semibold text-[var(--lj-accent)] hover:underline"
                  >
                    Select Visible ({filteredPickerRules.length})
                  </button>
                  {draftCustomIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraftCustomIds([])}
                      className="cursor-pointer font-semibold text-rose-500 hover:underline"
                    >
                      Clear ({draftCustomIds.length})
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div
              ref={pickerListRef}
              className="flex-1 overflow-y-auto divide-y divide-[var(--lj-border)] scroll-smooth"
            >
              {filteredPickerRules.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--lj-muted)]">
                  No rules match &quot;{pickerSearch}&quot;.
                </div>
              ) : (
                filteredPickerRules.map((rule, ruleIdx) => {
                  const checked = draftCustomIds.includes(rule.id);
                  return (
                    <button
                      key={rule.id}
                      type="button"
                      onClick={() =>
                        setDraftCustomIds((prev) =>
                          prev.includes(rule.id)
                            ? prev.filter((id) => id !== rule.id)
                            : [...prev, rule.id]
                        )
                      }
                      className={`cursor-pointer flex w-full items-center gap-3 px-5 py-3 text-left transition-colors ${
                        checked ? "bg-[var(--lj-accent)]/10" : "hover:bg-[var(--lj-inset)]/45"
                      } ${pickerHighlightTop && ruleIdx === 0 ? "ring-2 ring-inset ring-amber-400/70" : ""}`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          checked
                            ? "border-[var(--lj-accent)] bg-[var(--lj-accent)] text-white"
                            : "border-[var(--lj-border)] bg-[var(--lj-surface)] text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-[11px] font-bold text-[var(--lj-accent)]">
                            {rule.level} · L{String(rule.lessonNumber).padStart(2, "0")}
                          </span>
                          <span className="font-[var(--font-jp)] text-sm font-bold text-[var(--lj-text)]">
                            {formatCleanPattern(rule.pattern)}
                          </span>
                          <span className="font-[var(--font-mono)] text-[11px] text-[var(--lj-muted)]">
                            {rule.romaji}
                          </span>
                        </div>
                        <p className="truncate text-xs text-[var(--lj-muted)]">{rule.meaning}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--lj-border)] px-5 py-3.5">
              <span className="text-xs font-medium text-[var(--lj-muted)] tabular-nums">
                <strong className="text-[var(--lj-text)]">{draftCustomIds.length}</strong>{" "}
                {draftCustomIds.length === 1 ? "rule" : "rules"} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRulePickerOpen(false)}
                  className="lj-tab-btn px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={draftCustomIds.length === 0}
                  onClick={applyCustomRulesQuiz}
                  className="accent-primary-btn cursor-pointer rounded-xl px-5 py-2 text-xs font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Start Quiz with Selected ({draftCustomIds.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
