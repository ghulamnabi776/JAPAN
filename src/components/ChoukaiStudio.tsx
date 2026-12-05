import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Film,
  Gauge,
  Globe,
  Headphones,
  Languages,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  RotateCw,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  Sparkles,
  Subtitles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  buildDictEntryFromCustom,
  type PassageDictEntry,
} from "../data/dokkaiDictionary";
import { DOKKAI_EXTRA_KANJI_BANK } from "../data/dokkaiExtraKanjiBank";
import {
  DOKKAI_KANJI_BANK,
  type DokkaiKanjiInfo,
} from "../data/dokkaiKanjiBank";
import {
  tokenizeSentenceWithFurigana,
  type SentenceWordToken,
} from "../data/dokkaiTokenizer";
import { CHOUKAI_TRACKS } from "../data/studyContent";
import type { ExplanationLang } from "../types/grammar";
import type { ChoukaiTrack } from "../types/studio";
import {
  CHOUKAI_PERSONAL_DICT_KEY,
  loadDokkaiIdList,
  loadPersonalDict,
  saveDokkaiIdList,
  savePersonalDict,
  type PersonalDictWord,
} from "../utils/dokkaiStorage";
import {
  speakJapanese,
  stopJapaneseSpeech,
  stripFuriganaBrackets,
} from "../utils/speech";
import {
  analyzeSubtitleSession,
  summarizeBriefPurpose,
  type CueGrammarPattern,
  type SubtitleLineTranslation,
  type SubtitleVocabItem,
  type TimedSubtitleWord,
} from "../utils/subtitleAnalyzer";
import {
  JP_CHAR_RE,
  mergeTranslationCues,
  parseSubtitleText,
  parseTranslationSubtitleText,
  type ParsedSubtitleCue,
} from "../utils/subtitleParser";
import {
  batchLookupMissingWords,
  type ParsedBulkWordRow,
} from "../utils/onlineDictionaryLookup";
import { readCachedOnlineKanji } from "../utils/onlineWordCache";
import { BulkImportWordsModal } from "./BulkImportWordsModal";
import { DokkaiAddWordModal } from "./DokkaiAddWordModal";
import { DokkaiDictionaryView } from "./DokkaiDictionaryView";
import { DokkaiWordPopover, type PopoverAnchorRect } from "./DokkaiWordPopover";
import { SpeakerGlyph } from "./SpeakerGlyph";

const CHOUKAI_COMPLETED_KEY = "nihongo_choukai_completed_v1";
const CHOUKAI_SUB_OFFSET_KEY = "nihongo_choukai_sub_offset_ms_v1";

function loadSubtitleOffsetMs(): number {
  try {
    const raw = localStorage.getItem(CHOUKAI_SUB_OFFSET_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(-120000, Math.min(120000, Math.round(parsed)));
    }
  } catch {
    // ignore
  }
  return 0;
}

function saveSubtitleOffsetMs(ms: number) {
  try {
    localStorage.setItem(CHOUKAI_SUB_OFFSET_KEY, String(ms));
  } catch {
    // ignore
  }
}

type SubtitleCue = ParsedSubtitleCue;

type ChoukaiMainTab = "tracks" | "player" | "dictionary";
type TrackLevelFilter = "ALL" | "N5" | "N4" | "N3" | "COMPLETED";
type StudyDeckTab = "subtitles" | "vocab" | "grammar" | "saved";

interface ChoukaiStudioProps {
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  onToggleFurigana?: () => void;
  onFullscreenChange?: (active: boolean) => void;
}

const SAMPLE_CUES: SubtitleCue[] = [
  {
    id: 0,
    start: 0,
    end: 5.5,
    text: "私は毎日アニメを見ながら日本語を勉強しています。",
    translation: "I study Japanese every day while watching anime.",
    translationUr: "میں ہر روز اینیمی دیکھتے ہوئے جاپانی زبان سیکھتا ہوں۔",
    translationSd: "مان روزانو اينيمي ڏسندي جاپاني ٻولي سکندو آهيان.",
  },
  {
    id: 1,
    start: 5.5,
    end: 11.0,
    text: "新しい言葉が分からない時は、クリックして意味を調べます。",
    translation: "When I don't know a new word, I click it to look up its meaning.",
    translationUr: "جب کوئی نیا لفظ سمجھ نہ آئے تو کلک کر کے اس کا مطلب دیکھتا ہوں۔",
    translationSd: "جڏهن ڪو نئون لفظ سمجهه ۾ نه اچي ته ڪلڪ ڪري ان جو مطلب ڳوليندو آهيان.",
  },
  {
    id: 2,
    start: 11.0,
    end: 16.0,
    text: "明日も一緒に練習しましょう！",
    translation: "Let's practice together tomorrow too!",
    translationUr: "کل بھی ساتھ مل کر مشق کرتے ہیں!",
    translationSd: "سڀاڻي به گڏجي مشق ڪنداسين!",
  },
];

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const EMPTY_TIMED_WORDS: TimedSubtitleWord[] = [];
const EMPTY_GRAMMAR_PATTERNS: CueGrammarPattern[] = [];

function findCueIndexForSubTime(list: SubtitleCue[], subTime: number): number {
  if (!list.length) return -1;
  const exact = list.findIndex((c) => subTime >= c.start && subTime <= c.end);
  if (exact >= 0) return exact;
  let nearest = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (subTime >= list[i].start) nearest = i;
    else break;
  }
  return nearest;
}

export function findActiveWordIndexForSubTime(
  words: TimedSubtitleWord[],
  subTime: number,
  cueStart: number,
  cueEnd: number
): number {
  if (!words.length || subTime < cueStart - 0.05 || subTime > cueEnd + 0.05) {
    return -1;
  }
  let firstSpokenIdx = -1;
  let fallbackPriorIdx = -1;
  for (let i = 0; i < words.length; i += 1) {
    const tw = words[i];
    if (tw.token.isPunctuation) continue;
    if (firstSpokenIdx === -1) firstSpokenIdx = tw.index;
    if (subTime >= tw.start - 0.02 && subTime <= tw.end + 0.02) {
      return tw.index;
    }
    if (tw.start - 0.02 <= subTime) {
      fallbackPriorIdx = tw.index;
    }
  }
  return fallbackPriorIdx !== -1 ? fallbackPriorIdx : firstSpokenIdx;
}

function renderLineWithGrammarColor(fullLine: string, matchedText: string) {
  if (!matchedText) return fullLine;
  const idx = fullLine.indexOf(matchedText);
  if (idx === -1) return fullLine;
  const before = fullLine.slice(0, idx);
  const match = fullLine.slice(idx, idx + matchedText.length);
  const after = fullLine.slice(idx + matchedText.length);
  return (
    <>
      {before}
      <span style={{ color: "var(--lj-grammar-hl)" }}>{match}</span>
      {after}
    </>
  );
}

function renderGrammarPurposeBlock(
  purpose: string,
  purposeUr: string | undefined,
  purposeSd: string | undefined,
  _explanationLang: ExplanationLang
) {
  return (
    <div className="space-y-1 text-xs leading-relaxed">
      {Boolean(purpose) && (
        <div style={{ color: "var(--lj-muted)" }}>{purpose}</div>
      )}
      {Boolean(purposeUr) && (
        <div
          dir="rtl"
          lang="ur"
          className="font-medium"
          style={{
            color: "var(--lj-text)",
            fontFamily: "'Noto Naskh Arabic', sans-serif",
          }}
        >
          {purposeUr}
        </div>
      )}
      {Boolean(purposeSd) && (
        <div
          dir="rtl"
          lang="sd"
          className="font-medium"
          style={{
            color: "var(--lj-text)",
            fontFamily: "'Noto Naskh Arabic', sans-serif",
          }}
        >
          {purposeSd}
        </div>
      )}
    </div>
  );
}

interface SubtitleCueRowProps {
  cue: SubtitleCue;
  isCurrent: boolean;
  cueTimedWords: Array<{
    index: number;
    token: SentenceWordToken;
    start: number;
    end: number;
  }>;
  lineTranslation?: {
    en: string;
    ur?: string;
    sd?: string;
  };
  isLineTranslationVisible: boolean;
  cueGrammarPatterns: CueGrammarPattern[];
  isLineGrammarVisible: boolean;
  showFurigana: boolean;
  playbackRate: number;
  personalWordSet: Set<string>;
  explanationLang: ExplanationLang;
  onJumpAndPlayCue: (cueId: number, cueText: string) => void;
  onToggleTranslation: (cueId: number) => void;
  onToggleGrammar: (cueId: number) => void;
  onWordClick: (
    start: number,
    tok: SentenceWordToken,
    el: HTMLElement,
    cueId: number
  ) => void;
}

const SubtitleCueRow = memo(function SubtitleCueRow({
  cue,
  isCurrent,
  cueTimedWords,
  lineTranslation,
  isLineTranslationVisible,
  cueGrammarPatterns,
  isLineGrammarVisible,
  showFurigana,
  playbackRate,
  personalWordSet,
  explanationLang,
  onJumpAndPlayCue,
  onToggleTranslation,
  onToggleGrammar,
  onWordClick,
}: SubtitleCueRowProps) {
  return (
    <div
      className="lj-cv-row rounded-xl border p-3.5 transition-colors"
      style={{
        borderColor: isCurrent ? "var(--lj-accent)" : "var(--lj-border)",
        background: isCurrent ? "rgba(109, 40, 217, 0.09)" : "var(--lj-inset)",
      }}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          data-fast-btn="true"
          onClick={() => onJumpAndPlayCue(cue.id, cue.text)}
          className="inline-flex cursor-pointer items-center gap-1.5 font-[var(--font-mono)] text-xs font-bold tabular-nums hover:underline"
          style={{
            color: isCurrent ? "var(--lj-accent)" : "var(--lj-muted)",
          }}
        >
          <Play className="h-3 w-3" />
          <span>
            #{cue.id + 1} · {formatClock(cue.start)} → {formatClock(cue.end)}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-fast-btn="true"
            onClick={() => onToggleTranslation(cue.id)}
            className={`lj-tab-btn px-2.5 py-1 text-[11px] ${
              isLineTranslationVisible ? "lj-tab-btn--active" : ""
            }`}
          >
            <Languages className="h-3 w-3" />
            <span>
              {isLineTranslationVisible ? "Hide Translation" : "Show Translation"}
            </span>
          </button>

          <button
            type="button"
            data-fast-btn="true"
            onClick={() => onToggleGrammar(cue.id)}
            aria-pressed={isLineGrammarVisible}
            className={`lj-tab-btn px-2.5 py-1 text-[11px] ${
              isLineGrammarVisible ? "lj-tab-btn--active" : ""
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>
              {isLineGrammarVisible ? "Hide Grammar Pattern" : "Show Grammar Pattern"}
            </span>
          </button>

          <button
            type="button"
            data-fast-btn="true"
            onClick={() => speakJapanese(cue.text, 0.72)}
            className="ns-mini-btn w-auto px-2 text-[10px] font-bold"
            title="Speak slowly"
          >
            0.7×
          </button>
          <button
            type="button"
            data-fast-btn="true"
            onClick={() => speakJapanese(cue.text, playbackRate)}
            className="ns-mini-btn"
            aria-label={`Speak line ${cue.id + 1}`}
            title="Pronounce line"
          >
            <SpeakerGlyph className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline gap-0.5 font-[var(--font-jp)] text-base sm:text-lg leading-[2.1]">
        {cueTimedWords.map((tw) => {
          const tok = tw.token;
          const isSavedWord =
            personalWordSet.has(tok.surface) ||
            Boolean(tok.entry?.word && personalWordSet.has(tok.entry.word));

          if (tok.isPunctuation) {
            return (
              <span key={tw.index} className="mx-0.5">
                {tok.surface}
              </span>
            );
          }

          return (
            <button
              key={tw.index}
              type="button"
              data-fast-btn="true"
              onClick={(e) => onWordClick(tw.start, tok, e.currentTarget, cue.id)}
              title="Tap for meaning & jump"
              className={`lj-word-chip cursor-pointer rounded-md px-1.5 py-0.5 hover:bg-black/10 dark:hover:bg-white/10 ${
                isSavedWord
                  ? "underline decoration-emerald-500 decoration-2 underline-offset-4"
                  : ""
              }`}
            >
              {showFurigana && tok.reading && tok.reading !== tok.surface ? (
                <ruby>
                  {tok.surface}
                  <rp>(</rp>
                  <rt
                    className="text-[10px] font-medium"
                    style={{ color: "var(--lj-accent)" }}
                  >
                    {tok.reading}
                  </rt>
                  <rp>)</rp>
                </ruby>
              ) : (
                tok.surface
              )}
            </button>
          );
        })}
      </div>

      {isLineTranslationVisible && lineTranslation && (
        <div
          className="mt-2.5 border-t pt-2.5 space-y-1.5 text-xs sm:text-sm"
          style={{ borderColor: "var(--lj-border)" }}
        >
          {lineTranslation.en && (
            <div
              className="font-semibold leading-relaxed"
              style={{ color: "var(--lj-text)" }}
            >
              {lineTranslation.en}
            </div>
          )}
          {lineTranslation.ur && (
            <div
              dir="rtl"
              lang="ur"
              className="font-semibold leading-relaxed"
              style={{
                color: "var(--lj-accent)",
                fontFamily: "'Noto Naskh Arabic', sans-serif",
              }}
            >
              اردو: {lineTranslation.ur}
            </div>
          )}
          {lineTranslation.sd && (
            <div
              dir="rtl"
              lang="sd"
              className="font-semibold leading-relaxed"
              style={{
                color: "var(--lj-text)",
                fontFamily: "'Noto Naskh Arabic', sans-serif",
              }}
            >
              سنڌي: {lineTranslation.sd}
            </div>
          )}
        </div>
      )}

      {isLineGrammarVisible && (
        <div
          className="mt-2.5 rounded-xl border px-3 py-2.5 space-y-2"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--lj-surface)",
          }}
        >
          <div
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--lj-accent)" }}
          >
            Grammar Pattern
          </div>
          {cueGrammarPatterns.length > 0 ? (
            <div className="space-y-2.5">
              {cueGrammarPatterns.map((gp, gpIdx) => (
                <div
                  key={gp.ruleId}
                  className={
                    gpIdx > 0 ? "border-t pt-2 space-y-1" : "space-y-1"
                  }
                  style={
                    gpIdx > 0
                      ? { borderColor: "var(--lj-border)" }
                      : undefined
                  }
                >
                  <div
                    className="font-[var(--font-jp)] text-sm sm:text-base leading-relaxed"
                    style={{ color: "var(--lj-text)" }}
                  >
                    {renderLineWithGrammarColor(cue.text, gp.matchedText)}
                  </div>
                  {renderGrammarPurposeBlock(
                    gp.purpose,
                    gp.purposeUr,
                    gp.purposeSd,
                    explanationLang
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs" style={{ color: "var(--lj-muted)" }}>
              No grammar pattern detected in this line.
            </div>
          )}
        </div>
      )}
    </div>
  );
});

interface MemoizedSubtitleCueListProps {
  cues: SubtitleCue[];
  activeCueIdx: number;
  timedWordsByCueId: Map<number, TimedSubtitleWord[]>;
  lineTranslationByCueId: Map<number, SubtitleLineTranslation>;
  revealedCueTranslations: Record<number, boolean>;
  grammarByCueId: Map<number, CueGrammarPattern[]>;
  revealedCueGrammars: Record<number, boolean>;
  showFurigana: boolean;
  playbackRate: number;
  personalWordSet: Set<string>;
  explanationLang: ExplanationLang;
  onJumpAndPlayCue: (cueId: number, cueText: string) => void;
  onToggleTranslation: (cueId: number) => void;
  onToggleGrammar: (cueId: number) => void;
  onWordClick: (
    wordStart: number,
    tok: SentenceWordToken,
    el: HTMLElement,
    cueIndex?: number
  ) => void;
}

const MemoizedSubtitleCueList = memo(function MemoizedSubtitleCueList({
  cues,
  activeCueIdx,
  timedWordsByCueId,
  lineTranslationByCueId,
  revealedCueTranslations,
  grammarByCueId,
  revealedCueGrammars,
  showFurigana,
  playbackRate,
  personalWordSet,
  explanationLang,
  onJumpAndPlayCue,
  onToggleTranslation,
  onToggleGrammar,
  onWordClick,
}: MemoizedSubtitleCueListProps) {
  const [limit, setLimit] = useState(120);
  const shownCues = cues.length > limit ? cues.slice(0, limit) : cues;

  return (
    <div className="space-y-2.5">
      {shownCues.map((cue) => (
        <SubtitleCueRow
          key={cue.id}
          cue={cue}
          isCurrent={cue.id === activeCueIdx}
          cueTimedWords={timedWordsByCueId.get(cue.id) ?? EMPTY_TIMED_WORDS}
          lineTranslation={lineTranslationByCueId.get(cue.id)}
          isLineTranslationVisible={Boolean(revealedCueTranslations[cue.id])}
          cueGrammarPatterns={
            grammarByCueId.get(cue.id) ?? EMPTY_GRAMMAR_PATTERNS
          }
          isLineGrammarVisible={Boolean(revealedCueGrammars[cue.id])}
          showFurigana={showFurigana}
          playbackRate={playbackRate}
          personalWordSet={personalWordSet}
          explanationLang={explanationLang}
          onJumpAndPlayCue={onJumpAndPlayCue}
          onToggleTranslation={onToggleTranslation}
          onToggleGrammar={onToggleGrammar}
          onWordClick={onWordClick}
        />
      ))}
      {cues.length > shownCues.length && (
        <div className="pt-1 text-center">
          <button
            type="button"
            data-fast-btn="true"
            onClick={() => setLimit((prev) => prev + 150)}
            className="lj-tab-btn px-4 py-1.5 text-xs"
          >
            <span>
              Show more ({cues.length - shownCues.length} remaining lines)
            </span>
          </button>
        </div>
      )}
    </div>
  );
});

export function ChoukaiStudio({
  showFurigana,
  showRomaji,
  explanationLang,
  onToggleFurigana,
  onFullscreenChange,
}: ChoukaiStudioProps) {
  const [mainTab, setMainTab] = useState<ChoukaiMainTab>("tracks");

  // Independent Choukai Personal Dictionary (separate from Dokkai)
  const [personalDict, setPersonalDict] = useState<PersonalDictWord[]>(() =>
    loadPersonalDict(CHOUKAI_PERSONAL_DICT_KEY)
  );
  const [addWordOpen, setAddWordOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [onlineDictVersion, setOnlineDictVersion] = useState(0);
  const handleOnlineWordResolved = useCallback(() => {
    setOnlineDictVersion((v) => v + 1);
  }, []);
  const [batchLookupState, setBatchLookupState] = useState<{
    running: boolean;
    done: number;
    total: number;
  }>({ running: false, done: 0, total: 0 });
  const [addWordPrefill, setAddWordPrefill] = useState("");
  const [addWordReadingPrefill, setAddWordReadingPrefill] = useState("");
  const [editingDictWord, setEditingDictWord] =
    useState<PersonalDictWord | null>(null);
  const [tappedWordPopup, setTappedWordPopup] = useState<{
    token: SentenceWordToken;
    anchorRect: PopoverAnchorRect;
    sourceTitle?: string;
  } | null>(null);
  const [activeKanjiModal, setActiveKanjiModal] =
    useState<DokkaiKanjiInfo | null>(null);

  const enrichedPersonalDict = useMemo(
    () =>
      personalDict.map((item) => {
        if (item.urduMeaning && item.sindhiMeaning && item.meaningUrRo) {
          return item;
        }
        const enriched = buildDictEntryFromCustom(item);
        return {
          ...item,
          reading: item.reading || enriched.reading,
          romaji: item.romaji || enriched.romaji,
          meaningUrRo: item.meaningUrRo || enriched.meaningUrRo,
          urduMeaning: item.urduMeaning || enriched.urduMeaning,
          sindhiMeaning: item.sindhiMeaning || enriched.sindhiMeaning,
        };
      }),
    [personalDict]
  );

  const personalWordSet = useMemo(
    () => new Set(enrichedPersonalDict.map((w) => w.word)),
    [enrichedPersonalDict]
  );
  const personalWordByText = useMemo(
    () => new Map(enrichedPersonalDict.map((w) => [w.word, w])),
    [enrichedPersonalDict]
  );

  // Guided Tracks State
  const [completedTrackIds, setCompletedTrackIds] = useState<string[]>(() =>
    loadDokkaiIdList(CHOUKAI_COMPLETED_KEY)
  );
  const completedTrackSet = useMemo(
    () => new Set(completedTrackIds),
    [completedTrackIds]
  );
  const [levelFilter, setLevelFilter] = useState<TrackLevelFilter>("ALL");
  const [trackSearch, setTrackSearch] = useState("");
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [trackRate, setTrackRate] = useState<number>(1.0);
  const [isPlayingTrack, setIsPlayingTrack] = useState(false);
  const [blindMode, setBlindMode] = useState(false);
  const [showTrackTranslation, setShowTrackTranslation] = useState(false);
  const [trackAnswers, setTrackAnswers] = useState<Record<string, number>>({});
  const [trackSubmitted, setTrackSubmitted] = useState<Record<string, boolean>>(
    {}
  );

  // Video & Subtitle Player State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const subInputRef = useRef<HTMLInputElement | null>(null);
  const translationSubInputRef = useRef<HTMLInputElement | null>(null);
  const scrubberFillRef = useRef<HTMLDivElement | null>(null);
  const scrubberKnobRef = useRef<HTMLDivElement | null>(null);
  const timeClockRef = useRef<HTMLSpanElement | null>(null);

  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"none" | "video" | "audio">(
    "none"
  );
  const [videoAspect, setVideoAspect] = useState<number | null>(null);
  const [mediaTitle, setMediaTitle] = useState<string>("Sample Dialogue Ready");
  const [cues, setCues] = useState<SubtitleCue[]>(() => SAMPLE_CUES);
  const cuesRef = useRef<SubtitleCue[]>(cues);
  cuesRef.current = cues;
  const [activeCueIdx, setActiveCueIdx] = useState<number>(0);
  const activeCueIdxRef = useRef<number>(activeCueIdx);
  activeCueIdxRef.current = activeCueIdx;
  const [isPlayingMedia, setIsPlayingMedia] = useState(false);
  const [cueStrictlyActive, setCueStrictlyActive] = useState(false);
  const cueStrictlyActiveRef = useRef<boolean>(false);
  const activeWordElsRef = useRef<Map<number, HTMLButtonElement>>(new Map());
  const activeWordIdxRef = useRef<number>(-1);
  const currentTimeRef = useRef<number>(0);
  const lastClockSecRef = useRef<number>(-1);
  const timelineDurationRef = useRef<number>(16);
  const [duration, setDuration] = useState(16);
  const [subtitleOffsetMs, setSubtitleOffsetMs] = useState<number>(() =>
    loadSubtitleOffsetMs()
  );
  const subtitleOffsetMsRef = useRef<number>(subtitleOffsetMs);
  subtitleOffsetMsRef.current = subtitleOffsetMs;
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loopLine, setLoopLine] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const settingsMenuOpenRef = useRef(false);
  settingsMenuOpenRef.current = settingsMenuOpen;
  const [settingsSubmenu, setSettingsSubmenu] = useState<"root" | "speed" | "sync">("root");
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;
  const [dragOver, setDragOver] = useState(false);
  const [deckTab, setDeckTab] = useState<StudyDeckTab>("subtitles");
  const [deckQuery, setDeckQuery] = useState("");
  const [includeParticlesInVocab, setIncludeParticlesInVocab] = useState(false);
  const [grammarLevelFilter, setGrammarLevelFilter] = useState<"ALL" | "N5" | "N4">("ALL");
  const [pasteSubsOpen, setPasteSubsOpen] = useState(false);
  const [pasteSubsDraft, setPasteSubsDraft] = useState("");
  const [stageNotice, setStageNotice] = useState<string | null>(null);
  const [seekBurst, setSeekBurst] = useState<{
    side: "left" | "right";
    seconds: number;
    key: number;
  } | null>(null);
  const [showActiveLineTranslation, setShowActiveLineTranslation] =
    useState(false);
  const [revealedCueTranslations, setRevealedCueTranslations] = useState<
    Record<number, boolean>
  >({});
  const [showActiveLineGrammar, setShowActiveLineGrammar] = useState(false);
  const [revealedCueGrammars, setRevealedCueGrammars] = useState<
    Record<number, boolean>
  >({});

  const lastSpokenVirtualCueRef = useRef<number>(-1);
  const wasPlayingBeforeLookupRef = useRef<boolean>(false);
  const noticeTimerRef = useRef<number | null>(null);
  const seekBurstTimerRef = useRef<number | null>(null);
  const hideControlsTimerRef = useRef<number | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);
  const lastStageTapRef = useRef<{ time: number; side: "left" | "right" }>({
    time: 0,
    side: "left",
  });
  const lastPointerTypeRef = useRef<string>("mouse");
  const isScrubbingRef = useRef(false);
  const lastSyncedMediaTimeRef = useRef<number>(-1);

  const flashNotice = useCallback((msg: string) => {
    setStageNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setStageNotice(null);
    }, 1800);
  }, []);

  const triggerSeekBurst = useCallback(
    (side: "left" | "right", seconds: number) => {
      setSeekBurst({ side, seconds, key: Date.now() });
      if (seekBurstTimerRef.current) {
        window.clearTimeout(seekBurstTimerRef.current);
      }
      seekBurstTimerRef.current = window.setTimeout(() => {
        setSeekBurst(null);
      }, 650);
    },
    []
  );

  const revealControlsTemporarily = useCallback((durationMs = 2800) => {
    setControlsVisible(true);
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }
    if (settingsMenuOpenRef.current) return;
    hideControlsTimerRef.current = window.setTimeout(() => {
      if (!settingsMenuOpenRef.current) {
        setControlsVisible(false);
      }
    }, durationMs);
  }, []);

  const openSettingsMenu = useCallback((initialTab: "root" | "speed" | "sync" = "root") => {
    setSettingsSubmenu(initialTab);
    setSettingsMenuOpen(true);
    setControlsVisible(true);
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }
  }, []);

  const closeSettingsMenu = useCallback(() => {
    setSettingsMenuOpen(false);
    setSettingsSubmenu("root");
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isNativeFullscreen || isPseudoFullscreen) {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      setIsPseudoFullscreen(false);
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    if (
      typeof el.requestFullscreen === "function" &&
      document.fullscreenEnabled !== false
    ) {
      el.requestFullscreen().catch(() => {
        setIsPseudoFullscreen(true);
      });
    } else {
      setIsPseudoFullscreen(true);
    }
  }, [isNativeFullscreen, isPseudoFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (!active) {
        setIsPseudoFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      stopJapaneseSpeech();
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (seekBurstTimerRef.current) window.clearTimeout(seekBurstTimerRef.current);
      if (singleTapTimerRef.current) window.clearTimeout(singleTapTimerRef.current);
      if (hideControlsTimerRef.current) {
        window.clearTimeout(hideControlsTimerRef.current);
      }
      if (mediaUrl) {
        try {
          URL.revokeObjectURL(mediaUrl);
        } catch {
          // ignore
        }
      }
    };
  }, [mediaUrl]);

  const onFullscreenChangeRef = useRef(onFullscreenChange);
  onFullscreenChangeRef.current = onFullscreenChange;

  useEffect(() => {
    onFullscreenChangeRef.current?.(isFullscreen);
    if (!isFullscreen || typeof document === "undefined") return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  useEffect(() => {
    return () => {
      onFullscreenChangeRef.current?.(false);
    };
  }, []);

  // Helper to get active HTMLMediaElement when loaded
  const getActiveMediaEl = useCallback((): HTMLMediaElement | null => {
    if (mediaKind === "video") return videoRef.current;
    if (mediaKind === "audio") return audioRef.current;
    return null;
  }, [mediaKind]);

  // Toggle Save Word in Shared My Dictionary
  const togglePersonalWord = useCallback(
    (entry: PassageDictEntry, sourceTitle?: string) => {
      setPersonalDict((prev) => {
        const exists = prev.some((w) => w.word === entry.word);
        const next = exists
          ? prev.filter((w) => w.word !== entry.word)
          : [
              {
                id: `${entry.word}-${Date.now()}`,
                word: entry.word,
                reading: entry.reading || entry.word,
                romaji: entry.romaji || "",
                meaning: entry.meaning?.trim() || entry.reading || entry.word,
                meaningUrRo: entry.meaningUrRo,
                urduMeaning: entry.urduMeaning,
                sindhiMeaning: entry.sindhiMeaning,
                sourceStoryTitle: sourceTitle || "Choukai Listening",
                remembered: false,
                addedAt: Date.now(),
              },
              ...prev,
            ];
        savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
        return next;
      });
    },
    []
  );

  const handleSaveCustomWord = useCallback(
    (wordData: {
      id?: string;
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
    }) => {
      setPersonalDict((prev) => {
        const target =
          (wordData.id && prev.find((w) => w.id === wordData.id)) ||
          prev.find((w) => w.word === wordData.word);
        const next: PersonalDictWord[] = target
          ? prev.map((item) =>
              item.id === target.id
                ? {
                    ...item,
                    word: wordData.word,
                    reading: wordData.reading,
                    romaji: wordData.romaji,
                    meaning: wordData.meaning,
                    meaningUrRo: wordData.meaningUrRo,
                    urduMeaning: wordData.urduMeaning,
                    sindhiMeaning: wordData.sindhiMeaning,
                    note: wordData.note,
                    sourceStoryTitle:
                      wordData.sourceStoryTitle ?? item.sourceStoryTitle,
                  }
                : item
            )
          : [
              {
                id: `${wordData.word}-${Date.now()}`,
                word: wordData.word,
                reading: wordData.reading,
                romaji: wordData.romaji,
                meaning: wordData.meaning,
                meaningUrRo: wordData.meaningUrRo,
                urduMeaning: wordData.urduMeaning,
                sindhiMeaning: wordData.sindhiMeaning,
                note: wordData.note,
                sourceStoryTitle:
                  wordData.sourceStoryTitle || "Choukai Listening",
                remembered: false,
                addedAt: Date.now(),
              },
              ...prev,
            ];
        savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
        return next;
      });
    },
    []
  );

  const handleToggleRememberedWord = useCallback((id: string) => {
    setPersonalDict((prev) => {
      const next = prev.map((w) =>
        w.id === id ? { ...w, remembered: !w.remembered } : w
      );
      savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
      return next;
    });
  }, []);

  const handleDeletePersonalWord = useCallback((id: string) => {
    setPersonalDict((prev) => {
      const next = prev.filter((w) => w.id !== id);
      savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
      return next;
    });
  }, []);

  const openKanjiDetails = useCallback((char: string) => {
    const info =
      DOKKAI_KANJI_BANK[char] ||
      DOKKAI_EXTRA_KANJI_BANK[char] ||
      readCachedOnlineKanji(char) || {
        kanji: char,
        jlpt: "N3",
        onyomi: "—",
        kunyomi: "—",
        englishMeaning: "—",
        urduMeaning: "",
        sindhiMeaning: "",
        wordCount: 0,
      };
    setActiveKanjiModal(info);
  }, []);

  const openWordTap = useCallback(
    (
      tok: SentenceWordToken,
      el: HTMLElement,
      sourceTitle?: string,
      pauseMediaIfPlaying?: boolean
    ) => {
      if (tok.isPunctuation) return;
      if (pauseMediaIfPlaying) {
        const mediaEl = getActiveMediaEl();
        if (mediaEl && !mediaEl.paused) {
          wasPlayingBeforeLookupRef.current = true;
          mediaEl.pause();
          setIsPlayingMedia(false);
        } else if (isPlayingMedia) {
          wasPlayingBeforeLookupRef.current = true;
          stopJapaneseSpeech();
          setIsPlayingMedia(false);
        } else {
          wasPlayingBeforeLookupRef.current = false;
        }
      }
      const rect = el.getBoundingClientRect();
      setTappedWordPopup({
        token: tok,
        anchorRect: {
          top: rect.top,
          left: rect.left,
          bottom: rect.bottom,
          width: rect.width,
        },
        sourceTitle,
      });
    },
    [getActiveMediaEl, isPlayingMedia]
  );

  // ---------------- Guided Listening Logic ----------------
  const trackStats = useMemo(() => {
    const completed = CHOUKAI_TRACKS.filter((t) =>
      completedTrackSet.has(t.id)
    ).length;
    return {
      ALL: CHOUKAI_TRACKS.length,
      N5: CHOUKAI_TRACKS.filter((t) => t.level === "N5").length,
      N4: CHOUKAI_TRACKS.filter((t) => t.level === "N4").length,
      N3: CHOUKAI_TRACKS.filter((t) => t.level === "N3").length,
      COMPLETED: completed,
    };
  }, [completedTrackSet]);

  const filteredTracks = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    return CHOUKAI_TRACKS.filter((t) => {
      if (levelFilter === "COMPLETED" && !completedTrackSet.has(t.id)) {
        return false;
      }
      if (
        (levelFilter === "N5" || levelFilter === "N4" || levelFilter === "N3") &&
        t.level !== levelFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.jpLabel.toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q) ||
        t.en.toLowerCase().includes(q) ||
        stripFuriganaBrackets(t.transcriptJp).toLowerCase().includes(q) ||
        (t.ur || "").includes(trackSearch.trim()) ||
        (t.sd || "").includes(trackSearch.trim())
      );
    });
  }, [levelFilter, trackSearch, completedTrackSet]);

  const activeTrackIdx = useMemo(
    () =>
      selectedTrackId
        ? CHOUKAI_TRACKS.findIndex((t) => t.id === selectedTrackId)
        : -1,
    [selectedTrackId]
  );
  const activeTrack: ChoukaiTrack | null =
    activeTrackIdx >= 0 ? CHOUKAI_TRACKS[activeTrackIdx] : null;

  const activeTrackTokens = useMemo(
    () =>
      activeTrack ? tokenizeSentenceWithFurigana(activeTrack.transcriptJp) : [],
    [activeTrack]
  );

  const toggleTrackCompleted = (id: string, forceValue?: boolean) => {
    setCompletedTrackIds((prev) => {
      const exists = prev.includes(id);
      const nextValue = forceValue !== undefined ? forceValue : !exists;
      if (nextValue === exists) return prev;
      const next = nextValue ? [...prev, id] : prev.filter((item) => item !== id);
      saveDokkaiIdList(CHOUKAI_COMPLETED_KEY, next);
      return next;
    });
  };

  const handleToggleTrackAudio = (track: ChoukaiTrack) => {
    if (isPlayingTrack) {
      stopJapaneseSpeech();
      setIsPlayingTrack(false);
      return;
    }
    setIsPlayingTrack(true);
    speakJapanese(stripFuriganaBrackets(track.transcriptJp), trackRate, () => {
      setIsPlayingTrack(false);
    });
  };

  const openTrack = (track: ChoukaiTrack) => {
    stopJapaneseSpeech();
    setIsPlayingTrack(false);
    setSelectedTrackId(track.id);
    setShowTrackTranslation(false);
    setBlindMode(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------------- Video & Subtitle Player Logic ----------------
  const timelineDuration = useMemo(() => {
    if (mediaKind !== "none" && Number.isFinite(duration) && duration > 0) {
      return duration;
    }
    if (cues.length > 0) {
      return cues[cues.length - 1].end;
    }
    return 0;
  }, [mediaKind, duration, cues]);
  timelineDurationRef.current = timelineDuration;

  const subtitleAnalysis = useMemo(() => {
    void onlineDictVersion;
    return analyzeSubtitleSession(cues, enrichedPersonalDict);
  }, [cues, enrichedPersonalDict, onlineDictVersion]);
  const timedWordsByCueIdRef = useRef(subtitleAnalysis.timedWordsByCueId);
  timedWordsByCueIdRef.current = subtitleAnalysis.timedWordsByCueId;

  const missingVocabWords = useMemo(
    () =>
      subtitleAnalysis.vocabulary.filter(
        (item) => !item.meaning?.trim() && !item.isGrammarPart
      ),
    [subtitleAnalysis.vocabulary]
  );

  const activeCue =
    activeCueIdx >= 0 && activeCueIdx < cues.length ? cues[activeCueIdx] : null;

  const activeTimedWords = useMemo(() => {
    if (!activeCue) return EMPTY_TIMED_WORDS;
    return subtitleAnalysis.timedWordsByCueId.get(activeCue.id) || EMPTY_TIMED_WORDS;
  }, [activeCue, subtitleAnalysis]);

  const activeLineTranslation = useMemo(() => {
    if (!activeCue) return null;
    return subtitleAnalysis.lineTranslationByCueId.get(activeCue.id) || null;
  }, [activeCue, subtitleAnalysis]);

  const activeLineGrammar = useMemo<CueGrammarPattern[]>(() => {
    if (!activeCue) return EMPTY_GRAMMAR_PATTERNS;
    return subtitleAnalysis.grammarByCueId.get(activeCue.id) || EMPTY_GRAMMAR_PATTERNS;
  }, [activeCue, subtitleAnalysis]);

  const syncActiveWordHighlightDom = useCallback((nextWordIdx: number) => {
    if (nextWordIdx === activeWordIdxRef.current) return;
    const prevEl = activeWordElsRef.current.get(activeWordIdxRef.current);
    if (prevEl) prevEl.classList.remove("lj-word-active");
    const nextEl = activeWordElsRef.current.get(nextWordIdx);
    if (nextEl) nextEl.classList.add("lj-word-active");
    activeWordIdxRef.current = nextWordIdx;
  }, []);

  useEffect(() => {
    const list = activeCue
      ? timedWordsByCueIdRef.current.get(activeCue.id) || EMPTY_TIMED_WORDS
      : EMPTY_TIMED_WORDS;
    const subTime = currentTimeRef.current - subtitleOffsetMsRef.current / 1000;
    const nextIdx =
      cueStrictlyActiveRef.current && activeCue
        ? findActiveWordIndexForSubTime(
            list,
            subTime,
            activeCue.start,
            activeCue.end
          )
        : -1;
    activeWordIdxRef.current = nextIdx;
    activeWordElsRef.current.forEach((el, idx) => {
      if (idx === nextIdx) el.classList.add("lj-word-active");
      else el.classList.remove("lj-word-active");
    });
  }, [activeCue, activeTimedWords]);

  const syncPlaybackHud = useCallback(
    (curTime: number, forceClockUpdate = false) => {
      currentTimeRef.current = curTime;
      const dur = timelineDurationRef.current;
      const ratio = dur > 0 ? Math.min(1, Math.max(0, curTime / dur)) : 0;
      if (scrubberFillRef.current) {
        scrubberFillRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (scrubberKnobRef.current) {
        scrubberKnobRef.current.style.left = `${ratio * 100}%`;
      }
      const flooredSec = Math.floor(Math.max(0, curTime));
      if (forceClockUpdate || flooredSec !== lastClockSecRef.current) {
        lastClockSecRef.current = flooredSec;
        if (timeClockRef.current) {
          timeClockRef.current.textContent = `${formatClock(curTime)} / ${formatClock(dur)}`;
        }
        if (scrubberRef.current) {
          scrubberRef.current.setAttribute(
            "aria-valuenow",
            String(Math.round(curTime))
          );
        }
      }

      const list = cuesRef.current;
      const idx = activeCueIdxRef.current;
      const subTime = curTime - subtitleOffsetMsRef.current / 1000;
      const curCue = idx >= 0 && idx < list.length ? list[idx] : null;
      const nextStrict = Boolean(
        curCue && subTime >= curCue.start - 0.05 && subTime <= curCue.end + 0.05
      );
      if (nextStrict !== cueStrictlyActiveRef.current) {
        cueStrictlyActiveRef.current = nextStrict;
        setCueStrictlyActive(nextStrict);
      }

      const curTwList = curCue
        ? timedWordsByCueIdRef.current.get(curCue.id) || EMPTY_TIMED_WORDS
        : EMPTY_TIMED_WORDS;
      const nextWordIdx =
        nextStrict && curCue
          ? findActiveWordIndexForSubTime(
              curTwList,
              subTime,
              curCue.start,
              curCue.end
            )
          : -1;
      syncActiveWordHighlightDom(nextWordIdx);
    },
    [syncActiveWordHighlightDom]
  );

  const applySubtitleOffsetMs = useCallback(
    (nextRaw: number) => {
      const clamped = Math.max(-120000, Math.min(120000, Math.round(nextRaw)));
      subtitleOffsetMsRef.current = clamped;
      setSubtitleOffsetMs(clamped);
      saveSubtitleOffsetMs(clamped);

      const list = cuesRef.current;
      if (list.length > 0) {
        const subTime = currentTimeRef.current - clamped / 1000;
        const found = findCueIndexForSubTime(list, subTime);
        if (found >= 0 && found !== activeCueIdxRef.current) {
          activeCueIdxRef.current = found;
          setActiveCueIdx(found);
          lastSpokenVirtualCueRef.current = -1;
        }
      }
      syncPlaybackHud(currentTimeRef.current, true);
    },
    [syncPlaybackHud]
  );

  useEffect(() => {
    if (mainTab === "player") {
      syncPlaybackHud(currentTimeRef.current, true);
    }
  }, [mainTab, timelineDuration, mediaKind, syncPlaybackHud]);

  const jumpToCue = useCallback(
    (index: number, autoSpeakIfVirtual = true) => {
      if (!cues.length) return;
      const clamped = Math.max(0, Math.min(cues.length - 1, index));
      const cue = cues[clamped];
      activeCueIdxRef.current = clamped;
      setActiveCueIdx(clamped);
      lastSpokenVirtualCueRef.current = -1;

      const offsetSec = subtitleOffsetMsRef.current / 1000;
      const maxDur = timelineDurationRef.current || Number.MAX_SAFE_INTEGER;
      const targetTime = Math.max(0, Math.min(maxDur, cue.start + offsetSec + 0.02));
      lastSyncedMediaTimeRef.current = targetTime;
      syncPlaybackHud(targetTime, true);

      const mediaEl = getActiveMediaEl();
      if (mediaEl) {
        mediaEl.currentTime = targetTime;
      } else if (autoSpeakIfVirtual && isPlayingMedia) {
        lastSpokenVirtualCueRef.current = cue.id;
        speakJapanese(cue.text, playbackRate);
      }
      flashNotice(`Line ${clamped + 1} / ${cues.length}`);
    },
    [cues, getActiveMediaEl, isPlayingMedia, playbackRate, flashNotice, syncPlaybackHud]
  );

  const handleWordClickInSubtitle = useCallback(
    (
      wordStart: number,
      tok: SentenceWordToken,
      el: HTMLElement,
      cueIndex?: number
    ) => {
      const offsetSec = subtitleOffsetMsRef.current / 1000;
      const maxDur = timelineDurationRef.current || Number.MAX_SAFE_INTEGER;
      const targetTime = Math.max(0, Math.min(maxDur, wordStart + offsetSec + 0.01));
      if (cueIndex !== undefined && cueIndex >= 0 && cueIndex < cuesRef.current.length) {
        activeCueIdxRef.current = cueIndex;
        setActiveCueIdx(cueIndex);
      }
      lastSyncedMediaTimeRef.current = targetTime;
      syncPlaybackHud(targetTime, true);
      const mediaEl = getActiveMediaEl();
      if (mediaEl) {
        mediaEl.currentTime = targetTime;
      }
      openWordTap(tok, el, mediaTitle, true);
    },
    [getActiveMediaEl, openWordTap, mediaTitle, syncPlaybackHud]
  );

  const handleJumpAndPlayCue = useCallback(
    (cueId: number, cueText: string) => {
      jumpToCue(cueId, false);
      const mediaEl = getActiveMediaEl();
      if (mediaEl) {
        mediaEl.play().catch(() => {});
        setIsPlayingMedia(true);
      } else {
        speakJapanese(cueText, playbackRate);
      }
    },
    [jumpToCue, getActiveMediaEl, playbackRate]
  );

  const handleToggleCueTranslation = useCallback((cueId: number) => {
    setRevealedCueTranslations((prev) => ({
      ...prev,
      [cueId]: !prev[cueId],
    }));
  }, []);

  const handleToggleCueGrammar = useCallback((cueId: number) => {
    setRevealedCueGrammars((prev) => ({
      ...prev,
      [cueId]: !prev[cueId],
    }));
  }, []);

  const toggleMediaPlayPause = useCallback(() => {
    const mediaEl = getActiveMediaEl();
    if (mediaEl) {
      if (mediaEl.paused) {
        mediaEl.playbackRate = playbackRate;
        mediaEl.play().catch(() => {});
        setIsPlayingMedia(true);
        revealControlsTemporarily(2200);
      } else {
        mediaEl.pause();
        syncPlaybackHud(mediaEl.currentTime, true);
        setIsPlayingMedia(false);
        setControlsVisible(true);
      }
      return;
    }

    if (!cues.length) return;
    if (isPlayingMedia) {
      stopJapaneseSpeech();
      setIsPlayingMedia(false);
      setControlsVisible(true);
    } else {
      lastSpokenVirtualCueRef.current = -1;
      if (currentTimeRef.current >= timelineDuration - 0.1) {
        syncPlaybackHud(0, true);
        activeCueIdxRef.current = 0;
        setActiveCueIdx(0);
      }
      setIsPlayingMedia(true);
      revealControlsTemporarily(2200);
    }
  }, [
    getActiveMediaEl,
    playbackRate,
    cues.length,
    isPlayingMedia,
    timelineDuration,
    revealControlsTemporarily,
    syncPlaybackHud,
  ]);

  const stepSeek = useCallback(
    (delta: number) => {
      const mediaEl = getActiveMediaEl();
      const dur = timelineDurationRef.current || 0;
      const baseTime = mediaEl ? mediaEl.currentTime : currentTimeRef.current;
      const next = Math.max(0, Math.min(dur, baseTime + delta));
      lastSyncedMediaTimeRef.current = next;

      if (mediaEl) {
        mediaEl.currentTime = next;
      }

      const list = cuesRef.current;
      if (list.length) {
        const subTime = next - subtitleOffsetMsRef.current / 1000;
        const found = findCueIndexForSubTime(list, subTime);
        if (found >= 0 && found !== activeCueIdxRef.current) {
          activeCueIdxRef.current = found;
          setActiveCueIdx(found);
          lastSpokenVirtualCueRef.current = -1;
        }
      }

      syncPlaybackHud(next, true);
      revealControlsTemporarily(2400);
      if (Math.abs(delta) === 10) {
        triggerSeekBurst(delta < 0 ? "left" : "right", Math.abs(delta));
      } else {
        flashNotice(`${delta > 0 ? "+" : ""}${delta}s`);
      }
    },
    [
      getActiveMediaEl,
      revealControlsTemporarily,
      flashNotice,
      triggerSeekBurst,
      syncPlaybackHud,
    ]
  );

  // Virtual timeline driver when playing in Sample / Subtitle-Only mode (60fps ref-based HUD updates without React re-renders)
  useEffect(() => {
    if (mediaKind !== "none" || !isPlayingMedia || cues.length === 0) {
      return undefined;
    }

    const speakInitialCue = () => {
      const curIdx = activeCueIdxRef.current;
      const curCue = cues[curIdx];
      if (curCue && lastSpokenVirtualCueRef.current !== curCue.id) {
        lastSpokenVirtualCueRef.current = curCue.id;
        speakJapanese(curCue.text, playbackRate);
      }
    };
    speakInitialCue();

    let lastRaf = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const dtSec = Math.min(0.1, Math.max(0, (now - lastRaf) / 1000));
      lastRaf = now;

      let next = currentTimeRef.current + dtSec * playbackRate;
      const offsetSec = subtitleOffsetMsRef.current / 1000;
      const curIdx = activeCueIdxRef.current;

      if (loopLine && curIdx >= 0 && cues[curIdx]) {
        const cur = cues[curIdx];
        if (next - offsetSec >= cur.end) {
          lastSpokenVirtualCueRef.current = -1;
          next = Math.max(0, cur.start + offsetSec);
        }
      }

      if (next >= timelineDuration) {
        stopJapaneseSpeech();
        syncPlaybackHud(timelineDuration, true);
        setIsPlayingMedia(false);
        return;
      }

      const subTime = next - offsetSec;
      const found = findCueIndexForSubTime(cues, subTime);
      if (found >= 0 && found !== activeCueIdxRef.current) {
        activeCueIdxRef.current = found;
        setActiveCueIdx(found);
        const nextCue = cues[found];
        if (nextCue && lastSpokenVirtualCueRef.current !== nextCue.id) {
          lastSpokenVirtualCueRef.current = nextCue.id;
          speakJapanese(nextCue.text, playbackRate);
        }
      }

      syncPlaybackHud(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    mediaKind,
    isPlayingMedia,
    cues,
    playbackRate,
    loopLine,
    timelineDuration,
    syncPlaybackHud,
  ]);

  // Sync playbackRate / volume / mute to <video> or <audio>
  useEffect(() => {
    const mediaEl = getActiveMediaEl();
    if (!mediaEl) return;
    mediaEl.playbackRate = playbackRate;
    mediaEl.volume = volume;
    mediaEl.muted = isMuted;
  }, [getActiveMediaEl, playbackRate, volume, isMuted]);

  const handleMediaTimeUpdate = useCallback(() => {
    const mediaEl = getActiveMediaEl();
    if (!mediaEl) return;
    const curTime = mediaEl.currentTime;
    const list = cuesRef.current;
    const offsetSec = subtitleOffsetMsRef.current / 1000;

    if (list.length) {
      const curIdx = activeCueIdxRef.current;
      if (loopLine && curIdx >= 0 && list[curIdx]) {
        const cur = list[curIdx];
        if (curTime - offsetSec >= cur.end) {
          const restart = Math.max(0, cur.start + offsetSec);
          mediaEl.currentTime = restart;
          lastSyncedMediaTimeRef.current = restart;
          syncPlaybackHud(restart, true);
          return;
        }
      }

      const found = findCueIndexForSubTime(list, curTime - offsetSec);
      if (found >= 0 && found !== curIdx) {
        activeCueIdxRef.current = found;
        setActiveCueIdx(found);
      }
    }

    if (Math.abs(curTime - lastSyncedMediaTimeRef.current) >= 0.014) {
      lastSyncedMediaTimeRef.current = curTime;
      syncPlaybackHud(curTime);
    }
  }, [getActiveMediaEl, loopLine, syncPlaybackHud]);

  // High-frequency requestAnimationFrame loop for smooth 60fps scrubber & clock without React tree re-renders
  useEffect(() => {
    if (mediaKind === "none" || !isPlayingMedia) return undefined;
    let rafId = 0;
    const tick = () => {
      handleMediaTimeUpdate();
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mediaKind, isPlayingMedia, handleMediaTimeUpdate]);

  const loadLocalMediaFile = (file: File) => {
    stopJapaneseSpeech();
    setIsPlayingMedia(false);
    setControlsVisible(true);
    if (mediaUrl) {
      try {
        URL.revokeObjectURL(mediaUrl);
      } catch {
        // ignore
      }
    }
    const nextUrl = URL.createObjectURL(file);
    const isAudio =
      file.type.startsWith("audio/") ||
      /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name);
    setMediaUrl(nextUrl);
    setMediaKind(isAudio ? "audio" : "video");
    setVideoAspect(null);
    setMediaTitle(file.name);
    lastSyncedMediaTimeRef.current = -1;
    syncPlaybackHud(0, true);
    flashNotice(isAudio ? "Audio Loaded" : "Video Loaded");
  };

  const applyParsedSubtitles = (parsed: SubtitleCue[], label: string) => {
    cuesRef.current = parsed;
    setCues(parsed);
    const nextIdx = parsed.length ? 0 : -1;
    activeCueIdxRef.current = nextIdx;
    setActiveCueIdx(nextIdx);
    setShowActiveLineTranslation(false);
    setRevealedCueTranslations({});
    setShowActiveLineGrammar(false);
    setRevealedCueGrammars({});
    lastSpokenVirtualCueRef.current = -1;
    lastSyncedMediaTimeRef.current = -1;
    if (mediaKind === "none" && parsed.length > 0) {
      const endDur = parsed[parsed.length - 1].end;
      timelineDurationRef.current = endDur;
      setDuration(endDur);
      syncPlaybackHud(0, true);
    }
    const withMeaningCount = parsed.filter((c) =>
      Boolean(c.translation || c.translationUr || c.translationSd)
    ).length;
    flashNotice(
      parsed.length
        ? withMeaningCount > 0
          ? `${parsed.length} Lines + ${withMeaningCount} Meanings (${label})`
          : `${parsed.length} Subtitle Lines (${label})`
        : "No Valid Subtitles Found"
    );
  };

  const mergeTranslationText = (rawText: string, fileName: string) => {
    const base = cuesRef.current;
    if (!base.length) {
      flashNotice("Load Japanese subtitles first");
      return;
    }
    const transCues = parseTranslationSubtitleText(rawText);
    if (!transCues.length) {
      flashNotice(`No translations found in ${fileName}`);
      return;
    }
    const { merged, matchedCount } = mergeTranslationCues(base, transCues);
    if (matchedCount === 0) {
      flashNotice(`Timestamps didn't match (${fileName})`);
      return;
    }
    cuesRef.current = merged;
    setCues(merged);
    setShowActiveLineTranslation(true);
    flashNotice(`Merged ${matchedCount}/${base.length} Meanings (${fileName})`);
  };

  const loadLocalSubFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rawText = String(ev.target?.result || "");
      const parsed = parseSubtitleText(rawText);
      const hasAnyJapaneseInFile = parsed.some((c) => JP_CHAR_RE.test(c.text));
      const hasJapaneseBaseLoaded = cuesRef.current.some((c) =>
        JP_CHAR_RE.test(c.text)
      );
      if (!hasAnyJapaneseInFile && parsed.length > 0 && hasJapaneseBaseLoaded) {
        mergeTranslationText(rawText, file.name);
        return;
      }
      applyParsedSubtitles(parsed, file.name);
    };
    reader.readAsText(file);
  };

  const loadTranslationSubFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      mergeTranslationText(String(ev.target?.result || ""), file.name);
    };
    reader.readAsText(file);
  };

  const handleApplyPastedSubtitles = () => {
    const parsed = parseSubtitleText(pasteSubsDraft);
    if (!parsed.length) {
      flashNotice("Paste .srt, .vtt, or Japanese lines");
      return;
    }
    applyParsedSubtitles(parsed, "Pasted Subtitles");
    setPasteSubsOpen(false);
    setDeckTab("subtitles");
  };

  const handleLoadSampleSession = () => {
    stopJapaneseSpeech();
    const mediaEl = getActiveMediaEl();
    if (mediaEl) mediaEl.pause();
    if (mediaUrl) {
      try {
        URL.revokeObjectURL(mediaUrl);
      } catch {
        // ignore
      }
    }
    setMediaUrl(null);
    setMediaKind("none");
    setVideoAspect(null);
    setMediaTitle("Sample Japanese Dialogue");
    cuesRef.current = SAMPLE_CUES;
    setCues(SAMPLE_CUES);
    activeCueIdxRef.current = 0;
    setActiveCueIdx(0);
    setShowActiveLineTranslation(false);
    setRevealedCueTranslations({});
    timelineDurationRef.current = 16;
    setDuration(16);
    setIsPlayingMedia(false);
    lastSpokenVirtualCueRef.current = -1;
    lastSyncedMediaTimeRef.current = -1;
    syncPlaybackHud(0, true);
    flashNotice("Sample Ready — Press Play");
  };

  const handleMediaInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) loadLocalMediaFile(file);
  };

  const handleSubInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) loadLocalSubFile(file);
  };

  const handleTranslationSubInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) loadTranslationSubFile(file);
  };

  const handleStageDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer?.files;
    if (!files || !files.length) return;
    const subFiles: File[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      if (/\.(srt|vtt)$/i.test(f.name)) {
        subFiles.push(f);
      } else if (
        f.type.startsWith("video/") ||
        f.type.startsWith("audio/") ||
        /\.(mp4|mkv|webm|mov|mp3|wav|m4a|ogg|aac)$/i.test(f.name)
      ) {
        loadLocalMediaFile(f);
      }
    }
    if (subFiles.length === 1) {
      loadLocalSubFile(subFiles[0]);
    } else if (subFiles.length > 1) {
      // If multiple .srt/.vtt files are dropped together, process likely base Japanese track first
      const transHintRe = /(?:^|[._-])(en|eng|english|ur|urdu|sd|sindhi|trans|meaning)(?:[._-]|$)/i;
      const ordered = [...subFiles].sort(
        (a, b) => Number(transHintRe.test(a.name)) - Number(transHintRe.test(b.name))
      );
      ordered.forEach((f, idx) => {
        if (idx === 0) {
          loadLocalSubFile(f);
        } else {
          window.setTimeout(() => loadLocalSubFile(f), 60 * idx);
        }
      });
    }
  };

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = scrubberRef.current;
      const dur = timelineDurationRef.current;
      if (!el || dur <= 0) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const target = ratio * dur;
      lastSyncedMediaTimeRef.current = target;
      const mediaEl = getActiveMediaEl();
      if (mediaEl) {
        mediaEl.currentTime = target;
      }
      const list = cuesRef.current;
      if (list.length) {
        const subTime = target - subtitleOffsetMsRef.current / 1000;
        const found = findCueIndexForSubTime(list, subTime);
        if (found >= 0 && found !== activeCueIdxRef.current) {
          activeCueIdxRef.current = found;
          setActiveCueIdx(found);
          lastSpokenVirtualCueRef.current = -1;
        }
      }
      syncPlaybackHud(target, true);
      revealControlsTemporarily(2500);
    },
    [getActiveMediaEl, revealControlsTemporarily, syncPlaybackHud]
  );

  // Scrubber drag listeners (supports both mouse and mobile touch)
  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      if (isScrubbingRef.current) seekFromClientX(ev.clientX);
    };
    const onUp = () => {
      isScrubbingRef.current = false;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [seekFromClientX]);

  // Keyboard shortcuts when Video & Subtitles tab is active (never re-binds during playback)
  useEffect(() => {
    if (mainTab !== "player") return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (tappedWordPopup || addWordOpen || activeKanjiModal) return;

      if (e.code === "Space") {
        e.preventDefault();
        toggleMediaPlayPause();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        stepSeek(-5);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        stepSeek(5);
      } else if (e.code === "KeyJ") {
        e.preventDefault();
        stepSeek(-10);
      } else if (e.code === "KeyL") {
        e.preventDefault();
        stepSeek(10);
      } else if (e.key === "[" || e.key === "{") {
        const cur = activeCueIdxRef.current;
        jumpToCue(cur > 0 ? cur - 1 : 0);
      } else if (e.key === "]" || e.key === "}") {
        jumpToCue(activeCueIdxRef.current + 1);
      } else if (e.key === "r" || e.key === "R") {
        setLoopLine((v) => !v);
      } else if (e.key === "m" || e.key === "M") {
        setIsMuted((v) => !v);
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if (e.key === "Escape" && isPseudoFullscreen) {
        setIsPseudoFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    mainTab,
    tappedWordPopup,
    addWordOpen,
    activeKanjiModal,
    toggleMediaPlayPause,
    stepSeek,
    jumpToCue,
    toggleFullscreen,
    isPseudoFullscreen,
  ]);

  const filteredCues = useMemo(() => {
    const q = deckQuery.trim().toLowerCase();
    if (!q) return cues;
    return cues.filter((c) => c.text.toLowerCase().includes(q));
  }, [cues, deckQuery]);

  const coreVocabCount = useMemo(
    () => subtitleAnalysis.vocabulary.filter((v) => !v.isGrammarPart).length,
    [subtitleAnalysis.vocabulary]
  );

  const filteredExtractedVocab = useMemo(() => {
    const raw = deckQuery.trim();
    const q = raw.toLowerCase();
    return subtitleAnalysis.vocabulary.filter((item) => {
      if (!includeParticlesInVocab && item.isGrammarPart) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.romaji.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.urduMeaning || "").includes(raw) ||
        (item.sindhiMeaning || "").includes(raw)
      );
    });
  }, [subtitleAnalysis.vocabulary, includeParticlesInVocab, deckQuery]);

  const grammarLevelCounts = useMemo(
    () => ({
      ALL: subtitleAnalysis.grammarPatterns.length,
      N5: subtitleAnalysis.grammarPatterns.filter((g) => g.rule.level === "N5")
        .length,
      N4: subtitleAnalysis.grammarPatterns.filter((g) => g.rule.level === "N4")
        .length,
    }),
    [subtitleAnalysis.grammarPatterns]
  );

  const filteredDetectedGrammar = useMemo(() => {
    const raw = deckQuery.trim();
    const q = raw.toLowerCase();
    return subtitleAnalysis.grammarPatterns.filter((item) => {
      if (grammarLevelFilter !== "ALL" && item.rule.level !== grammarLevelFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.rule.pattern.toLowerCase().includes(q) ||
        item.rule.kana.toLowerCase().includes(q) ||
        item.rule.romaji.toLowerCase().includes(q) ||
        item.rule.meaning.toLowerCase().includes(q) ||
        item.rule.category.toLowerCase().includes(q) ||
        (item.rule.meaningUr || "").includes(raw) ||
        (item.rule.meaningSd || "").includes(raw) ||
        item.matches.some((m) => m.text.toLowerCase().includes(q))
      );
    });
  }, [subtitleAnalysis.grammarPatterns, grammarLevelFilter, deckQuery]);

  const filteredSavedWords = useMemo(() => {
    const raw = deckQuery.trim();
    const q = raw.toLowerCase();
    if (!q) return enrichedPersonalDict;
    return enrichedPersonalDict.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.reading.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        (w.urduMeaning || "").includes(raw) ||
        (w.sindhiMeaning || "").includes(raw)
    );
  }, [enrichedPersonalDict, deckQuery]);

  const handleSaveAllExtractedVocab = (items: SubtitleVocabItem[]) => {
    const valid = items.filter((it) => it.meaning && !personalWordSet.has(it.word));
    if (!valid.length) {
      flashNotice("All visible words already saved");
      return;
    }
    setPersonalDict((prev) => {
      const existing = new Set(prev.map((w) => w.word));
      const additions: PersonalDictWord[] = [];
      const now = Date.now();
      valid.forEach((it, idx) => {
        if (existing.has(it.word)) return;
        existing.add(it.word);
        additions.push({
          id: `${it.word}-${now + idx}`,
          word: it.word,
          reading: it.reading,
          romaji: it.romaji,
          meaning: it.meaning,
          meaningUrRo: it.meaningUrRo,
          urduMeaning: it.urduMeaning,
          sindhiMeaning: it.sindhiMeaning,
          sourceStoryTitle: mediaTitle || "Choukai Video",
          remembered: false,
          addedAt: now + idx,
        });
      });
      const next = [...additions, ...prev];
      savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
      return next;
    });
    flashNotice(`Saved ${valid.length} words to My Dictionary`);
  };

  const handleBulkImportWords = useCallback(
    (rows: ParsedBulkWordRow[]): number => {
      if (!rows.length) return 0;
      let addedCount = 0;
      setPersonalDict((prev) => {
        const byWord = new Map(prev.map((w) => [w.word, w]));
        const now = Date.now();
        rows.forEach((r, idx) => {
          const existing = byWord.get(r.word);
          if (existing) {
            byWord.set(r.word, {
              ...existing,
              reading: r.reading || existing.reading,
              romaji: r.romaji || existing.romaji,
              meaning: r.meaning || existing.meaning,
              urduMeaning: r.urduMeaning || existing.urduMeaning,
              sindhiMeaning: r.sindhiMeaning || existing.sindhiMeaning,
              note: r.note || existing.note,
            });
          } else {
            addedCount += 1;
            byWord.set(r.word, {
              id: `${r.word}-${now + idx}`,
              word: r.word,
              reading: r.reading || r.word,
              romaji: r.romaji || "",
              meaning: r.meaning || r.reading || r.word,
              urduMeaning: r.urduMeaning,
              sindhiMeaning: r.sindhiMeaning,
              note: r.note,
              sourceStoryTitle: mediaTitle || "Imported List",
              remembered: false,
              addedAt: now + idx,
            });
          }
        });
        const next = Array.from(byWord.values()).sort(
          (a, b) => b.addedAt - a.addedAt
        );
        savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
        return next;
      });
      setOnlineDictVersion((v) => v + 1);
      flashNotice(`Imported ${rows.length} words to My Dictionary`);
      return addedCount;
    },
    [mediaTitle, flashNotice]
  );

  const handleBatchLookupMissing = async () => {
    if (batchLookupState.running || !missingVocabWords.length) return;
    const targets = missingVocabWords.map((w) => w.word);
    setBatchLookupState({ running: true, done: 0, total: targets.length });
    const { foundCount, total } = await batchLookupMissingWords(targets, {
      includeUrdu: explanationLang === "all" || explanationLang === "ur",
      includeSindhi: explanationLang === "all" || explanationLang === "sd",
      onProgress: (done, t) => {
        setBatchLookupState({ running: true, done, total: t });
      },
    });
    setBatchLookupState({ running: false, done: 0, total: 0 });
    setOnlineDictVersion((v) => v + 1);
    flashNotice(
      foundCount > 0
        ? `Found ${foundCount}/${total} missing meanings!`
        : "No new online meanings found (check connection)"
    );
  };

  const exportSavedWordsJson = () => {
    const blob = new Blob([JSON.stringify(enrichedPersonalDict, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "choukai_saved_words.json";
    a.click();
    window.setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }, 1000);
  };

  const scrubberCueMarkers = useMemo(() => {
    if (timelineDuration <= 0 || cues.length === 0) return null;
    const offsetSec = subtitleOffsetMs / 1000;
    return cues.map((c) => {
      const leftPct = Math.min(
        100,
        Math.max(0, ((c.start + offsetSec) / timelineDuration) * 100)
      );
      return (
        <span
          key={c.id}
          className="absolute top-0 bottom-0 w-0.5 bg-white/55"
          style={{ left: `${leftPct}%` }}
        />
      );
    });
  }, [cues, timelineDuration, subtitleOffsetMs]);

  const pctTracksDone = CHOUKAI_TRACKS.length
    ? Math.round((trackStats.COMPLETED / CHOUKAI_TRACKS.length) * 100)
    : 0;

  return (
    <div className="lj-container space-y-3">
      {/* Unified Choukai Top Navigation Bar (matches Dokkai & Mock Test) */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border p-2.5 sm:px-4"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--neu-surface-grad)",
          boxShadow: "var(--neu-raised-sm)",
        }}
      >
        <div className="lj-tab-row">
          <button
            type="button"
            onClick={() => {
              stopJapaneseSpeech();
              setIsPlayingMedia(false);
              setIsPlayingTrack(false);
              setMainTab("tracks");
            }}
            className={`lj-tab-btn ${mainTab === "tracks" ? "lj-tab-btn--active" : ""}`}
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>Listening Tracks ({CHOUKAI_TRACKS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopJapaneseSpeech();
              setIsPlayingTrack(false);
              setSelectedTrackId(null);
              setMainTab("player");
            }}
            className={`lj-tab-btn ${mainTab === "player" ? "lj-tab-btn--active" : ""}`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Video &amp; Subtitles</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopJapaneseSpeech();
              setIsPlayingMedia(false);
              setIsPlayingTrack(false);
              setMainTab("dictionary");
            }}
            className={`lj-tab-btn ${mainTab === "dictionary" ? "lj-tab-btn--active" : ""}`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>My Dictionary ({enrichedPersonalDict.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDictWord(null);
            setAddWordPrefill("");
            setAddWordReadingPrefill("");
            setAddWordOpen(true);
          }}
          className="lj-cta-btn"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Word to Dictionary</span>
        </button>
      </div>

      {/* ===================== TAB 1: GUIDED LISTENING TRACKS ===================== */}
      {mainTab === "tracks" && (
        <>
          {activeTrack ? (
            <div className="space-y-5">
              {/* Top Track Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopJapaneseSpeech();
                    setIsPlayingTrack(false);
                    setSelectedTrackId(null);
                  }}
                  className="lj-tab-btn"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Tracks</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      toggleTrackCompleted(activeTrack.id)
                    }
                    className={`lj-tab-btn ${
                      completedTrackSet.has(activeTrack.id)
                        ? "lj-tab-btn--active"
                        : ""
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {completedTrackSet.has(activeTrack.id)
                        ? "Understood ✓"
                        : "Mark Understood"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Active Track Card */}
              <section
                className="rounded-2xl border p-5 sm:p-7 space-y-5"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--neu-surface-grad)",
                  boxShadow: "var(--neu-raised-sm)",
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div
                      className="text-xs font-bold tracking-wide"
                      style={{ color: "var(--lj-accent)" }}
                    >
                      {activeTrack.level}
                      {activeTrack.category ? ` · ${activeTrack.category}` : ""}
                      {" · "}
                      {activeTrack.jpLabel}
                    </div>
                    <h2 className="text-xl font-bold sm:text-2xl">
                      {activeTrack.title}
                    </h2>
                  </div>

                  {/* Audio Speed & Play Deck */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="flex items-center gap-1 rounded-xl border p-1"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-inset)",
                      }}
                    >
                      {[0.75, 0.85, 1.0, 1.15].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setTrackRate(r)}
                          className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors"
                          style={
                            trackRate === r
                              ? {
                                  background: "var(--lj-accent)",
                                  color: "#ffffff",
                                }
                              : { color: "var(--lj-muted)" }
                          }
                        >
                          {r}×
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleTrackAudio(activeTrack)}
                      className="lj-cta-btn"
                    >
                      {isPlayingTrack ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                      <span>
                        {isPlayingTrack ? "Stop Audio" : "Play Track Audio"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Transcript Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {onToggleFurigana && (
                    <button
                      type="button"
                      onClick={onToggleFurigana}
                      className={`lj-tab-btn text-xs ${showFurigana ? "lj-tab-btn--active" : ""}`}
                    >
                      <span>{showFurigana ? "Hide Furigana" : "Show Furigana"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setBlindMode((v) => !v)}
                    className={`lj-tab-btn text-xs ${blindMode ? "lj-tab-btn--active" : ""}`}
                  >
                    {blindMode ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {blindMode
                        ? "Reveal Transcript"
                        : "Blind Test (Hide Text)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTrackTranslation((v) => !v)}
                    className={`lj-tab-btn text-xs ${showTrackTranslation ? "lj-tab-btn--active" : ""}`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>
                      {showTrackTranslation
                        ? "Hide Translation"
                        : "Show Translation"}
                    </span>
                  </button>
                </div>

                {/* Interactive Tappable Transcript */}
                <div
                  className="rounded-xl border p-4 sm:p-5 space-y-3"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    <span>
                      Tap any Japanese word to inspect English, اردو, سنڌي &amp; Kanji details
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlayingTrack(true);
                        speakJapanese(
                          stripFuriganaBrackets(activeTrack.transcriptJp),
                          0.72,
                          () => setIsPlayingTrack(false)
                        );
                      }}
                      className="cursor-pointer inline-flex items-center gap-1 font-semibold hover:opacity-80"
                      style={{ color: "var(--lj-accent)" }}
                    >
                      <SpeakerGlyph className="h-3.5 w-3.5" />
                      <span>Slow 0.7×</span>
                    </button>
                  </div>

                  <div
                    className={`font-[var(--font-jp)] text-lg sm:text-xl leading-[2.2] transition-all ${
                      blindMode ? "blur-md select-none hover:blur-none" : ""
                    }`}
                  >
                    {activeTrackTokens.map((tok, idx) =>
                      tok.isPunctuation ? (
                        <span key={idx} className="mx-0.5">
                          {tok.surface}
                        </span>
                      ) : (
                        <button
                          key={idx}
                          type="button"
                          onClick={(e) =>
                            openWordTap(tok, e.currentTarget, activeTrack.title)
                          }
                          className={`lj-word-chip mx-0.5 inline-block cursor-pointer rounded-md px-1 py-0.5 hover:bg-black/10 dark:hover:bg-white/10 ${
                            personalWordSet.has(tok.surface)
                              ? "underline decoration-emerald-500 decoration-2 underline-offset-4"
                              : ""
                          }`}
                        >
                          {showFurigana &&
                          tok.reading &&
                          tok.reading !== tok.surface ? (
                            <ruby>
                              {tok.surface}
                              <rp>(</rp>
                              <rt
                                className="text-[11px] font-medium"
                                style={{ color: "var(--lj-accent)" }}
                              >
                                {tok.reading}
                              </rt>
                              <rp>)</rp>
                            </ruby>
                          ) : (
                            tok.surface
                          )}
                        </button>
                      )
                    )}
                  </div>

                  {showTrackTranslation && (
                    <div
                      className="border-t pt-3 space-y-2 text-sm"
                      style={{ borderColor: "var(--lj-border)" }}
                    >
                      {showRomaji && activeTrack.romaji && (
                        <div
                          className="text-xs italic"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          {activeTrack.romaji}
                        </div>
                      )}
                      {activeTrack.en && (
                        <div className="font-medium">{activeTrack.en}</div>
                      )}
                      {activeTrack.ur && (
                        <div
                          dir="rtl"
                          lang="ur"
                          className="leading-relaxed font-semibold"
                          style={{
                            color: "var(--lj-accent)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          اردو: {activeTrack.ur}
                        </div>
                      )}
                      {activeTrack.sd && (
                        <div
                          dir="rtl"
                          lang="sd"
                          className="leading-relaxed font-semibold"
                          style={{
                            color: "var(--lj-text)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          سنڌي: {activeTrack.sd}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Listening Comprehension Check */}
                <div className="space-y-3 pt-1">
                  <div
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: "var(--lj-accent)" }}
                  >
                    Comprehension Question
                  </div>
                  <div className="text-base font-bold">{activeTrack.question}</div>

                  <div className="grid grid-cols-1 gap-2">
                    {activeTrack.options.map((opt, oIdx) => {
                      const chosen = trackAnswers[activeTrack.id];
                      const isSubmitted = Boolean(
                        trackSubmitted[activeTrack.id]
                      );
                      const isCorrect = oIdx === activeTrack.answerIndex;
                      const isSelected = chosen === oIdx;

                      let borderColor = "var(--lj-border)";
                      let bg = "var(--lj-inset)";
                      if (isSubmitted) {
                        if (isCorrect) {
                          borderColor = "#10B981";
                          bg = "rgba(16, 185, 129, 0.14)";
                        } else if (isSelected) {
                          borderColor = "#E11D48";
                          bg = "rgba(225, 29, 72, 0.12)";
                        }
                      } else if (isSelected) {
                        borderColor = "var(--lj-accent)";
                        bg = "rgba(109, 40, 217, 0.08)";
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setTrackAnswers((prev) => ({
                              ...prev,
                              [activeTrack.id]: oIdx,
                            }));
                            setTrackSubmitted((prev) => ({
                              ...prev,
                              [activeTrack.id]: true,
                            }));
                            if (oIdx === activeTrack.answerIndex) {
                              toggleTrackCompleted(activeTrack.id, true);
                            }
                          }}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors"
                          style={{ borderColor, background: bg }}
                        >
                          <span>{opt}</span>
                          {isSubmitted && isCorrect && (
                            <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Bottom Track Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeTrackIdx <= 0}
                  onClick={() => {
                    if (activeTrackIdx > 0) {
                      openTrack(CHOUKAI_TRACKS[activeTrackIdx - 1]);
                    }
                  }}
                  className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous Track</span>
                </button>

                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: "var(--lj-muted)" }}
                >
                  Track {activeTrackIdx + 1} of {CHOUKAI_TRACKS.length}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    toggleTrackCompleted(activeTrack.id, true);
                    if (activeTrackIdx < CHOUKAI_TRACKS.length - 1) {
                      openTrack(CHOUKAI_TRACKS[activeTrackIdx + 1]);
                    } else {
                      stopJapaneseSpeech();
                      setIsPlayingTrack(false);
                      setSelectedTrackId(null);
                    }
                  }}
                  className="lj-cta-btn"
                >
                  <span>
                    {activeTrackIdx < CHOUKAI_TRACKS.length - 1
                      ? "Mark Understood & Next"
                      : "Finish Tracks"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filter & Progress Toolbar (matches DokkaiStudio) */}
              <div
                className="rounded-2xl border p-4 sm:p-5 space-y-4"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--neu-surface-grad)",
                  boxShadow: "var(--neu-raised-sm)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="lj-tab-row">
                    {(
                      [
                        ["ALL", `All (${trackStats.ALL})`],
                        ["N5", `N5 (${trackStats.N5})`],
                        ["N4", `N4 (${trackStats.N4})`],
                        ["N3", `N3 (${trackStats.N3})`],
                        ["COMPLETED", `Understood ✓ (${trackStats.COMPLETED})`],
                      ] as Array<[TrackLevelFilter, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setLevelFilter(id)}
                        className={`lj-tab-btn ${levelFilter === id ? "lj-tab-btn--active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div
                    className="relative flex w-full items-center sm:w-64 rounded-xl border px-3 py-2"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                    }}
                  >
                    <Search
                      className="mr-2 h-4 w-4 shrink-0"
                      style={{ color: "var(--lj-muted)" }}
                    />
                    <input
                      type="search"
                      value={trackSearch}
                      onChange={(e) => setTrackSearch(e.target.value)}
                      placeholder="Search listening tracks..."
                      aria-label="Search Choukai listening tracks"
                      className="w-full bg-transparent text-xs outline-none"
                      style={{ color: "var(--lj-text)" }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="ns-progress-track">
                    <div
                      className="ns-progress-fill-blue"
                      style={{ width: `${pctTracksDone}%` }}
                    />
                  </div>
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    <span>
                      Showing {filteredTracks.length} of {CHOUKAI_TRACKS.length}{" "}
                      listening tracks
                    </span>
                    <span className="tabular-nums">
                      {trackStats.COMPLETED} / {CHOUKAI_TRACKS.length} Understood ({pctTracksDone}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Listening Track Cards Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTracks.map((track) => {
                  const isDone = completedTrackSet.has(track.id);
                  return (
                    <article
                      key={track.id}
                      className="lj-cv-card flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:p-5 transition-colors"
                      style={{
                        borderColor: isDone
                          ? "rgba(16, 185, 129, 0.6)"
                          : "var(--lj-border)",
                        background: "var(--neu-surface-grad)",
                        boxShadow: "var(--neu-raised-sm)",
                      }}
                    >
                      <div className="space-y-2">
                        <div
                          className="flex items-center justify-between gap-2 text-xs font-bold"
                          style={{ color: "var(--lj-accent)" }}
                        >
                          <span>
                            {track.level}
                            {track.category ? ` · ${track.category}` : ""} ·{" "}
                            {track.jpLabel}
                          </span>
                          {isDone && (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              ✓ Understood
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold leading-snug">
                          {track.title}
                        </h3>

                        <p
                          className="text-xs leading-relaxed line-clamp-2"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          {track.en}
                        </p>
                      </div>

                      <div
                        className="flex items-center justify-between gap-2 border-t pt-3"
                        style={{ borderColor: "var(--lj-border)" }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            speakJapanese(
                              stripFuriganaBrackets(track.transcriptJp),
                              trackRate
                            )
                          }
                          className="ns-mini-btn w-auto px-2.5 gap-1.5 text-xs font-semibold"
                          title="Quick listen"
                        >
                          <SpeakerGlyph className="h-3.5 w-3.5" />
                          <span>Listen</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openTrack(track)}
                          className="lj-tab-btn lj-tab-btn--active text-xs"
                        >
                          <span>Open Track</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* ===================== TAB 2: VIDEO & SUBTITLE WORKBENCH ===================== */}
      {mainTab === "player" && (
        <div className="space-y-3">
          {/* Compact Media & Subtitle Loader Bar */}
          <div
            className="space-y-2 rounded-2xl border px-3 py-2 sm:px-4"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*,audio/*,.mp4,.webm,.mov,.mkv,.mp3,.wav,.m4a,.ogg"
                  onChange={handleMediaInput}
                  className="hidden"
                />
                <input
                  ref={subInputRef}
                  type="file"
                  accept=".srt,.vtt"
                  onChange={handleSubInput}
                  className="hidden"
                />
                <input
                  ref={translationSubInputRef}
                  type="file"
                  accept=".srt,.vtt,.txt"
                  onChange={handleTranslationSubInput}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="lj-cta-btn px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Load Video / Audio</span>
                </button>

                <button
                  type="button"
                  onClick={() => subInputRef.current?.click()}
                  className="lj-tab-btn px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Subtitles (.srt/.vtt)</span>
                </button>

                <button
                  type="button"
                  onClick={() => translationSubInputRef.current?.click()}
                  title="Optional: load a separate English / Urdu / Sindhi .srt translation track"
                  className="lj-tab-btn px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>Add Translation (.srt)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPasteSubsOpen((v) => !v)}
                  className={`lj-tab-btn px-3 py-1.5 text-xs whitespace-nowrap ${pasteSubsOpen ? "lj-tab-btn--active" : ""}`}
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  <span>Paste</span>
                </button>

                <button
                  type="button"
                  onClick={handleLoadSampleSession}
                  className="lj-tab-btn px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Sample</span>
                </button>
              </div>

              <div
                className="text-xs font-medium truncate max-w-full sm:max-w-xs"
                style={{ color: "var(--lj-muted)" }}
              >
                {mediaTitle} · {cues.length} lines · {coreVocabCount} words
              </div>
            </div>

            {pasteSubsOpen && (
              <div
                className="space-y-2.5 border-t pt-3"
                style={{ borderColor: "var(--lj-border)" }}
              >
                <textarea
                  rows={4}
                  value={pasteSubsDraft}
                  onChange={(e) => setPasteSubsDraft(e.target.value)}
                  placeholder="Paste .srt / .vtt (bilingual English, Urdu, or Sindhi meanings inside cues supported) OR Japanese | Meaning line by line..."
                  className="w-full rounded-xl border p-3 font-[var(--font-jp)] text-sm outline-none"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                    color: "var(--lj-text)",
                  }}
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPasteSubsOpen(false)}
                    className="lj-tab-btn text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyPastedSubtitles}
                    className="lj-cta-btn text-xs"
                  >
                    Apply Subtitles &amp; Analyze
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Video Player + Below-Video Subtitle Box (Normal page flow outside fullscreen; Top Video + Subtitle-only inside Fullscreen) */}
          {(() => {
            const showOverlayControls =
              !isPlayingMedia || controlsVisible || settingsMenuOpen;

            const handleStageTap = (e?: ReactMouseEvent<HTMLElement>) => {
              if (settingsMenuOpen) {
                closeSettingsMenu();
                return;
              }
              const el = e?.currentTarget;
              let side: "left" | "right" = "right";
              if (el && e) {
                const rect = el.getBoundingClientRect();
                side = e.clientX - rect.left < rect.width / 2 ? "left" : "right";
              }
              const now = performance.now();
              const prev = lastStageTapRef.current;
              if (now - prev.time < 260 && prev.side === side) {
                if (singleTapTimerRef.current) {
                  window.clearTimeout(singleTapTimerRef.current);
                  singleTapTimerRef.current = null;
                }
                lastStageTapRef.current = { time: 0, side };
                stepSeek(side === "left" ? -10 : 10);
                return;
              }
              lastStageTapRef.current = { time: now, side };

              // On touch, reveal controls immediately with zero delay when currently hidden
              if (lastPointerTypeRef.current === "touch" && (!controlsVisible || !isPlayingMedia)) {
                revealControlsTemporarily(3200);
                return;
              }

              if (singleTapTimerRef.current) {
                window.clearTimeout(singleTapTimerRef.current);
              }
              singleTapTimerRef.current = window.setTimeout(() => {
                singleTapTimerRef.current = null;
                if (lastPointerTypeRef.current === "touch") {
                  setControlsVisible(false);
                  return;
                }
                if (isPlayingMedia && !controlsVisible) {
                  revealControlsTemporarily(3000);
                } else {
                  toggleMediaPlayPause();
                }
              }, 145);
            };

            const initialRatio =
              timelineDuration > 0
                ? Math.min(1, Math.max(0, currentTimeRef.current / timelineDuration))
                : 0;

            const playerFrameMaxWidth =
              mediaKind === "video" && mediaUrl && videoAspect
                ? isFullscreen
                  ? `calc(68dvh * ${videoAspect})`
                  : `calc(430px * ${videoAspect})`
                : undefined;

            const speedOptions = [
              { rate: 0.5, label: "0.5×" },
              { rate: 0.75, label: "0.75×" },
              { rate: 0.85, label: "0.85×" },
              { rate: 1, label: "Normal" },
              { rate: 1.15, label: "1.15×" },
              { rate: 1.25, label: "1.25×" },
              { rate: 1.5, label: "1.5×" },
            ];

            return (
              <div
                ref={stageRef}
                className={
                  isFullscreen
                    ? isNativeFullscreen
                      ? "flex h-screen w-screen flex-col justify-start overflow-hidden"
                      : "fixed inset-0 z-[75] flex h-dvh w-screen flex-col justify-start overflow-hidden"
                    : "space-y-2.5"
                }
                style={
                  isFullscreen
                    ? {
                        background: "var(--lj-bg)",
                        color: "var(--lj-text)",
                      }
                    : undefined
                }
              >
                {/* Outer non-clipping wrapper so the YouTube settings menu can float cleanly above compact stages */}
                <div
                  className="relative mx-auto w-full shrink-0"
                  style={{ maxWidth: playerFrameMaxWidth }}
                >
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleStageDrop}
                  onPointerDown={(e) => {
                    lastPointerTypeRef.current = e.pointerType || "mouse";
                  }}
                  onMouseMove={() => {
                    if (isPlayingMedia) revealControlsTemporarily(2600);
                  }}
                  onMouseLeave={() => {
                    if (isPlayingMedia && !settingsMenuOpen) {
                      setControlsVisible(false);
                    }
                  }}
                  className={
                    isFullscreen
                      ? mediaKind === "video" && mediaUrl
                        ? "group relative w-full select-none overflow-hidden bg-black text-white"
                        : "group relative h-[32dvh] min-h-[190px] max-h-[260px] w-full select-none overflow-hidden text-white"
                      : mediaKind === "video" && mediaUrl
                        ? "group relative w-full select-none overflow-hidden rounded-2xl bg-black text-white shadow-xl"
                        : "group relative h-[230px] w-full select-none overflow-hidden rounded-2xl bg-black text-white shadow-xl sm:h-[290px]"
                  }
                  style={{
                    outline: dragOver ? "2px solid var(--lj-accent)" : undefined,
                  }}
                >
                  {/* Video / Audio / Sample Stage */}
                  {mediaKind === "video" && mediaUrl && (
                    <video
                      ref={videoRef}
                      src={mediaUrl}
                      playsInline
                      preload="metadata"
                      onClick={handleStageTap}
                      onLoadedMetadata={() => {
                        const v = videoRef.current;
                        if (v && Number.isFinite(v.duration)) {
                          timelineDurationRef.current = v.duration;
                          setDuration(v.duration);
                          syncPlaybackHud(v.currentTime, true);
                        }
                        if (v && v.videoWidth > 0 && v.videoHeight > 0) {
                          setVideoAspect(v.videoWidth / v.videoHeight);
                        }
                      }}
                      onError={() =>
                        flashNotice(
                          "Video format unsupported in browser — try MP4 / WebM"
                        )
                      }
                      onTimeUpdate={handleMediaTimeUpdate}
                      onPlay={() => setIsPlayingMedia(true)}
                      onPause={() => {
                        setIsPlayingMedia(false);
                        setControlsVisible(true);
                      }}
                      onEnded={() => {
                        setIsPlayingMedia(false);
                        setControlsVisible(true);
                      }}
                      className={
                        isFullscreen
                          ? "block h-auto max-h-[68dvh] w-full cursor-pointer object-contain"
                          : "block h-auto max-h-[430px] w-full cursor-pointer object-contain"
                      }
                    />
                  )}

                  {mediaKind === "audio" && mediaUrl && (
                    <audio
                      ref={audioRef}
                      src={mediaUrl}
                      preload="metadata"
                      onLoadedMetadata={() => {
                        const a = audioRef.current;
                        if (a && Number.isFinite(a.duration)) {
                          timelineDurationRef.current = a.duration;
                          setDuration(a.duration);
                          syncPlaybackHud(a.currentTime, true);
                        }
                      }}
                      onError={() =>
                        flashNotice("Audio format unsupported in browser")
                      }
                      onTimeUpdate={handleMediaTimeUpdate}
                      onPlay={() => setIsPlayingMedia(true)}
                      onPause={() => {
                        setIsPlayingMedia(false);
                        setControlsVisible(true);
                      }}
                      onEnded={() => {
                        setIsPlayingMedia(false);
                        setControlsVisible(true);
                      }}
                    />
                  )}

                  {mediaKind !== "video" && (
                    <div
                      onClick={handleStageTap}
                      className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center px-5 pb-12 text-center"
                      style={{
                        background:
                          "radial-gradient(circle at 50% 35%, rgba(124, 58, 237, 0.22), rgba(11, 13, 20, 0.98) 74%)",
                      }}
                    >
                      <div className="max-w-full truncate text-sm font-bold text-white/95 sm:text-base">
                        {mediaKind === "audio"
                          ? mediaTitle
                          : "Japanese Listening Stage"}
                      </div>
                      <p className="mt-1 max-w-md text-xs text-slate-300">
                        {mediaKind === "audio"
                          ? "Double-tap left/right to seek · Subtitles synced below."
                          : "Load a video + .srt/.vtt subtitles above, or tap Play for sample dialogue."}
                      </p>
                    </div>
                  )}

                  {/* Double-tap Seek Visual Feedback (Only shown transiently when double-tapped) */}
                  {seekBurst && (
                    <div
                      key={seekBurst.key}
                      className={`pointer-events-none absolute top-1/2 z-30 -translate-y-1/2 flex flex-col items-center gap-1 rounded-full bg-black/75 px-4 py-2.5 text-white shadow-lg ${
                        seekBurst.side === "left" ? "left-6 sm:left-10" : "right-6 sm:right-10"
                      }`}
                    >
                      {seekBurst.side === "left" ? (
                        <RotateCcw className="h-5 w-5" />
                      ) : (
                        <RotateCw className="h-5 w-5" />
                      )}
                      <span className="font-[var(--font-mono)] text-xs font-bold">
                        {seekBurst.side === "left" ? `-${seekBurst.seconds}s` : `+${seekBurst.seconds}s`}
                      </span>
                    </div>
                  )}

                  {/* Transient Action Feedback */}
                  {stageNotice && (
                    <div className="pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 rounded-lg bg-black/80 px-3.5 py-1 text-xs font-semibold text-white shadow-md">
                      {stageNotice}
                    </div>
                  )}

                  {/* YouTube-Style Center Controls (No visible 10s buttons — use double-tap left/right to seek) */}
                  <div
                    className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-5 sm:gap-7 transition-opacity duration-100 ${
                      showOverlayControls ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <button
                      type="button"
                      data-fast-btn="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToCue(activeCueIdx > 0 ? activeCueIdx - 1 : 0);
                        revealControlsTemporarily(2600);
                      }}
                      title="Previous subtitle line ([)"
                      aria-label="Previous line"
                      className={`flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85 active:scale-95 ${
                        showOverlayControls
                          ? "pointer-events-auto"
                          : "pointer-events-none"
                      }`}
                    >
                      <SkipBack className="h-4.5 w-4.5" />
                    </button>

                    <button
                      type="button"
                      data-fast-btn="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMediaPlayPause();
                      }}
                      title="Play / Pause (Space)"
                      aria-label={isPlayingMedia ? "Pause" : "Play"}
                      className={`flex h-14 w-14 sm:h-15 sm:w-15 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black/80 text-white shadow-lg hover:bg-black/90 active:scale-95 ${
                        showOverlayControls
                          ? "pointer-events-auto"
                          : "pointer-events-none"
                      }`}
                    >
                      {isPlayingMedia ? (
                        <Pause className="h-6 w-6 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      data-fast-btn="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToCue(activeCueIdx + 1);
                        revealControlsTemporarily(2600);
                      }}
                      title="Next subtitle line (])"
                      aria-label="Next line"
                      className={`flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85 active:scale-95 ${
                        showOverlayControls
                          ? "pointer-events-auto"
                          : "pointer-events-none"
                      }`}
                    >
                      <SkipForward className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  {/* YouTube-Style Bottom Scrim & Control Overlay Bar */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-8 transition-opacity duration-100 sm:px-4 ${
                      showOverlayControls
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  >
                    {/* YouTube Red Progress Scrubber (GPU transform, zero React re-renders during playback) */}
                    <div
                      ref={scrubberRef}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        isScrubbingRef.current = true;
                        seekFromClientX(e.clientX);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        seekFromClientX(e.clientX);
                      }}
                      className="group/scrub relative flex h-5 cursor-pointer items-center touch-none"
                      role="slider"
                      aria-label="Video timeline scrubber"
                      aria-valuemin={0}
                      aria-valuemax={Math.round(timelineDuration)}
                      aria-valuenow={Math.round(currentTimeRef.current)}
                    >
                      <div className="relative h-1 w-full rounded-full bg-white/30 transition-[height] duration-100 group-hover/scrub:h-1.5">
                        {scrubberCueMarkers}
                        <div
                          ref={scrubberFillRef}
                          className="h-full w-full origin-left rounded-full bg-[#FF0033] will-change-transform"
                          style={{ transform: `scaleX(${initialRatio})` }}
                        />
                        <div
                          ref={scrubberKnobRef}
                          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 scale-90 rounded-full bg-[#FF0033] shadow transition-transform duration-100 group-hover/scrub:scale-125"
                          style={{ left: `${initialRatio * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Clean Single-Row YouTube Bottom Controls (No 10s buttons; use double-tap left/right) */}
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 sm:gap-1">
                        <button
                          type="button"
                          data-fast-btn="true"
                          onClick={toggleMediaPlayPause}
                          title="Play / Pause (Space)"
                          aria-label={isPlayingMedia ? "Pause" : "Play"}
                          className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-white/95 hover:bg-white/15 active:scale-95"
                        >
                          {isPlayingMedia ? (
                            <Pause className="h-4.5 w-4.5 fill-current" />
                          ) : (
                            <Play className="h-4.5 w-4.5 fill-current" />
                          )}
                        </button>

                        <button
                          type="button"
                          data-fast-btn="true"
                          onClick={() => {
                            jumpToCue(activeCueIdx + 1);
                            revealControlsTemporarily(2400);
                          }}
                          title="Next line (])"
                          aria-label="Next line"
                          className="hidden sm:flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-white/95 hover:bg-white/15 active:scale-95"
                        >
                          <SkipForward className="h-4 w-4" />
                        </button>

                        <div className="group/vol flex items-center gap-1">
                          <button
                            type="button"
                            data-fast-btn="true"
                            onClick={() => setIsMuted((v) => !v)}
                            title="Mute (M)"
                            aria-label={isMuted ? "Unmute" : "Mute"}
                            className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-white/95 hover:bg-white/15 active:scale-95"
                          >
                            {isMuted || volume === 0 ? (
                              <VolumeX className="h-4 w-4" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={isMuted ? 0 : volume}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setVolume(val);
                              setIsMuted(val === 0);
                            }}
                            aria-label="Volume"
                            className="hidden w-16 cursor-pointer accent-white sm:block"
                          />
                        </div>

                        <span
                          ref={timeClockRef}
                          className="ml-1 font-[var(--font-mono)] text-xs font-medium tabular-nums text-white/90"
                        >
                          {formatClock(currentTimeRef.current)} / {formatClock(timelineDuration)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          data-fast-btn="true"
                          onClick={() => {
                            if (settingsMenuOpen) {
                              closeSettingsMenu();
                            } else {
                              openSettingsMenu("root");
                            }
                          }}
                          title="Playback & Subtitle Sync Settings"
                          aria-label="Playback settings"
                          aria-expanded={settingsMenuOpen}
                          className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-white/95 hover:bg-white/15 active:scale-95"
                        >
                          <Settings
                            className={`h-4.5 w-4.5 transition-transform duration-150 ${
                              settingsMenuOpen ? "rotate-45" : ""
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          data-fast-btn="true"
                          onClick={toggleFullscreen}
                          title="Fullscreen (F)"
                          aria-label="Toggle fullscreen"
                          className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-white/95 hover:bg-white/15 active:scale-95"
                        >
                          {isFullscreen ? (
                            <Minimize2 className="h-4.5 w-4.5" />
                          ) : (
                            <Maximize2 className="h-4.5 w-4.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Click-outside scrim + Compact YouTube Nested Settings Panel */}
                {settingsMenuOpen && (
                  <>
                    <div
                      onClick={closeSettingsMenu}
                      className="fixed inset-0 z-30"
                      aria-hidden="true"
                    />
                    <div
                      role="dialog"
                      aria-label="Player settings"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-11 right-2 z-40 w-[212px] sm:w-[228px] max-w-[calc(100vw-1rem)] overflow-hidden rounded-lg border border-white/15 bg-[#121214] text-[11px] text-white shadow-lg"
                    >
                      {settingsSubmenu === "root" && (
                        <div className="py-1">
                          <button
                            type="button"
                            data-fast-btn="true"
                            onClick={() => setSettingsSubmenu("speed")}
                            className="flex min-h-[32px] w-full cursor-pointer touch-manipulation items-center justify-between gap-2 px-2.5 py-1 text-left hover:bg-white/10"
                          >
                            <span className="flex items-center gap-2 font-medium text-white">
                              <Gauge className="h-3.5 w-3.5 text-slate-300" />
                              <span>Playback speed</span>
                            </span>
                            <span className="flex items-center gap-0.5 font-[var(--font-mono)] text-[10px] text-slate-300">
                              <span>
                                {playbackRate === 1 ? "Normal" : `${playbackRate}×`}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                            </span>
                          </button>

                          <button
                            type="button"
                            data-fast-btn="true"
                            onClick={() => setSettingsSubmenu("sync")}
                            className="flex min-h-[32px] w-full cursor-pointer touch-manipulation items-center justify-between gap-2 px-2.5 py-1 text-left hover:bg-white/10"
                          >
                            <span className="flex items-center gap-2 font-medium text-white">
                              <Clock className="h-3.5 w-3.5 text-slate-300" />
                              <span>Subtitle sync</span>
                            </span>
                            <span className="flex items-center gap-0.5 font-[var(--font-mono)] text-[10px] text-slate-300">
                              <span
                                className={
                                  subtitleOffsetMs !== 0 ? "text-[#FF4D6D] font-semibold" : ""
                                }
                              >
                                {subtitleOffsetMs === 0
                                  ? "0ms"
                                  : `${subtitleOffsetMs > 0 ? "+" : ""}${(
                                      subtitleOffsetMs / 1000
                                    ).toFixed(2)}s`}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                            </span>
                          </button>

                          <div className="my-0.5 border-t border-white/10" />

                          <button
                            type="button"
                            data-fast-btn="true"
                            role="switch"
                            aria-checked={loopLine}
                            onClick={() => setLoopLine((v) => !v)}
                            className="flex min-h-[32px] w-full cursor-pointer touch-manipulation items-center justify-between gap-2 px-2.5 py-1 text-left hover:bg-white/10"
                          >
                            <span className="flex items-center gap-2 font-medium text-white">
                              <Repeat className="h-3.5 w-3.5 text-slate-300" />
                              <span>Loop line</span>
                            </span>
                            <span
                              className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full ${
                                loopLine ? "bg-[#FF0033]" : "bg-white/25"
                              }`}
                            >
                              <span
                                className={`inline-block h-3 w-3 rounded-full bg-white ${
                                  loopLine ? "translate-x-3.5" : "translate-x-0.5"
                                }`}
                              />
                            </span>
                          </button>

                          {onToggleFurigana && (
                            <button
                              type="button"
                              data-fast-btn="true"
                              role="switch"
                              aria-checked={showFurigana}
                              onClick={onToggleFurigana}
                              className="flex min-h-[32px] w-full cursor-pointer touch-manipulation items-center justify-between gap-2 px-2.5 py-1 text-left hover:bg-white/10"
                            >
                              <span className="flex items-center gap-2 font-medium text-white">
                                <Subtitles className="h-3.5 w-3.5 text-slate-300" />
                                <span>Furigana</span>
                              </span>
                              <span
                                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full ${
                                  showFurigana ? "bg-[#FF0033]" : "bg-white/25"
                                }`}
                              >
                                <span
                                  className={`inline-block h-3 w-3 rounded-full bg-white ${
                                    showFurigana ? "translate-x-3.5" : "translate-x-0.5"
                                  }`}
                                />
                              </span>
                            </button>
                          )}
                        </div>
                      )}

                      {settingsSubmenu === "speed" && (
                        <div className="py-1">
                          <button
                            type="button"
                            data-fast-btn="true"
                            onClick={() => setSettingsSubmenu("root")}
                            className="flex min-h-[30px] w-full cursor-pointer touch-manipulation items-center gap-1.5 border-b border-white/10 px-2 py-1 font-semibold text-white hover:bg-white/10"
                          >
                            <ChevronLeft className="h-3.5 w-3.5 text-slate-300" />
                            <span>Playback speed</span>
                          </button>
                          <div className="max-h-[176px] overflow-y-auto py-0.5">
                            {speedOptions.map((opt) => {
                              const active = playbackRate === opt.rate;
                              return (
                                <button
                                  key={opt.rate}
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() => {
                                    setPlaybackRate(opt.rate);
                                    setSettingsSubmenu("root");
                                    flashNotice(`Speed ${opt.label}`);
                                  }}
                                  className="flex min-h-[28px] w-full cursor-pointer touch-manipulation items-center gap-2 px-2.5 py-1 text-left hover:bg-white/10"
                                >
                                  <span className="flex h-3.5 w-3.5 items-center justify-center">
                                    {active && (
                                      <Check className="h-3.5 w-3.5 text-[#FF4D6D]" />
                                    )}
                                  </span>
                                  <span
                                    className={`text-[11px] ${
                                      active
                                        ? "font-bold text-white"
                                        : "font-medium text-slate-200"
                                    }`}
                                  >
                                    {opt.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {settingsSubmenu === "sync" && (
                        <div className="pb-2 pt-0.5">
                          <div className="flex items-center justify-between border-b border-white/10 px-2 py-1">
                            <button
                              type="button"
                              data-fast-btn="true"
                              onClick={() => setSettingsSubmenu("root")}
                              className="flex cursor-pointer touch-manipulation items-center gap-1 rounded px-1 py-0.5 font-semibold text-white hover:bg-white/10"
                            >
                              <ChevronLeft className="h-3.5 w-3.5 text-slate-300" />
                              <span>Subtitle sync</span>
                            </button>
                            {subtitleOffsetMs !== 0 && (
                              <button
                                type="button"
                                data-fast-btn="true"
                                onClick={() => applySubtitleOffsetMs(0)}
                                className="cursor-pointer touch-manipulation rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-white/25"
                              >
                                Reset
                              </button>
                            )}
                          </div>

                          <div className="space-y-1.5 px-2.5 pt-1.5">
                            <div className="flex items-center justify-between rounded bg-white/8 px-2 py-1">
                              <span className="text-[10px] text-slate-300">
                                Offset
                              </span>
                              <span
                                className={`font-[var(--font-mono)] text-[10px] font-bold tabular-nums ${
                                  subtitleOffsetMs === 0
                                    ? "text-slate-300"
                                    : "text-[#FF4D6D]"
                                }`}
                              >
                                {subtitleOffsetMs === 0
                                  ? "0ms · Synced"
                                  : `${subtitleOffsetMs > 0 ? "+" : ""}${(
                                      subtitleOffsetMs / 1000
                                    ).toFixed(2)}s (${
                                      subtitleOffsetMs > 0 ? "Later" : "Earlier"
                                    })`}
                              </span>
                            </div>

                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between text-[9px] text-slate-400">
                                <span>Seconds (s)</span>
                                <span>− Earlier / + Later</span>
                              </div>
                              <div className="grid grid-cols-5 items-center gap-1">
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs - 5000)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  -5s
                                </button>
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs - 1000)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  -1s
                                </button>
                                <input
                                  type="number"
                                  step={0.5}
                                  aria-label="Subtitle offset in seconds"
                                  value={Number((subtitleOffsetMs / 1000).toFixed(2))}
                                  onChange={(e) => {
                                    const v = Number(e.target.value);
                                    if (Number.isFinite(v)) {
                                      applySubtitleOffsetMs(v * 1000);
                                    }
                                  }}
                                  className="w-full rounded border border-white/15 bg-black/50 px-0.5 py-0.5 text-center font-[var(--font-mono)] text-[10px] text-white outline-none focus:border-[#FF4D6D]"
                                />
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs + 1000)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  +1s
                                </button>
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs + 5000)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  +5s
                                </button>
                              </div>
                            </div>

                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between text-[9px] text-slate-400">
                                <span>Milliseconds (ms)</span>
                                <span>Fine</span>
                              </div>
                              <div className="grid grid-cols-5 items-center gap-1">
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs - 250)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  -250
                                </button>
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs - 50)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  -50
                                </button>
                                <input
                                  type="number"
                                  step={50}
                                  aria-label="Subtitle offset in milliseconds"
                                  value={subtitleOffsetMs}
                                  onChange={(e) => {
                                    const v = Number(e.target.value);
                                    if (Number.isFinite(v)) {
                                      applySubtitleOffsetMs(v);
                                    }
                                  }}
                                  className="w-full rounded border border-white/15 bg-black/50 px-0.5 py-0.5 text-center font-[var(--font-mono)] text-[10px] text-white outline-none focus:border-[#FF4D6D]"
                                />
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs + 50)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  +50
                                </button>
                                <button
                                  type="button"
                                  data-fast-btn="true"
                                  onClick={() =>
                                    applySubtitleOffsetMs(subtitleOffsetMs + 250)
                                  }
                                  className="cursor-pointer touch-manipulation rounded bg-white/10 py-1 font-[var(--font-mono)] text-[10px] font-bold hover:bg-white/20"
                                >
                                  +250
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
                </div>

                {/* DEDICATED LIVE SUBTITLE BOX DIRECTLY BELOW VIDEO PLAYER (In Fullscreen: ONLY subtitles + Show Translation toggle, zero black screen) */}
                <section
                  aria-label="Live subtitle box"
                  className={
                    isFullscreen
                      ? "w-full flex-1 min-h-0 overflow-y-auto border-t px-3.5 py-3 sm:px-6 sm:py-4"
                      : "space-y-2 rounded-2xl border px-3.5 py-2.5 sm:px-4 sm:py-3"
                  }
                  style={
                    isFullscreen
                      ? {
                          borderColor: "var(--lj-border)",
                          background: "var(--lj-bg)",
                          color: "var(--lj-text)",
                        }
                      : {
                          borderColor: cueStrictlyActive
                            ? "var(--lj-accent)"
                            : "var(--lj-border)",
                          background: "var(--neu-surface-grad)",
                          boxShadow: "var(--neu-raised-sm)",
                        }
                  }
                >
                  <div className={isFullscreen ? "mx-auto max-w-4xl space-y-2.5" : "space-y-2"}>
                  {/* Normal view header bar; Fullscreen keeps only a minimal Show/Hide Translation toggle */}
                  {!isFullscreen ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span style={{ color: "var(--lj-accent)" }}>
                          {activeCue
                            ? `Line ${activeCueIdx + 1} / ${cues.length}`
                            : "Subtitles Ready"}
                        </span>
                        {activeCue && (
                          <span
                            className="font-[var(--font-mono)] tabular-nums"
                            style={{ color: "var(--lj-muted)" }}
                          >
                            · {formatClock(activeCue.start)} →{" "}
                            {formatClock(activeCue.end)}
                          </span>
                        )}
                        {subtitleOffsetMs !== 0 && (
                          <button
                            type="button"
                            data-fast-btn="true"
                            onClick={() => openSettingsMenu("sync")}
                            title="Adjust subtitle sync in settings"
                            className="cursor-pointer rounded-md border px-1.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold"
                            style={{
                              borderColor: "var(--lj-border)",
                              color: "var(--lj-accent)",
                              background: "var(--lj-inset)",
                            }}
                          >
                            Sync {subtitleOffsetMs > 0 ? "+" : ""}
                            {(subtitleOffsetMs / 1000).toFixed(2)}s
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {activeCue && (
                          <button
                            type="button"
                            data-fast-btn="true"
                            onClick={() =>
                              speakJapanese(activeCue.text, playbackRate)
                            }
                            className="ns-mini-btn"
                            aria-label="Speak current subtitle line"
                            title="Speak current subtitle line"
                          >
                            <SpeakerGlyph className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          data-fast-btn="true"
                          onClick={() =>
                            setShowActiveLineTranslation((v) => !v)
                          }
                          className={`lj-tab-btn px-2.5 py-1 text-xs ${
                            showActiveLineTranslation
                              ? "lj-tab-btn--active"
                              : ""
                          }`}
                        >
                          <Languages className="h-3.5 w-3.5" />
                          <span>
                            {showActiveLineTranslation
                              ? "Hide Translation"
                              : "Show Translation"}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-fast-btn="true"
                          onClick={() => setShowActiveLineGrammar((v) => !v)}
                          aria-pressed={showActiveLineGrammar}
                          className={`lj-tab-btn px-2.5 py-1 text-xs ${
                            showActiveLineGrammar ? "lj-tab-btn--active" : ""
                          }`}
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>
                            {showActiveLineGrammar
                              ? "Hide Grammar Pattern"
                              : "Show Grammar Pattern"}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowActiveLineTranslation((v) => !v)}
                        className={`lj-tab-btn px-3 py-1.5 text-xs ${
                          showActiveLineTranslation
                            ? "lj-tab-btn--active"
                            : ""
                        }`}
                      >
                        <Languages className="h-3.5 w-3.5" />
                        <span>
                          {showActiveLineTranslation
                            ? "Hide Translation"
                            : "Show Translation"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowActiveLineGrammar((v) => !v)}
                        aria-pressed={showActiveLineGrammar}
                        className={`lj-tab-btn px-3 py-1.5 text-xs ${
                          showActiveLineGrammar ? "lj-tab-btn--active" : ""
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {showActiveLineGrammar
                            ? "Hide Grammar Pattern"
                            : "Show Grammar Pattern"}
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Active Subtitle Line (Clean Tappable Words, No Highlight Box) */}
                  {activeCue ? (
                    <div
                      className="rounded-xl border px-3 py-2.5 sm:px-4"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: isFullscreen
                          ? "var(--neu-surface-grad)"
                          : "var(--lj-inset)",
                        boxShadow: isFullscreen
                          ? "var(--neu-raised-sm)"
                          : undefined,
                      }}
                    >
                      <div className="flex flex-wrap items-baseline justify-center gap-x-0.5 gap-y-0.5 text-center font-[var(--font-jp)] text-base leading-[1.75] sm:text-lg">
                        {activeTimedWords.map((tw) => {
                          const tok = tw.token;
                          const isSavedWord =
                            personalWordSet.has(tok.surface) ||
                            Boolean(
                              tok.entry?.word &&
                                personalWordSet.has(tok.entry.word)
                            );

                          if (tok.isPunctuation) {
                            return (
                              <span key={tw.index} className="mx-0.5">
                                {tok.surface}
                              </span>
                            );
                          }

                          return (
                            <button
                              key={tw.index}
                              type="button"
                              data-fast-btn="true"
                              ref={(el) => {
                                if (el) {
                                  activeWordElsRef.current.set(tw.index, el);
                                } else {
                                  activeWordElsRef.current.delete(tw.index);
                                }
                              }}
                              onClick={(e) =>
                                handleWordClickInSubtitle(
                                  tw.start,
                                  tok,
                                  e.currentTarget,
                                  activeCueIdx
                                )
                              }
                              title="Tap for meaning & jump"
                              className={`lj-word-chip cursor-pointer rounded-md px-1.5 py-0.5 font-medium hover:bg-black/10 dark:hover:bg-white/10 ${
                                isSavedWord
                                  ? "underline decoration-emerald-500 decoration-2 underline-offset-4"
                                  : ""
                              }`}
                              style={{
                                color: "var(--lj-text)",
                              }}
                            >
                              {showFurigana &&
                              tok.reading &&
                              tok.reading !== tok.surface ? (
                                <ruby>
                                  {tok.surface}
                                  <rp>(</rp>
                                  <rt
                                    className="text-[11px] font-medium"
                                    style={{
                                      color: "var(--lj-accent)",
                                    }}
                                  >
                                    {tok.reading}
                                  </rt>
                                  <rp>)</rp>
                                </ruby>
                              ) : (
                                tok.surface
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* On-Demand Full Sentence Translation (Always displays English + Urdu + Sindhi) */}
                      {showActiveLineTranslation && activeLineTranslation && (
                        <div
                          className={`mt-2.5 border-t pt-2.5 text-center space-y-1.5 text-xs sm:text-sm ${
                            isFullscreen ? "" : "max-h-48 overflow-y-auto"
                          }`}
                          style={{
                            borderColor: "var(--lj-border)",
                          }}
                        >
                          <div
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: "var(--lj-muted)" }}
                          >
                            Full Sentence Translation
                          </div>
                          {activeLineTranslation.en && (
                            <div
                              className="font-semibold leading-relaxed"
                              style={{
                                color: "var(--lj-text)",
                              }}
                            >
                              {activeLineTranslation.en}
                            </div>
                          )}
                          {activeLineTranslation.ur && (
                            <div
                              dir="rtl"
                              lang="ur"
                              className="font-semibold leading-relaxed"
                              style={{
                                color: "var(--lj-accent)",
                                fontFamily: "'Noto Naskh Arabic', sans-serif",
                              }}
                            >
                              اردو: {activeLineTranslation.ur}
                            </div>
                          )}
                          {activeLineTranslation.sd && (
                            <div
                              dir="rtl"
                              lang="sd"
                              className="font-semibold leading-relaxed"
                              style={{
                                color: "var(--lj-text)",
                                fontFamily: "'Noto Naskh Arabic', sans-serif",
                              }}
                            >
                              سنڌي: {activeLineTranslation.sd}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Separate Grammar Pattern Box (full line with colored grammar text + brief purpose below) */}
                      {showActiveLineGrammar && (
                        <div
                          className="mt-2.5 rounded-xl border px-3 py-2.5 text-center space-y-2"
                          style={{
                            borderColor: "var(--lj-border)",
                            background: isFullscreen
                              ? "var(--lj-inset)"
                              : "var(--lj-surface)",
                          }}
                        >
                          <div
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: "var(--lj-accent)" }}
                          >
                            Grammar Pattern
                          </div>
                          {activeLineGrammar.length > 0 ? (
                            <div className="space-y-2.5">
                              {activeLineGrammar.map((gp, gpIdx) => (
                                <div
                                  key={gp.ruleId}
                                  className={
                                    gpIdx > 0
                                      ? "border-t pt-2 space-y-1"
                                      : "space-y-1"
                                  }
                                  style={
                                    gpIdx > 0
                                      ? { borderColor: "var(--lj-border)" }
                                      : undefined
                                  }
                                >
                                  <div
                                    className="font-[var(--font-jp)] text-sm sm:text-base leading-relaxed"
                                    style={{ color: "var(--lj-text)" }}
                                  >
                                    {renderLineWithGrammarColor(
                                      activeCue.text,
                                      gp.matchedText
                                    )}
                                  </div>
                                  {renderGrammarPurposeBlock(
                                    gp.purpose,
                                    gp.purposeUr,
                                    gp.purposeSd,
                                    explanationLang
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div
                              className="text-xs"
                              style={{ color: "var(--lj-muted)" }}
                            >
                              No grammar pattern detected in this line.
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className="rounded-xl border px-4 py-3 text-center text-xs"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: isFullscreen
                          ? "var(--neu-surface-grad)"
                          : "var(--lj-inset)",
                        color: "var(--lj-muted)",
                      }}
                    >
                      Load an .srt or .vtt subtitle file above, or tap Sample to start.
                    </div>
                  )}
                  </div>
                </section>
              </div>
            );
          })()}

          {/* BELOW VIDEO: Full Interactive Study Deck (Subtitles, Vocabulary, Grammar Patterns, Saved) */}
          <section
            aria-label="Video subtitles, vocabulary, and grammar patterns"
            className="space-y-4 rounded-2xl border p-4 sm:p-5"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            {/* Deck Tabs + Search */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="lj-tab-row flex-wrap">
                <button
                  type="button"
                  onClick={() => setDeckTab("subtitles")}
                  className={`lj-tab-btn text-xs ${deckTab === "subtitles" ? "lj-tab-btn--active" : ""}`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Subtitles ({cues.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeckTab("vocab")}
                  className={`lj-tab-btn text-xs ${deckTab === "vocab" ? "lj-tab-btn--active" : ""}`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Vocabulary ({coreVocabCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeckTab("grammar")}
                  className={`lj-tab-btn text-xs ${deckTab === "grammar" ? "lj-tab-btn--active" : ""}`}
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>Grammar Patterns ({grammarLevelCounts.ALL})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeckTab("saved")}
                  className={`lj-tab-btn text-xs ${deckTab === "saved" ? "lj-tab-btn--active" : ""}`}
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Saved ({enrichedPersonalDict.length})</span>
                </button>
              </div>

              <div
                className="flex w-full items-center rounded-xl border px-3 py-2 lg:w-72"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                }}
              >
                <Search
                  className="mr-2 h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--lj-muted)" }}
                />
                <input
                  type="search"
                  value={deckQuery}
                  onChange={(e) => setDeckQuery(e.target.value)}
                  placeholder={
                    deckTab === "subtitles"
                      ? "Search subtitle lines..."
                      : deckTab === "vocab"
                      ? "Search video vocabulary..."
                      : deckTab === "grammar"
                      ? "Search grammar patterns..."
                      : "Search saved words..."
                  }
                  className="w-full bg-transparent text-xs outline-none"
                  style={{ color: "var(--lj-text)" }}
                />
              </div>
            </div>

            {/* DECK TAB 1: Interactive Subtitles (Every Word Clickable) */}
            {deckTab === "subtitles" && (
              <div className="space-y-3">
                <div
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                  style={{ color: "var(--lj-muted)" }}
                >
                  <span>
                    Tap any word inside any subtitle line below to see its full meaning (English, Urdu, Sindhi &amp; Kanji).
                  </span>
                  <span className="font-[var(--font-mono)] tabular-nums">
                    {filteredCues.length} lines
                  </span>
                </div>

                {filteredCues.length === 0 ? (
                  <div
                    className="rounded-xl border p-6 text-center text-xs"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-muted)",
                    }}
                  >
                    No subtitle lines match. Load an .srt/.vtt file, paste dialogue, or click Sample Dialogue.
                  </div>
                ) : (
                  <MemoizedSubtitleCueList
                    cues={filteredCues}
                    activeCueIdx={activeCueIdx}
                    timedWordsByCueId={subtitleAnalysis.timedWordsByCueId}
                    lineTranslationByCueId={
                      subtitleAnalysis.lineTranslationByCueId
                    }
                    revealedCueTranslations={revealedCueTranslations}
                    grammarByCueId={subtitleAnalysis.grammarByCueId}
                    revealedCueGrammars={revealedCueGrammars}
                    showFurigana={showFurigana}
                    playbackRate={playbackRate}
                    personalWordSet={personalWordSet}
                    explanationLang={explanationLang}
                    onJumpAndPlayCue={handleJumpAndPlayCue}
                    onToggleTranslation={handleToggleCueTranslation}
                    onToggleGrammar={handleToggleCueGrammar}
                    onWordClick={handleWordClickInSubtitle}
                  />
                )}
              </div>
            )}

            {/* DECK TAB 2: Extracted Video Vocabulary */}
            {deckTab === "vocab" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="lj-tab-row">
                    <button
                      type="button"
                      onClick={() => setIncludeParticlesInVocab(false)}
                      className={`lj-tab-btn text-xs ${!includeParticlesInVocab ? "lj-tab-btn--active" : ""}`}
                    >
                      Core Words ({coreVocabCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeParticlesInVocab(true)}
                      className={`lj-tab-btn text-xs ${includeParticlesInVocab ? "lj-tab-btn--active" : ""}`}
                    >
                      All Words ({subtitleAnalysis.vocabulary.length})
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {missingVocabWords.length > 0 && (
                      <button
                        type="button"
                        disabled={batchLookupState.running}
                        onClick={handleBatchLookupMissing}
                        className="lj-cta-btn text-xs whitespace-nowrap disabled:opacity-65"
                      >
                        {batchLookupState.running ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Globe className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {batchLookupState.running
                            ? `Looking up ${batchLookupState.done}/${batchLookupState.total}...`
                            : `Lookup Missing (${missingVocabWords.length})`}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setBulkImportOpen(true)}
                      className="lj-tab-btn text-xs whitespace-nowrap"
                    >
                      <FileUp className="h-3.5 w-3.5" />
                      <span>Import List</span>
                    </button>

                    {filteredExtractedVocab.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSaveAllExtractedVocab(filteredExtractedVocab)
                        }
                        className="lj-tab-btn text-xs whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Save All Visible Words</span>
                      </button>
                    )}
                  </div>
                </div>

                {filteredExtractedVocab.length === 0 ? (
                  <div
                    className="rounded-xl border p-6 text-center text-xs"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-muted)",
                    }}
                  >
                    No vocabulary matches your filter. Load subtitles or clear search.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {filteredExtractedVocab.map((item) => {
                      const isSaved = personalWordSet.has(item.word);
                      const firstOcc = item.occurrences[0];
                      return (
                        <div
                          key={item.key}
                          className="lj-cv-card flex flex-col justify-between gap-2.5 rounded-xl border p-3.5"
                          style={{
                            borderColor: isSaved
                              ? "rgba(16, 185, 129, 0.5)"
                              : "var(--lj-border)",
                            background: "var(--lj-inset)",
                          }}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={(e) =>
                                  openWordTap(
                                    item.token,
                                    e.currentTarget,
                                    mediaTitle,
                                    true
                                  )
                                }
                                className="cursor-pointer text-left hover:opacity-85"
                              >
                                <div className="font-[var(--font-jp)] text-lg font-bold leading-snug">
                                  {showFurigana &&
                                  item.reading &&
                                  item.reading !== item.word ? (
                                    <ruby>
                                      {item.word}
                                      <rp>(</rp>
                                      <rt
                                        className="text-[10px] font-medium"
                                        style={{ color: "var(--lj-accent)" }}
                                      >
                                        {item.reading}
                                      </rt>
                                      <rp>)</rp>
                                    </ruby>
                                  ) : (
                                    item.word
                                  )}
                                </div>
                                <div
                                  className="text-[11px]"
                                  style={{ color: "var(--lj-muted)" }}
                                >
                                  {item.reading}
                                  {showRomaji && item.romaji
                                    ? ` · ${item.romaji}`
                                    : ""}
                                  {` · ${item.pos} · ${item.count}×`}
                                </div>
                              </button>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => speakJapanese(item.word)}
                                  aria-label={`Speak ${item.word}`}
                                  className="ns-mini-btn"
                                >
                                  <SpeakerGlyph className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (item.token.entry) {
                                      togglePersonalWord(item.token.entry, mediaTitle);
                                    } else {
                                      setEditingDictWord(null);
                                      setAddWordPrefill(item.word);
                                      setAddWordReadingPrefill(item.reading);
                                      setAddWordOpen(true);
                                    }
                                  }}
                                  aria-label={isSaved ? "Remove word" : "Save word"}
                                  title={
                                    isSaved
                                      ? "Saved in My Dictionary"
                                      : "Save to My Dictionary"
                                  }
                                  className="ns-mini-btn"
                                  style={
                                    isSaved
                                      ? {
                                          borderColor: "#10B981",
                                          color: "#059669",
                                        }
                                      : undefined
                                  }
                                >
                                  {isSaved ? (
                                    <Check className="h-3.5 w-3.5" />
                                  ) : (
                                    <Plus className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <div className="text-xs font-bold leading-snug">
                              {item.meaning || "Tap word for details / add custom meaning"}
                            </div>

                            {item.urduMeaning && (
                              <div
                                dir="rtl"
                                lang="ur"
                                className="text-xs font-semibold leading-relaxed"
                                style={{
                                  color: "var(--lj-accent)",
                                  fontFamily: "'Noto Naskh Arabic', sans-serif",
                                }}
                              >
                                اردو: {item.urduMeaning}
                              </div>
                            )}

                            {item.sindhiMeaning && (
                              <div
                                dir="rtl"
                                lang="sd"
                                className="text-xs font-semibold leading-relaxed"
                                style={{
                                  color: "var(--lj-text)",
                                  fontFamily: "'Noto Naskh Arabic', sans-serif",
                                }}
                              >
                                سنڌي: {item.sindhiMeaning}
                              </div>
                            )}
                          </div>

                          <div
                            className="flex items-center justify-between gap-2 border-t pt-2 text-[11px]"
                            style={{ borderColor: "var(--lj-border)" }}
                          >
                            {firstOcc && (
                              <button
                                type="button"
                                onClick={() => {
                                  jumpToCue(firstOcc.cueId, false);
                                  const mediaEl = getActiveMediaEl();
                                  if (mediaEl) {
                                    mediaEl.play().catch(() => {});
                                    setIsPlayingMedia(true);
                                  } else {
                                    speakJapanese(firstOcc.text, playbackRate);
                                  }
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 font-[var(--font-mono)] font-semibold hover:underline"
                                style={{ color: "var(--lj-accent)" }}
                              >
                                <Play className="h-3 w-3" />
                                <span>Jump {formatClock(firstOcc.start)}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) =>
                                openWordTap(item.token, e.currentTarget, mediaTitle, true)
                              }
                              className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:underline"
                              style={{ color: "var(--lj-muted)" }}
                            >
                              <span>Details</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* DECK TAB 3: Detected Grammar Patterns */}
            {deckTab === "grammar" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="lj-tab-row">
                    {(["ALL", "N5", "N4"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setGrammarLevelFilter(lvl)}
                        className={`lj-tab-btn text-xs ${
                          grammarLevelFilter === lvl ? "lj-tab-btn--active" : ""
                        }`}
                      >
                        {lvl === "ALL" ? "All Patterns" : lvl} (
                        {grammarLevelCounts[lvl]})
                      </button>
                    ))}
                  </div>
                  <span
                    className="text-xs font-medium"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Detected automatically from imported subtitles
                  </span>
                </div>

                {filteredDetectedGrammar.length === 0 ? (
                  <div
                    className="rounded-xl border p-6 text-center text-xs"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-muted)",
                    }}
                  >
                    No grammar patterns matched. Load an .srt/.vtt subtitle file or clear the filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {filteredDetectedGrammar.map(({ rule, matches }) => {
                      const briefEn = summarizeBriefPurpose(
                        rule.explanation || rule.meaning
                      );
                      const briefUr = rule.explanationUr || rule.meaningUr;
                      const briefSd = rule.explanationSd || rule.meaningSd;
                      return (
                        <article
                          key={rule.id}
                          className="lj-cv-card space-y-2.5 rounded-xl border p-4"
                          style={{
                            borderColor: "var(--lj-border)",
                            background: "var(--lj-inset)",
                          }}
                        >
                          <div className="space-y-2">
                            {matches.slice(0, 3).map((m, mIdx) => (
                              <div
                                key={m.cueId}
                                className={
                                  mIdx > 0
                                    ? "space-y-1 border-t pt-2"
                                    : "space-y-1"
                                }
                                style={
                                  mIdx > 0
                                    ? { borderColor: "var(--lj-border)" }
                                    : undefined
                                }
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      jumpToCue(m.cueId, false);
                                      const mediaEl = getActiveMediaEl();
                                      if (mediaEl) {
                                        mediaEl.play().catch(() => {});
                                        setIsPlayingMedia(true);
                                      } else {
                                        speakJapanese(m.text, playbackRate);
                                      }
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1 font-[var(--font-mono)] text-[11px] font-bold hover:underline"
                                    style={{ color: "var(--lj-accent)" }}
                                  >
                                    <Play className="h-3 w-3" />
                                    <span>{formatClock(m.start)}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      speakJapanese(m.text, playbackRate)
                                    }
                                    aria-label={`Speak line ${m.cueId + 1}`}
                                    className="ns-mini-btn shrink-0"
                                  >
                                    <SpeakerGlyph className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <div
                                  className="font-[var(--font-jp)] text-sm sm:text-base leading-relaxed"
                                  style={{ color: "var(--lj-text)" }}
                                >
                                  {renderLineWithGrammarColor(
                                    m.text,
                                    m.matchedText
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div
                            className="border-t pt-2"
                            style={{ borderColor: "var(--lj-border)" }}
                          >
                            {renderGrammarPurposeBlock(
                              briefEn,
                              briefUr ? summarizeBriefPurpose(briefUr) : undefined,
                              briefSd ? summarizeBriefPurpose(briefSd) : undefined,
                              explanationLang
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* DECK TAB 4: Saved Words */}
            {deckTab === "saved" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-xs font-medium"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Synced with My Dictionary ({filteredSavedWords.length})
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkImportOpen(true)}
                      className="lj-tab-btn px-2.5 py-1 text-[11px] whitespace-nowrap"
                    >
                      <FileUp className="h-3 w-3" />
                      <span>Import List</span>
                    </button>
                    {enrichedPersonalDict.length > 0 && (
                      <button
                        type="button"
                        onClick={exportSavedWordsJson}
                        className="lj-tab-btn px-2.5 py-1 text-[11px] whitespace-nowrap"
                      >
                        <Download className="h-3 w-3" />
                        <span>Export JSON</span>
                      </button>
                    )}
                  </div>
                </div>

                {filteredSavedWords.length === 0 ? (
                  <div
                    className="rounded-xl border p-6 text-center text-xs"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-muted)",
                    }}
                  >
                    Tap any word in a subtitle, vocabulary card, or listening track to save it here.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {filteredSavedWords.map((item) => (
                      <div
                        key={item.id}
                        className="lj-cv-card space-y-1.5 rounded-xl border p-3.5"
                        style={{
                          borderColor: "var(--lj-border)",
                          background: "var(--lj-inset)",
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const built = buildDictEntryFromCustom(item);
                              const syntheticToken: SentenceWordToken = {
                                surface: built.word,
                                rawJp: built.word,
                                reading: built.reading,
                                romaji: built.romaji,
                                isPunctuation: false,
                                entry: built,
                              };
                              setTappedWordPopup({
                                token: syntheticToken,
                                anchorRect: { top: 0, left: 0, bottom: 0, width: 0 },
                                sourceTitle: item.sourceStoryTitle,
                              });
                            }}
                            className="cursor-pointer text-left hover:opacity-85"
                          >
                            <div className="font-[var(--font-jp)] text-base font-bold">
                              {item.word}
                            </div>
                            <div
                              className="text-[11px]"
                              style={{ color: "var(--lj-muted)" }}
                            >
                              {item.reading}
                              {showRomaji && item.romaji
                                ? ` · ${item.romaji}`
                                : ""}
                            </div>
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => speakJapanese(item.word)}
                              aria-label={`Speak ${item.word}`}
                              className="ns-mini-btn"
                            >
                              <SpeakerGlyph className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePersonalWord(item.id)}
                              aria-label={`Remove ${item.word}`}
                              className="ns-mini-btn"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs font-semibold">
                          {item.meaning}
                        </div>
                        {item.urduMeaning && (
                          <div
                            dir="rtl"
                            lang="ur"
                            className="text-xs font-semibold"
                            style={{
                              color: "var(--lj-accent)",
                              fontFamily: "'Noto Naskh Arabic', sans-serif",
                            }}
                          >
                            اردو: {item.urduMeaning}
                          </div>
                        )}
                        {item.sindhiMeaning && (
                          <div
                            dir="rtl"
                            lang="sd"
                            className="text-xs font-semibold"
                            style={{
                              color: "var(--lj-text)",
                              fontFamily: "'Noto Naskh Arabic', sans-serif",
                            }}
                          >
                            سنڌي: {item.sindhiMeaning}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================== TAB 3: MY DICTIONARY ===================== */}
      {mainTab === "dictionary" && (
        <DokkaiDictionaryView
          words={enrichedPersonalDict}
          showFurigana={showFurigana}
          showRomaji={showRomaji}
          explanationLang="all"
          onOpenAddModal={(prefill) => {
            setEditingDictWord(null);
            setAddWordPrefill(prefill || "");
            setAddWordReadingPrefill("");
            setAddWordOpen(true);
          }}
          onEditWord={(entry) => {
            setEditingDictWord(entry);
            setAddWordPrefill("");
            setAddWordReadingPrefill("");
            setAddWordOpen(true);
          }}
          onToggleRemembered={handleToggleRememberedWord}
          onDeleteWord={handleDeletePersonalWord}
          onOpenWordDetail={(entry) => {
            const built = buildDictEntryFromCustom(entry);
            const syntheticToken: SentenceWordToken = {
              surface: built.word,
              rawJp: built.word,
              reading: built.reading,
              romaji: built.romaji,
              isPunctuation: false,
              entry: built,
            };
            setTappedWordPopup({
              token: syntheticToken,
              anchorRect: { top: 0, left: 0, bottom: 0, width: 0 },
              sourceTitle: entry.sourceStoryTitle,
            });
          }}
          onOpenSourceStory={() => setMainTab("tracks")}
          onQuickAddBuiltIn={(entry) =>
            togglePersonalWord(entry, "Choukai Dictionary")
          }
          onOpenImportModal={() => setBulkImportOpen(true)}
          dictionaryTitle="My Choukai Dictionary · 聴解単語帳"
          emptyTitle="Your Choukai Dictionary is empty"
          emptyDescription="Save words directly from any video subtitle, vocabulary card, or listening track—stored separately from Dokkai."
        />
      )}

      {/* Centered Tapped Word Popup */}
      <DokkaiWordPopover
        token={tappedWordPopup?.token || null}
        anchorRect={tappedWordPopup?.anchorRect || null}
        showFurigana={showFurigana}
        showRomaji={showRomaji}
        explanationLang="all"
        isSavedInDict={Boolean(
          tappedWordPopup?.token &&
            (personalWordSet.has(tappedWordPopup.token.surface) ||
              Boolean(
                tappedWordPopup.token.entry?.word &&
                  personalWordSet.has(tappedWordPopup.token.entry.word)
              ))
        )}
        savedNote={
          tappedWordPopup?.token
            ? (
                personalWordByText.get(tappedWordPopup.token.surface) ||
                (tappedWordPopup.token.entry?.word
                  ? personalWordByText.get(tappedWordPopup.token.entry.word)
                  : undefined)
              )?.note
            : undefined
        }
        portalContainer={isFullscreen ? stageRef.current : undefined}
        onClose={() => {
          setTappedWordPopup(null);
          if (wasPlayingBeforeLookupRef.current) {
            wasPlayingBeforeLookupRef.current = false;
            const mediaEl = getActiveMediaEl();
            if (mediaEl) {
              mediaEl.play().catch(() => {});
              setIsPlayingMedia(true);
            } else if (mediaKind === "none" && cues.length > 0) {
              setIsPlayingMedia(true);
            }
          }
        }}
        onToggleSave={(entry) =>
          togglePersonalWord(entry, tappedWordPopup?.sourceTitle)
        }
        onOpenAddCustom={(word, reading) => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {});
          }
          setIsPseudoFullscreen(false);
          setTappedWordPopup(null);
          const existing = personalWordByText.get(word) || null;
          setEditingDictWord(existing);
          setAddWordPrefill(existing ? "" : word);
          setAddWordReadingPrefill(existing ? "" : reading);
          setAddWordOpen(true);
        }}
        onOpenFullWord={(entry) => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {});
          }
          setIsPseudoFullscreen(false);
          setTappedWordPopup(null);
          const existing = personalWordByText.get(entry.word);
          if (existing) {
            setEditingDictWord(existing);
            setAddWordPrefill("");
            setAddWordReadingPrefill("");
          } else {
            setEditingDictWord(null);
            setAddWordPrefill(entry.word);
            setAddWordReadingPrefill(entry.reading);
          }
          setAddWordOpen(true);
        }}
        onOpenKanji={(ch) => {
          setTappedWordPopup(null);
          openKanjiDetails(ch);
        }}
        onOnlineWordResolved={handleOnlineWordResolved}
      />

      {/* Centered Kanji Detail Modal */}
      {activeKanjiModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center p-4"
            style={{
              background: "rgba(6, 8, 18, 0.72)",
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveKanjiModal(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Kanji details for ${activeKanjiModal.kanji}`}
              className="w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-4"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-surface)",
                color: "var(--lj-text)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-2xl border font-[var(--font-jp)] text-4xl font-bold"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                    }}
                  >
                    {activeKanjiModal.kanji}
                  </div>
                  <div>
                    <div
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: "var(--lj-accent)" }}
                    >
                      {activeKanjiModal.jlpt} Kanji
                    </div>
                    <div className="mt-0.5 text-base font-bold">
                      {activeKanjiModal.englishMeaning}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveKanjiModal(null)}
                  aria-label="Close kanji details"
                  className="ns-mini-btn"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div style={{ color: "var(--lj-muted)" }}>Onyomi</div>
                  <div className="mt-1 font-[var(--font-jp)] font-bold">
                    {activeKanjiModal.onyomi || "—"}
                  </div>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div style={{ color: "var(--lj-muted)" }}>Kunyomi</div>
                  <div className="mt-1 font-[var(--font-jp)] font-bold">
                    {activeKanjiModal.kunyomi || "—"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div
                    className="text-[11px] font-bold"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Urdu · اردو
                  </div>
                  <div
                    dir="rtl"
                    lang="ur"
                    className="mt-1 text-sm font-bold"
                    style={{
                      color: "var(--lj-accent)",
                      fontFamily: "'Noto Naskh Arabic', sans-serif",
                    }}
                  >
                    {activeKanjiModal.urduMeaning || "—"}
                  </div>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div
                    className="text-[11px] font-bold"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Sindhi · سنڌي
                  </div>
                  <div
                    dir="rtl"
                    lang="sd"
                    className="mt-1 text-sm font-bold"
                    style={{
                      color: "var(--lj-text)",
                      fontFamily: "'Noto Naskh Arabic', sans-serif",
                    }}
                  >
                    {activeKanjiModal.sindhiMeaning || "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          (isFullscreen && stageRef.current) || document.body
        )}

      {/* Add / Edit Word Modal */}
      <DokkaiAddWordModal
        open={addWordOpen}
        onClose={() => {
          setAddWordOpen(false);
          setEditingDictWord(null);
          setAddWordPrefill("");
          setAddWordReadingPrefill("");
        }}
        onSave={handleSaveCustomWord}
        initialWord={addWordPrefill}
        initialReading={addWordReadingPrefill}
        editingEntry={editingDictWord}
        sourceStoryTitle={
          activeTrack ? activeTrack.title : "Choukai Listening"
        }
        existingWordsSet={personalWordSet}
      />

      {/* Bulk Word List Import Modal */}
      <BulkImportWordsModal
        open={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        onImportWords={handleBulkImportWords}
        sourceTitle={mediaTitle || "Choukai Listening"}
      />
    </div>
  );
}
