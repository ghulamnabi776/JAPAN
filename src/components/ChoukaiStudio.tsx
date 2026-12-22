import {
  BookOpen,
  BookmarkCheck,
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Film,
  Languages,
  Link2,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Repeat,
  RotateCcw,
  RotateCw,
  Settings,
  Sparkles,
  Trash2,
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
import type { PassageDictEntry } from "../data/dokkaiDictionary";
import {
  tokenizeSentenceWithFurigana,
  type SentenceWordToken,
} from "../data/dokkaiTokenizer";
import type { ExplanationLang } from "../types/grammar";
import {
  CHOUKAI_PERSONAL_DICT_KEY,
  DOKKAI_PERSONAL_DICT_KEY,
  loadPersonalDict,
  savePersonalDict,
  type PersonalDictWord,
} from "../utils/dokkaiStorage";
import {
  computeChoukaiMediaCacheKey,
  deleteCachedChoukaiSubtitles,
  getCachedChoukaiSubtitles,
  getYouTubeCacheKey,
  listCachedChoukaiSubtitles,
  loadAllChoukaiUploads,
  removeChoukaiJpSubsUpload,
  removeChoukaiTrSubsUpload,
  removeChoukaiVideoUpload,
  renameCachedChoukaiSubtitles,
  saveCachedChoukaiSubtitles,
  saveChoukaiJpSubsUpload,
  saveChoukaiPlayerPrefs,
  saveChoukaiTrSubsUpload,
  saveChoukaiVideoUpload,
  updateChoukaiVideoAspect,
  type CachedChoukaiSubtitleRecord,
  type CachedSubtitleSource,
} from "../utils/choukaiMediaIdb";
import { saveMediaBlobsToIdb } from "../utils/ankiMediaIdb";
import { explainJapaneseLineOffline } from "../utils/choukaiGrammarExplain";
import { speakJapanese, stopJapaneseSpeech } from "../utils/speech";
import {
  autoAlignTranslationCues,
  autoSyncSubtitlesWithMedia,
  extractAudioClipWav,
} from "../utils/subtitleAutoSync";
import {
  JP_CHAR_RE,
  mergeTranslationCues,
  parseSubtitleText,
  parseTranslationSubtitleText,
  type ParsedSubtitleCue,
} from "../utils/subtitleParser";
import { DokkaiWordPopover, type PopoverAnchorRect } from "./DokkaiWordPopover";
import { SpeakerGlyph } from "./SpeakerGlyph";

interface ChoukaiStudioProps {
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  onToggleFurigana?: () => void;
  onFullscreenChange?: (active: boolean) => void;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
const MAX_VISIBLE_LINES = 60;
const TOKENIZE_CACHE_MAX = 600;
const tokenizeCache = new Map<string, SentenceWordToken[]>();

function cachedTokenizeSentence(text: string): SentenceWordToken[] {
  if (!text) return [];
  const hit = tokenizeCache.get(text);
  if (hit) return hit;
  let result: SentenceWordToken[] = [];
  try {
    result = tokenizeSentenceWithFurigana(text, []);
  } catch {
    result = [];
  }
  if (tokenizeCache.size >= TOKENIZE_CACHE_MAX) {
    const firstKey = tokenizeCache.keys().next().value;
    if (firstKey !== undefined) tokenizeCache.delete(firstKey);
  }
  tokenizeCache.set(text, result);
  return result;
}

const END_PUNCT_RE = /[。！？…!?」』）\]]$/;
const CONTINUATION_START_RE =
  /^(から|けど|けれど|のに|ので|そして|それで|それに|でも|また|または|ながら|って|という|とか|ように|ために|て|で|じゃ|なら|ば|たら|が|を|に|へ|の|は|も|と)/;

function buildCompleteSentenceForCue(
  list: ParsedSubtitleCue[],
  cueIdx: number
): { jp: string; en?: string; start: number; end: number } | undefined {
  const base = list[cueIdx];
  if (!base?.text?.trim()) return undefined;

  let lo = cueIdx;
  let hi = cueIdx;
  const MAX_CHARS = 75;
  const MAX_SPAN_SEC = 12;

  const spanLen = () => {
    let s = 0;
    for (let k = lo; k <= hi; k += 1) s += list[k].text.trim().length;
    return s;
  };

  // Expand backward if current cue looks like a continuation of previous fragment
  while (lo > 0) {
    const prev = list[lo - 1];
    const cur = list[lo];
    const gap = cur.start - prev.end;
    const prevIncomplete = !END_PUNCT_RE.test(prev.text.trim());
    const curContinues = CONTINUATION_START_RE.test(cur.text.trim());
    if (
      gap > 1.4 ||
      (!prevIncomplete && !curContinues) ||
      list[hi].end - prev.start > MAX_SPAN_SEC ||
      spanLen() + prev.text.trim().length > MAX_CHARS
    ) {
      break;
    }
    lo -= 1;
  }

  // Expand forward if last cue in sentence is still an incomplete fragment
  while (hi + 1 < list.length) {
    const cur = list[hi];
    const next = list[hi + 1];
    const gap = next.start - cur.end;
    const curIncomplete = !END_PUNCT_RE.test(cur.text.trim());
    const nextContinues = CONTINUATION_START_RE.test(next.text.trim());
    if (
      gap > 1.4 ||
      (!curIncomplete && !nextContinues) ||
      next.end - list[lo].start > MAX_SPAN_SEC ||
      spanLen() + next.text.trim().length > MAX_CHARS
    ) {
      break;
    }
    hi += 1;
  }

  const jpParts: string[] = [];
  const enParts: string[] = [];
  for (let k = lo; k <= hi; k += 1) {
    const c = list[k];
    const t = c.text.trim();
    if (t) jpParts.push(t);
    const tr = getCueTranslations(c);
    const trText = (tr.en || tr.ur || tr.sd || "").trim();
    if (trText && !enParts.includes(trText)) enParts.push(trText);
  }

  return {
    jp: jpParts.join(" "),
    en: enParts.length > 0 ? enParts.join(" ") : undefined,
    start: list[lo].start,
    end: list[hi].end,
  };
}

const YT_STORAGE_KEY = "nihongo_choukai_yt_v1";
const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

interface SavedYouTubeVideo {
  videoId: string;
  title: string;
  url: string;
}

interface YtPlayerLike {
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
  playVideo?: () => void;
  pauseVideo?: () => void;
  setPlaybackRate?: (rate: number) => void;
  mute?: () => void;
  unMute?: () => void;
  isMuted?: () => boolean;
  destroy?: () => void;
}

function extractYouTubeVideoId(input: string): string | null {
  const trimmed = String(input || "").trim();
  if (!trimmed) return null;
  if (YT_ID_RE.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1] && YT_ID_RE.test(m[1])) {
      return m[1];
    }
  }
  return null;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const whole = Math.floor(sec);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = whole % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  const mb = bytes / (1024 * 1024);
  return mb >= 100 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
}

function formatSrtTimestamp(sec: number): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const totalMs = Math.round(safe * 1000);
  const ms = totalMs % 1000;
  const totalS = Math.floor(totalMs / 1000);
  const s = totalS % 60;
  const totalM = Math.floor(totalS / 60);
  const m = totalM % 60;
  const h = Math.floor(totalM / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

function buildSrtFromCues(list: ParsedSubtitleCue[]): string {
  return list
    .map((cue, idx) => {
      const start = formatSrtTimestamp(cue.start);
      const end = formatSrtTimestamp(Math.max(cue.start + 0.4, cue.end));
      return `${idx + 1}\n${start} --> ${end}\n${cue.text}`;
    })
    .join("\n\n");
}

function buildTranslationSrtFromCues(list: ParsedSubtitleCue[]): string {
  return list
    .map((cue, idx) => {
      const lines: string[] = [];
      if (cue.translation?.trim()) lines.push(`EN: ${cue.translation.trim()}`);
      if (cue.translationUr?.trim()) lines.push(`UR: ${cue.translationUr.trim()}`);
      if (cue.translationSd?.trim()) lines.push(`SD: ${cue.translationSd.trim()}`);
      if (!lines.length) return null;
      const start = formatSrtTimestamp(cue.start);
      const end = formatSrtTimestamp(Math.max(cue.start + 0.4, cue.end));
      return `${idx + 1}\n${start} --> ${end}\n${lines.join("\n")}`;
    })
    .filter((block): block is string => Boolean(block))
    .join("\n\n");
}

function findCueIndexForTime(
  list: ParsedSubtitleCue[],
  subTime: number
): number {
  if (!list.length) return -1;
  let lo = 0;
  let hi = list.length - 1;
  let candidate = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].start <= subTime) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  if (candidate < 0) return 0;
  return candidate;
}

const CLOSE_PUNCT_RE = /^[、。！？）」』】］.,!?;:)\]]/;
const OPEN_PUNCT_RE = /[（「『【［(\[]$/;

function isWhitespaceToken(tok: SentenceWordToken): boolean {
  return tok.isPunctuation && /^[\s\u3000]+$/.test(tok.surface);
}

function getWordGapClass(list: SentenceWordToken[], idx: number): string {
  const tok = list[idx];
  if (tok.isPunctuation && OPEN_PUNCT_RE.test(tok.surface)) return "mr-0";
  let nextIdx = idx + 1;
  while (nextIdx < list.length && isWhitespaceToken(list[nextIdx])) {
    nextIdx += 1;
  }
  const next = list[nextIdx];
  if (!next) return "mr-0";
  if (next.isPunctuation && CLOSE_PUNCT_RE.test(next.surface)) return "mr-0";
  return "mr-[0.22em]";
}

function isAudioFile(file: File): boolean {
  return (
    file.type.startsWith("audio/") ||
    /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name)
  );
}

function stripTranslationsFromCues(
  cues: ParsedSubtitleCue[]
): ParsedSubtitleCue[] {
  return cues.map((c) => ({
    id: c.id,
    start: c.start,
    end: c.end,
    text: c.text,
    rawCueText: c.rawCueText,
  }));
}

function getCueTranslations(cue: ParsedSubtitleCue): {
  en: string;
  ur: string;
  sd: string;
} {
  return {
    en: (cue.translation || "").trim(),
    ur: (cue.translationUr || "").trim(),
    sd: (cue.translationSd || "").trim(),
  };
}

interface CueRowProps {
  cue: ParsedSubtitleCue;
  index: number;
  isActive: boolean;
  showSubtitles: boolean;
  showTranslation: boolean;
  showFurigana: boolean;
  explanationLang: ExplanationLang;
  onJump: (index: number) => void;
  onWordTap: (
    token: SentenceWordToken,
    anchorEl: HTMLElement,
    cueIdx: number
  ) => void;
}

const TranscriptRow = memo(function TranscriptRow({
  cue,
  index,
  isActive,
  showSubtitles,
  showTranslation,
  showFurigana,
  explanationLang,
  onJump,
  onWordTap,
}: CueRowProps) {
  const tokens = useMemo(() => cachedTokenizeSentence(cue.text), [cue.text]);

  const tr = getCueTranslations(cue);
  const showEn =
    Boolean(tr.en) && (explanationLang === "all" || explanationLang === "en");
  const showUr =
    Boolean(tr.ur) && (explanationLang === "all" || explanationLang === "ur");
  const showSd =
    Boolean(tr.sd) && (explanationLang === "all" || explanationLang === "sd");
  const hasAnyVisibleTr = showEn || showUr || showSd;
  const fallbackTr =
    !hasAnyVisibleTr && (tr.en || tr.ur || tr.sd)
      ? { en: tr.en, ur: tr.ur, sd: tr.sd }
      : null;

  return (
    <div
      className="flex items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors"
      style={{
        borderColor: isActive ? "var(--lj-accent)" : "var(--lj-border)",
        background: isActive ? "var(--neu-surface-grad)" : "var(--lj-inset)",
        contentVisibility: "auto",
        containIntrinsicSize: "0 68px",
      }}
    >
      <button
        type="button"
        onClick={() => onJump(index)}
        title={`Play from ${formatClock(cue.start)}`}
        className="mt-0.5 shrink-0 cursor-pointer rounded-lg border px-2 py-1 font-[var(--font-mono)] text-[11px] font-medium tabular-nums transition-opacity hover:opacity-80"
        style={{
          borderColor: "var(--lj-border)",
          color: isActive ? "var(--lj-accent)" : "var(--lj-muted)",
          background: "var(--lj-bg)",
        }}
      >
        {formatClock(cue.start)}
      </button>

      <div className="min-w-0 flex-1 space-y-1">
        {showSubtitles && (
          <div
            className="flex flex-wrap items-baseline gap-x-0 gap-y-1 font-[var(--font-jp)] text-sm leading-[1.85] sm:text-[15px]"
            style={{ color: "var(--lj-text)" }}
          >
            {tokens.length > 0 ? (
              tokens.map((tok, tokIdx) => {
                if (isWhitespaceToken(tok)) return null;
                const gapClass = getWordGapClass(tokens, tokIdx);
                if (tok.isPunctuation) {
                  return (
                    <span key={tokIdx} className={gapClass}>
                      {tok.surface}
                    </span>
                  );
                }
                return (
                  <button
                    key={tokIdx}
                    type="button"
                    onClick={(e) => onWordTap(tok, e.currentTarget, index)}
                    className={`cursor-pointer rounded px-0.5 transition-colors hover:bg-black/10 dark:hover:bg-white/10 ${gapClass}`}
                    style={{ color: "var(--lj-text)" }}
                  >
                    {showFurigana && tok.reading && tok.reading !== tok.surface ? (
                      <ruby className="[ruby-position:over]">
                        {tok.surface}
                        <rp>(</rp>
                        <rt
                          className="text-[0.58em] font-normal leading-none tracking-normal"
                          style={{ color: "var(--lj-muted)" }}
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
              })
            ) : (
              <button
                type="button"
                onClick={() => onJump(index)}
                className="cursor-pointer text-left"
                style={{ color: "var(--lj-text)" }}
              >
                {cue.text}
              </button>
            )}
          </div>
        )}

        {showTranslation && (hasAnyVisibleTr || fallbackTr) && (
          <div className="space-y-0.5 pt-0.5 text-xs sm:text-[13px]">
            {(showEn || fallbackTr?.en) && (
              <div style={{ color: "var(--lj-muted)" }}>{tr.en}</div>
            )}
            {(showUr || fallbackTr?.ur) && (
              <div
                dir="rtl"
                lang="ur"
                className="font-[var(--font-ur)] leading-relaxed"
                style={{ color: "var(--lj-muted)" }}
              >
                {tr.ur}
              </div>
            )}
            {(showSd || fallbackTr?.sd) && (
              <div
                dir="rtl"
                lang="sd"
                className="font-[var(--font-ur)] leading-relaxed"
                style={{ color: "var(--lj-muted)" }}
              >
                {tr.sd}
              </div>
            )}
          </div>
        )}
      </div>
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
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const subInputRef = useRef<HTMLInputElement | null>(null);
  const trInputRef = useRef<HTMLInputElement | null>(null);
  const mediaUrlRef = useRef<string | null>(null);
  const mediaBlobRef = useRef<Blob | null>(null);
  const currentMediaCacheKeyRef = useRef<string | null>(null);
  const autoAbortRef = useRef<AbortController | null>(null);
  const hydratedRef = useRef(false);
  const pendingResumeTimeRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const [savedSubLibrary, setSavedSubLibrary] = useState<CachedChoukaiSubtitleRecord[]>([]);
  const [currentMediaCacheKey, setCurrentMediaCacheKey] = useState<string | null>(null);
  const [renamingCacheKey, setRenamingCacheKey] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [autoJob, setAutoJob] = useState<{
    mode: "subtitles" | "translate";
    progress: number;
    message: string;
  } | null>(null);

  const [ytVideo, setYtVideo] = useState<SavedYouTubeVideo | null>(() => {
    try {
      const raw = window.localStorage.getItem(YT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<SavedYouTubeVideo>;
      const id = extractYouTubeVideoId(String(parsed?.videoId || parsed?.url || ""));
      if (!id) return null;
      return {
        videoId: id,
        title: String(parsed?.title || `YouTube (${id})`).slice(0, 140),
        url: `https://www.youtube.com/watch?v=${id}`,
      };
    } catch {
      return null;
    }
  });
  const [ytInput, setYtInput] = useState("");
  const [ytLoading, setYtLoading] = useState(false);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YtPlayerLike | null>(null);

  const [hydrating, setHydrating] = useState(true);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"none" | "video" | "audio">("none");
  const [mediaName, setMediaName] = useState<string | null>(null);
  const [mediaSize, setMediaSize] = useState<number>(0);
  const [videoAspect, setVideoAspect] = useState<number | null>(null);

  const [jpSubName, setJpSubName] = useState<string | null>(null);
  const [jpRawCues, setJpRawCues] = useState<ParsedSubtitleCue[]>([]);
  const [trSubName, setTrSubName] = useState<string | null>(null);
  const [trRawText, setTrRawText] = useState<string | null>(null);
  const [cues, setCues] = useState<ParsedSubtitleCue[]>([]);

  const [activeCueIdx, setActiveCueIdx] = useState(0);
  const activeCueIdxRef = useRef(0);
  activeCueIdxRef.current = activeCueIdx;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loopLine, setLoopLine] = useState(false);
  const [offsetMs, setOffsetMs] = useState(0);
  const offsetMsRef = useRef(0);
  offsetMsRef.current = offsetMs;
  const [isAutoSyncing, setIsAutoSyncing] = useState(false);
  const autoSyncRunIdRef = useRef(0);
  const runAutoSyncRef = useRef<
    | ((
        targetCues?: ParsedSubtitleCue[],
        opts?: { autoTriggered?: boolean }
      ) => Promise<void>)
    | null
  >(null);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showGrammar, setShowGrammar] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isNativeFullscreenRef = useRef(false);
  const [dragOver, setDragOver] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(MAX_VISIBLE_LINES);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hoverSeek, setHoverSeek] = useState<{ pct: number; time: number } | null>(null);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [seekBadge, setSeekBadge] = useState<"back" | "forward" | "play" | "pause" | null>(null);

  const controlsTimerRef = useRef<number | null>(null);
  const seekBadgeTimerRef = useRef<number | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const scrubberFillRef = useRef<HTMLDivElement | null>(null);
  const scrubberThumbRef = useRef<HTMLDivElement | null>(null);
  const singleClickTimerRef = useRef<number | null>(null);

  const [notice, setNotice] = useState<{
    kind: "info" | "error";
    text: string;
  } | null>(null);
  const [tappedWord, setTappedWord] = useState<{
    token: SentenceWordToken;
    anchorRect: PopoverAnchorRect;
    sentence?: { jp: string; en?: string; start?: number; end?: number };
  } | null>(null);
  const [choukaiDict, setChoukaiDict] = useState<PersonalDictWord[]>(() =>
    loadPersonalDict(CHOUKAI_PERSONAL_DICT_KEY)
  );
  const [dokkaiDict, setDokkaiDict] = useState<PersonalDictWord[]>(() =>
    loadPersonalDict(DOKKAI_PERSONAL_DICT_KEY)
  );

  const cuesRef = useRef<ParsedSubtitleCue[]>(cues);
  cuesRef.current = cues;
  const currentTimeRef = useRef(0);
  currentTimeRef.current = currentTime;

  const flashNotice = useCallback(
    (text: string, kind: "info" | "error" = "info") => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNotice({ kind, text });
      noticeTimerRef.current = window.setTimeout(() => {
        setNotice(null);
        noticeTimerRef.current = null;
      }, kind === "error" ? 12000 : 3500);
    },
    []
  );

  useEffect(() => {
    const onDictUpdated = () => {
      setChoukaiDict(loadPersonalDict(CHOUKAI_PERSONAL_DICT_KEY));
      setDokkaiDict(loadPersonalDict(DOKKAI_PERSONAL_DICT_KEY));
    };
    window.addEventListener("nihongo-personal-dict-updated", onDictUpdated);
    return () => {
      window.removeEventListener("nihongo-personal-dict-updated", onDictUpdated);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      if (controlsTimerRef.current !== null) {
        window.clearTimeout(controlsTimerRef.current);
      }
      if (seekBadgeTimerRef.current !== null) {
        window.clearTimeout(seekBadgeTimerRef.current);
      }
      if (singleClickTimerRef.current !== null) {
        window.clearTimeout(singleClickTimerRef.current);
      }
      if (mediaUrlRef.current) {
        try {
          URL.revokeObjectURL(mediaUrlRef.current);
        } catch {
          // ignore
        }
        mediaUrlRef.current = null;
      }
      if (autoAbortRef.current) {
        autoAbortRef.current.abort();
        autoAbortRef.current = null;
      }
      stopJapaneseSpeech();
    };
  }, []);

  const getActiveMediaEl = useCallback((): HTMLMediaElement | null => {
    if (mediaKind === "video") return videoRef.current;
    if (mediaKind === "audio") return audioRef.current;
    return null;
  }, [mediaKind]);

  // Helper to apply JP + optional translation merge cleanly (with auto timestamp sync!)
  const computeMergedCues = useCallback(
    (
      baseCues: ParsedSubtitleCue[],
      translationText: string | null
    ): {
      cues: ParsedSubtitleCue[];
      matchedCount: number;
      alignOffsetMs: number;
      usedProportional: boolean;
    } => {
      if (!baseCues.length) {
        return { cues: [], matchedCount: 0, alignOffsetMs: 0, usedProportional: false };
      }
      if (!translationText) {
        return { cues: baseCues, matchedCount: 0, alignOffsetMs: 0, usedProportional: false };
      }
      const trCues = parseTranslationSubtitleText(translationText);
      if (!trCues.length) {
        return { cues: baseCues, matchedCount: 0, alignOffsetMs: 0, usedProportional: false };
      }
      const direct = mergeTranslationCues(baseCues, trCues);
      if (direct.matchedCount >= Math.ceil(baseCues.length * 0.6)) {
        return {
          cues: direct.merged,
          matchedCount: direct.matchedCount,
          alignOffsetMs: 0,
          usedProportional: false,
        };
      }
      const aligned = autoAlignTranslationCues(baseCues, trCues);
      const syncedMerge = mergeTranslationCues(baseCues, aligned.shiftedCues);
      if (syncedMerge.matchedCount > direct.matchedCount) {
        return {
          cues: syncedMerge.merged,
          matchedCount: syncedMerge.matchedCount,
          alignOffsetMs: aligned.offsetMs,
          usedProportional: aligned.usedFallbackProportional,
        };
      }
      return {
        cues: direct.matchedCount > 0 ? direct.merged : baseCues,
        matchedCount: direct.matchedCount,
        alignOffsetMs: 0,
        usedProportional: false,
      };
    },
    []
  );

  const refreshSavedSubLibrary = useCallback(async () => {
    const list = await listCachedChoukaiSubtitles();
    setSavedSubLibrary(list);
    return list;
  }, []);

  const applyCachedSubtitleRecord = useCallback(
    async (record: CachedChoukaiSubtitleRecord, persistActive = true) => {
      const jpOnly = stripTranslationsFromCues(record.jpCues);
      const trSrt = record.trSrt || null;
      const { cues: merged } = computeMergedCues(jpOnly, trSrt);

      setJpSubName(record.jpSubName);
      setJpRawCues(jpOnly);
      setTrSubName(trSrt ? record.trSubName || `${record.jpSubName}.tr.srt` : null);
      setTrRawText(trSrt);
      setCues(merged);
      setVisibleLimit(MAX_VISIBLE_LINES);
      setShowSubtitles(true);
      if (trSrt || merged.some((c) => c.translation || c.translationUr || c.translationSd)) {
        setShowTranslation(true);
      }

      const syncIdx =
        currentTimeRef.current > 0
          ? findCueIndexForTime(merged, currentTimeRef.current - offsetMsRef.current / 1000)
          : 0;
      activeCueIdxRef.current = Math.max(0, syncIdx);
      setActiveCueIdx(Math.max(0, syncIdx));

      if (!mediaBlobRef.current && !ytVideo && merged.length > 0) {
        setDuration(record.durationSec || merged[merged.length - 1].end || 0);
      }

      if (persistActive) {
        try {
          await saveChoukaiJpSubsUpload({
            name: record.jpSubName,
            rawText: record.jpSrt || buildSrtFromCues(jpOnly),
            cues: jpOnly,
          });
          if (trSrt) {
            await saveChoukaiTrSubsUpload({
              name: record.trSubName || `${record.jpSubName}.tr.srt`,
              rawText: trSrt,
            });
          } else {
            await removeChoukaiTrSubsUpload();
          }
        } catch {
          // Non-fatal active-slot sync error
        }
      }
      return merged;
    },
    [computeMergedCues, ytVideo]
  );

  const persistSubtitleToCache = useCallback(
    async (params: {
      cacheKey: string;
      kind: "local" | "youtube";
      label: string;
      videoId?: string;
      fileName?: string;
      fileSize?: number;
      jpSubName: string;
      jpSrt: string;
      jpCues: ParsedSubtitleCue[];
      trSubName: string | null;
      trSrt: string | null;
      durationSec?: number;
      trimmed?: boolean;
      source: CachedSubtitleSource;
    }) => {
      if (!params.cacheKey || !params.jpCues.length) return;
      try {
        await saveCachedChoukaiSubtitles({
          ...params,
          jpCues: stripTranslationsFromCues(params.jpCues),
        });
        await refreshSavedSubLibrary();
      } catch {
        // Non-fatal cache write failure
      }
    },
    [refreshSavedSubLibrary]
  );

  // Hydrate persisted Video, Subtitles, Translation, Preferences & Saved Subtitle Cache from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [saved, library] = await Promise.all([
          loadAllChoukaiUploads(),
          listCachedChoukaiSubtitles(),
        ]);
        if (cancelled) return;
        setSavedSubLibrary(library);

        if (saved.prefs) {
          if (
            typeof saved.prefs.offsetMs === "number" &&
            Number.isFinite(saved.prefs.offsetMs)
          ) {
            setOffsetMs(saved.prefs.offsetMs);
          }
          if (
            typeof saved.prefs.playbackRate === "number" &&
            saved.prefs.playbackRate >= 0.5 &&
            saved.prefs.playbackRate <= 2
          ) {
            setPlaybackRate(saved.prefs.playbackRate);
          }
          if (typeof saved.prefs.showSubtitles === "boolean") {
            setShowSubtitles(saved.prefs.showSubtitles);
          }
          setShowTranslation(Boolean(saved.prefs.showTranslation));
          if (
            typeof saved.prefs.lastTime === "number" &&
            saved.prefs.lastTime > 0
          ) {
            pendingResumeTimeRef.current = saved.prefs.lastTime;
          }
        }

        let localKey: string | null = null;
        if (saved.video?.blob) {
          const url = URL.createObjectURL(saved.video.blob);
          mediaUrlRef.current = url;
          mediaBlobRef.current = saved.video.blob;
          setMediaUrl(url);
          setMediaKind(saved.video.kind);
          setMediaName(saved.video.name);
          setMediaSize(saved.video.size || saved.video.blob.size);
          setVideoAspect(saved.video.aspect || null);
          localKey = await computeChoukaiMediaCacheKey(
            saved.video.blob,
            saved.video.name
          );
          if (!cancelled) {
            currentMediaCacheKeyRef.current = localKey;
            setCurrentMediaCacheKey(localKey);
          }
        }

        let loadedJpName = saved.jpSubs?.name || null;
        let loadedJpCues = Array.isArray(saved.jpSubs?.cues)
          ? saved.jpSubs!.cues
          : [];
        let loadedJpRaw = saved.jpSubs?.rawText || "";
        let loadedTrName = saved.trSubs?.name || null;
        let loadedTrText = saved.trSubs?.rawText || null;

        const savedYtId = (() => {
          try {
            const raw = window.localStorage.getItem(YT_STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw) as Partial<SavedYouTubeVideo>;
            return extractYouTubeVideoId(String(parsed?.videoId || parsed?.url || ""));
          } catch {
            return null;
          }
        })();

        // If active subtitle slot is empty, auto-restore from per-video subtitle cache
        if (loadedJpCues.length === 0) {
          const lookupKey =
            localKey || (savedYtId ? getYouTubeCacheKey(savedYtId) : null);
          if (lookupKey) {
            const cached = await getCachedChoukaiSubtitles(lookupKey);
            if (!cancelled && cached && cached.jpCues.length > 0) {
              loadedJpName = cached.jpSubName;
              loadedJpCues = cached.jpCues;
              loadedJpRaw = cached.jpSrt || buildSrtFromCues(cached.jpCues);
              loadedTrName = cached.trSrt ? cached.trSubName : null;
              loadedTrText = cached.trSrt || null;
            }
          }
        } else {
          // Backfill currently loaded subtitles into the per-video cache so they stay saved
          const backfillKey =
            savedYtId && !localKey
              ? getYouTubeCacheKey(savedYtId)
              : localKey;
          if (backfillKey && !library.some((r) => r.cacheKey === backfillKey)) {
            const isYt = Boolean(savedYtId && !localKey);
            const cleanBackfill = stripTranslationsFromCues(loadedJpCues);
            await saveCachedChoukaiSubtitles({
              cacheKey: backfillKey,
              kind: isYt ? "youtube" : "local",
              label: isYt
                ? loadedJpName?.replace(/\.yt\.ja\.srt$/i, "") || `YouTube (${savedYtId})`
                : saved.video?.name || loadedJpName || "Video",
              videoId: isYt ? savedYtId || undefined : undefined,
              fileName: !isYt ? saved.video?.name : undefined,
              fileSize: !isYt ? saved.video?.size || saved.video?.blob.size : undefined,
              jpSubName: loadedJpName || "subtitles.srt",
              jpSrt: loadedJpRaw || buildSrtFromCues(cleanBackfill),
              jpCues: cleanBackfill,
              trSubName: loadedTrText ? loadedTrName : null,
              trSrt: loadedTrText,
              source: isYt ? "youtube" : loadedJpName?.includes(".auto.") ? "auto-ai" : "upload",
            }).catch(() => {});
            const updatedList = await listCachedChoukaiSubtitles();
            if (!cancelled) setSavedSubLibrary(updatedList);
          }
        }

        if (cancelled) return;

        if (loadedJpName && loadedJpCues.length > 0) {
          setJpSubName(loadedJpName);
          setJpRawCues(loadedJpCues);
        }
        if (loadedTrName && loadedTrText) {
          setTrSubName(loadedTrName);
          setTrRawText(loadedTrText);
        }

        if (loadedJpCues.length > 0) {
          const { cues: merged } = computeMergedCues(loadedJpCues, loadedTrText);
          setCues(merged);
          const resumeT = saved.prefs?.lastTime || 0;
          const resumeIdx =
            resumeT > 0 ? findCueIndexForTime(merged, resumeT) : 0;
          setActiveCueIdx(Math.max(0, resumeIdx));
          if (!saved.video) {
            setDuration(merged[merged.length - 1]?.end || 0);
          }
        }

        hydratedRef.current = true;
        setHydrating(false);
      } catch {
        if (!cancelled) {
          hydratedRef.current = true;
          setHydrating(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [computeMergedCues]);

  const ytLastTapRef = useRef<{ time: number; zone: "left" | "center" | "right" } | null>(null);
  const lastMediaTickRef = useRef<number>(0);
  const loopLineRef = useRef<boolean>(loopLine);
  loopLineRef.current = loopLine;
  const playbackRateRef = useRef<number>(playbackRate);
  playbackRateRef.current = playbackRate;
  const isMutedRef = useRef<boolean>(isMuted);
  isMutedRef.current = isMuted;
  const showSubtitlesRef = useRef<boolean>(showSubtitles);
  showSubtitlesRef.current = showSubtitles;
  const showTranslationRef = useRef<boolean>(showTranslation);
  showTranslationRef.current = showTranslation;

  // Persist player preferences whenever they change (after hydration)
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveChoukaiPlayerPrefs({
        offsetMs,
        playbackRate,
        showSubtitles,
        showTranslation,
        lastTime: currentTimeRef.current,
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [offsetMs, playbackRate, showSubtitles, showTranslation, isPlaying]);

  // Save resume position when leaving or hiding the page
  useEffect(() => {
    const flushTime = () => {
      if (!hydratedRef.current) return;
      void saveChoukaiPlayerPrefs({
        offsetMs: offsetMsRef.current,
        playbackRate,
        showSubtitles,
        showTranslation,
        lastTime: currentTimeRef.current,
      });
    };
    const onVisChange = () => {
      if (document.visibilityState === "hidden") flushTime();
    };
    window.addEventListener("beforeunload", flushTime);
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      window.removeEventListener("beforeunload", flushTime);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [playbackRate, showSubtitles, showTranslation]);

  // Recompute active subtitle cue immediately when sync offset changes (even while paused)
  useEffect(() => {
    const list = cuesRef.current;
    if (!list.length) return;
    const found = findCueIndexForTime(list, currentTimeRef.current - offsetMs / 1000);
    if (found >= 0 && found !== activeCueIdxRef.current) {
      activeCueIdxRef.current = found;
      setActiveCueIdx(found);
    }
  }, [offsetMs]);

  // YouTube-style auto-hide controls when playing and idle
  const pokeControls = useCallback(() => {
    setControlsVisible(true);
    if (controlsTimerRef.current !== null) {
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = null;
    }
    if (isPlaying && !settingsOpen && !tappedWord && !isDraggingSeek) {
      controlsTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
        controlsTimerRef.current = null;
      }, 2800);
    }
  }, [isPlaying, settingsOpen, tappedWord, isDraggingSeek]);

  useEffect(() => {
    if (!isPlaying || settingsOpen || tappedWord || isDraggingSeek) {
      setControlsVisible(true);
      if (controlsTimerRef.current !== null) {
        window.clearTimeout(controlsTimerRef.current);
        controlsTimerRef.current = null;
      }
      return;
    }
    controlsTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
      controlsTimerRef.current = null;
    }, 2800);
    return () => {
      if (controlsTimerRef.current !== null) {
        window.clearTimeout(controlsTimerRef.current);
        controlsTimerRef.current = null;
      }
    };
  }, [isPlaying, settingsOpen, tappedWord, isDraggingSeek]);

  const flashSeekBadge = useCallback(
    (kind: "back" | "forward" | "play" | "pause") => {
      setSeekBadge(kind);
      if (seekBadgeTimerRef.current !== null) {
        window.clearTimeout(seekBadgeTimerRef.current);
      }
      seekBadgeTimerRef.current = window.setTimeout(() => {
        setSeekBadge(null);
        seekBadgeTimerRef.current = null;
      }, 520);
    },
    []
  );

  // Sync volume/mute/rate to active media element or YouTube player
  useEffect(() => {
    const el = getActiveMediaEl();
    if (el) {
      el.volume = volume;
      el.muted = isMuted;
      el.playbackRate = playbackRate;
    }
    const yt = ytPlayerRef.current;
    if (yt && ytVideo) {
      try {
        yt.setPlaybackRate?.(playbackRate);
        if (isMuted) {
          yt.mute?.();
        } else {
          yt.unMute?.();
        }
      } catch {
        // ignore YT API errors before player ready
      }
    }
  }, [getActiveMediaEl, volume, isMuted, playbackRate, mediaUrl, ytVideo]);

  // Track native fullscreen changes (standard + WebKit) & keep CSS fallback body scroll clean
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const nativeActive = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      isNativeFullscreenRef.current = nativeActive;
      setIsFullscreen(nativeActive);
      onFullscreenChange?.(nativeActive);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, [onFullscreenChange]);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Sync time & active subtitle cue while playing local video/audio
  useEffect(() => {
    if (ytVideo || mediaKind === "none" || !isPlaying) return undefined;
    let rafId = 0;
    let lastShownSec = -1;
    lastMediaTickRef.current =
      (mediaKind === "video" ? videoRef.current : audioRef.current)?.currentTime || 0;

    const tick = () => {
      const el = mediaKind === "video" ? videoRef.current : audioRef.current;
      if (el) {
        const t = el.currentTime || 0;
        const prevT = lastMediaTickRef.current;
        const jumpDelta = t - prevT;
        lastMediaTickRef.current = t;
        const list = cuesRef.current;
        const offSec = offsetMsRef.current / 1000;

        if (list.length > 0) {
          const curIdx = activeCueIdxRef.current;
          // Only loop when natural playback crosses cur.end (don't snap back on manual forward seek)
          if (
            loopLine &&
            curIdx >= 0 &&
            list[curIdx] &&
            jumpDelta >= -0.25 &&
            jumpDelta < 1.5
          ) {
            const cur = list[curIdx];
            if (prevT - offSec < cur.end + 0.1 && t - offSec >= cur.end) {
              const restart = Math.max(0, cur.start + offSec);
              el.currentTime = restart;
              lastMediaTickRef.current = restart;
              currentTimeRef.current = restart;
              setCurrentTime(restart);
              rafId = window.requestAnimationFrame(tick);
              return;
            }
          }
          const found = findCueIndexForTime(list, t - offSec);
          if (found >= 0 && found !== curIdx) {
            activeCueIdxRef.current = found;
            setActiveCueIdx(found);
          }
        }

        currentTimeRef.current = t;
        // 60fps direct DOM update for slim scrubber bar (zero React re-renders)
        const dur = el.duration || 0;
        if (dur > 0) {
          const pctStr = `${Math.min(100, Math.max(0, (t / dur) * 100))}%`;
          if (scrubberFillRef.current) scrubberFillRef.current.style.width = pctStr;
          if (scrubberThumbRef.current) scrubberThumbRef.current.style.left = pctStr;
        }
        // Throttle React clock updates to 2/sec for smooth zero-lag playback
        if (Math.abs(t - lastShownSec) >= 0.5) {
          lastShownSec = t;
          setCurrentTime(t);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [ytVideo, mediaKind, isPlaying, loopLine]);

  const handleTogglePlay = useCallback(() => {
    if (ytVideo && ytPlayerRef.current) {
      try {
        const state = ytPlayerRef.current.getPlayerState?.();
        if (state === 1) {
          ytPlayerRef.current.pauseVideo?.();
        } else {
          ytPlayerRef.current.playVideo?.();
        }
      } catch {
        // ignore
      }
      return;
    }
    const el = getActiveMediaEl();
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {
        flashNotice("Press play again to start playback.", "error");
      });
    } else {
      el.pause();
    }
  }, [ytVideo, getActiveMediaEl, flashNotice]);

  const handleSeek = useCallback(
    (nextTime: number) => {
      const safeMax = duration > 0 ? duration : Math.max(0, nextTime);
      const clamped = Math.max(0, Math.min(safeMax, nextTime));
      lastMediaTickRef.current = clamped;
      currentTimeRef.current = clamped;
      if (ytVideo && ytPlayerRef.current?.seekTo) {
        try {
          ytPlayerRef.current.seekTo(clamped, true);
        } catch {
          // ignore
        }
      } else {
        const el = getActiveMediaEl();
        if (el) {
          el.currentTime = clamped;
        }
      }
      const pctStr = duration > 0 ? `${Math.min(100, Math.max(0, (clamped / duration) * 100))}%` : "0%";
      if (scrubberFillRef.current) scrubberFillRef.current.style.width = pctStr;
      if (scrubberThumbRef.current) scrubberThumbRef.current.style.left = pctStr;
      setCurrentTime(clamped);
      const list = cuesRef.current;
      if (list.length > 0) {
        const idx = findCueIndexForTime(list, clamped - offsetMsRef.current / 1000);
        if (idx >= 0) {
          activeCueIdxRef.current = idx;
          setActiveCueIdx(idx);
        }
      }
    },
    [duration, ytVideo, getActiveMediaEl]
  );

  // Release scrubber drag smoothly even if pointer leaves the bar (mouse + touch)
  useEffect(() => {
    if (!isDraggingSeek) return undefined;
    const onPointerMove = (clientX: number) => {
      const bar = scrubberRef.current;
      if (!bar || !duration) return;
      const rect = bar.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      setHoverSeek({ pct: pct * 100, time: pct * duration });
      handleSeek(pct * duration);
    };
    const onMouseMove = (e: MouseEvent) => onPointerMove(e.clientX);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        onPointerMove(e.touches[0].clientX);
      }
    };
    const onEnd = () => {
      setIsDraggingSeek(false);
      setHoverSeek(null);
      if (hydratedRef.current) {
        void saveChoukaiPlayerPrefs({
          offsetMs: offsetMsRef.current,
          playbackRate,
          showSubtitles,
          showTranslation,
          lastTime: currentTimeRef.current,
        });
      }
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onEnd);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onEnd);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [isDraggingSeek, duration, handleSeek, playbackRate, showSubtitles, showTranslation]);

  // Load official YouTube IFrame API & sync active subtitle cue while playing a YouTube URL
  useEffect(() => {
    const activeId = ytVideo?.videoId;
    if (!activeId) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy?.();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
      return undefined;
    }

    let cancelled = false;
    let pollId: number | null = null;
    const ytGlobal = window as unknown as {
      YT?: {
        Player?: new (
          el: HTMLElement | string,
          opts: Record<string, unknown>
        ) => YtPlayerLike;
      };
      onYouTubeIframeAPIReady?: () => void;
    };

    const mountPlayer = () => {
      if (cancelled || !ytContainerRef.current || !ytGlobal.YT?.Player) return;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy?.();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
      const hostEl = ytContainerRef.current;
      hostEl.innerHTML = "";
      const mountNode = document.createElement("div");
      mountNode.style.width = "100%";
      mountNode.style.height = "100%";
      hostEl.appendChild(mountNode);

      try {
        ytPlayerRef.current = new ytGlobal.YT.Player(mountNode, {
          width: "100%",
          height: "100%",
          videoId: activeId,
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              const p = ytPlayerRef.current;
              const d = p?.getDuration?.() || 0;
              if (Number.isFinite(d) && d > 0) setDuration(d);
              try {
                p?.setPlaybackRate?.(playbackRateRef.current);
                if (isMutedRef.current) p?.mute?.();
                else p?.unMute?.();
              } catch {
                // ignore
              }
            },
            onStateChange: (ev: { data?: number }) => {
              if (cancelled) return;
              const state = ev?.data;
              if (state === 1) {
                setIsPlaying(true);
                const d = ytPlayerRef.current?.getDuration?.() || 0;
                if (Number.isFinite(d) && d > 0) setDuration(d);
              } else if (state === 2 || state === 0) {
                setIsPlaying(false);
                if (state === 0 && hydratedRef.current) {
                  void saveChoukaiPlayerPrefs({
                    offsetMs: offsetMsRef.current,
                    playbackRate: playbackRateRef.current,
                    showSubtitles: showSubtitlesRef.current,
                    showTranslation: showTranslationRef.current,
                    lastTime: 0,
                  });
                }
              }
            },
            onError: (ev: { data?: number }) => {
              if (cancelled) return;
              const code = ev?.data;
              if (code === 101 || code === 150) {
                flashNotice(
                  "This YouTube video does not allow playback inside another app.",
                  "error"
                );
              } else if (code === 100) {
                flashNotice("This YouTube video was removed or is private.", "error");
              } else {
                flashNotice("Could not play this YouTube video.", "error");
              }
            },
          },
        });
      } catch {
        // Fallback if IFrame API blocked
      }

      let lastShownYtSec = -1;
      pollId = window.setInterval(() => {
        if (cancelled) return;
        const p = ytPlayerRef.current;
        if (!p?.getCurrentTime) return;
        try {
          const d = Number(p.getDuration?.() || 0);
          if (Number.isFinite(d) && d > 0) {
            setDuration((prev) => (Math.abs(prev - d) > 0.5 ? d : prev));
          }
          const t = Number(p.getCurrentTime() || 0);
          if (!Number.isFinite(t) || t < 0) return;
          const prevT = lastMediaTickRef.current;
          const jumpDelta = t - prevT;
          lastMediaTickRef.current = t;
          currentTimeRef.current = t;
          const list = cuesRef.current;
          const offSec = offsetMsRef.current / 1000;
          if (list.length > 0) {
            const curIdx = activeCueIdxRef.current;
            if (
              loopLineRef.current &&
              curIdx >= 0 &&
              list[curIdx] &&
              jumpDelta >= -0.25 &&
              jumpDelta < 2.0
            ) {
              const cur = list[curIdx];
              if (prevT - offSec < cur.end + 0.15 && t - offSec >= cur.end) {
                const restart = Math.max(0, cur.start + offSec);
                p.seekTo?.(restart, true);
                lastMediaTickRef.current = restart;
                currentTimeRef.current = restart;
                setCurrentTime(restart);
                return;
              }
            }
            const found = findCueIndexForTime(list, t - offSec);
            if (found >= 0 && found !== curIdx) {
              activeCueIdxRef.current = found;
              setActiveCueIdx(found);
            }
          }
          if (Math.abs(t - lastShownYtSec) >= 0.2) {
            lastShownYtSec = t;
            setCurrentTime(t);
          }
        } catch {
          // ignore poll errors
        }
      }, 200);
    };

    if (ytGlobal.YT?.Player) {
      mountPlayer();
    } else {
      const prevReady = ytGlobal.onYouTubeIframeAPIReady;
      ytGlobal.onYouTubeIframeAPIReady = () => {
        try {
          prevReady?.();
        } catch {
          // ignore
        }
        mountPlayer();
      };
      if (!document.getElementById("yt-iframe-api-script")) {
        const script = document.createElement("script");
        script.id = "yt-iframe-api-script";
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (pollId !== null) window.clearInterval(pollId);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy?.();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
    };
  }, [ytVideo?.videoId, flashNotice]);

  const handleLoadYouTube = useCallback(
    async (withSubtitles: boolean, forceRefresh = false) => {
      const videoId = extractYouTubeVideoId(ytInput || ytVideo?.url || "");
      if (!videoId) {
        flashNotice(
          "Please paste a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...).",
          "error"
        );
        return;
      }

      // Pause local media if playing
      const localEl = getActiveMediaEl();
      if (localEl && !localEl.paused) localEl.pause();
      setIsPlaying(false);
      stopJapaneseSpeech();

      const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const ytKey = getYouTubeCacheKey(videoId);
      const cached = await getCachedChoukaiSubtitles(ytKey);

      const initialSaved: SavedYouTubeVideo = {
        videoId,
        title: cached?.label || `YouTube (${videoId})`,
        url: watchUrl,
      };
      setYtVideo(initialSaved);
      setYtInput("");
      try {
        window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(initialSaved));
      } catch {
        // ignore storage errors
      }

      // Always auto-restore cached subtitles for this YouTube video so they don't need to be fetched again
      if (cached && cached.jpCues.length > 0 && !forceRefresh) {
        await applyCachedSubtitleRecord(cached);
        if (cached.durationSec) setDuration(cached.durationSec);
        if (withSubtitles) {
          flashNotice(
            `Saved subtitles loaded (${cached.jpCues.length} lines) — no need to fetch again.`
          );
          return;
        }
        flashNotice(
          `Playing YouTube with saved subtitles (${cached.jpCues.length} lines).`
        );
      }

      setYtLoading(true);
      try {
        if (!withSubtitles) {
          const resp = await fetch("/api/choukai/video-meta", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ urlOrId: watchUrl }),
          });
          if (resp.ok) {
            const data = (await resp.json()) as {
              video?: { title?: string };
            };
            const title = String(data?.video?.title || initialSaved.title).slice(0, 140);
            const updated: SavedYouTubeVideo = { videoId, title, url: watchUrl };
            setYtVideo(updated);
            try {
              window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(updated));
            } catch {
              // ignore
            }
            if (!cached) {
              flashNotice(`Playing YouTube: ${title}`);
            }
          } else if (!cached) {
            flashNotice("YouTube video loaded.");
          }
          return;
        }

        flashNotice("Loading YouTube video & auto-fetching subtitles...");
        const resp = await fetch("/api/choukai/load-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urlOrId: watchUrl }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          error?: string;
          video?: { title?: string; durationSec?: number };
          cues?: Array<{
            start: number;
            end: number;
            text: string;
            translation?: string;
            translationUr?: string;
            translationSd?: string;
          }>;
        };
        if (data?.video?.title) {
          const updated: SavedYouTubeVideo = {
            videoId,
            title: String(data.video.title).slice(0, 140),
            url: watchUrl,
          };
          setYtVideo(updated);
          try {
            window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
        }
        if (!resp.ok || !Array.isArray(data.cues) || !data.cues.length) {
          flashNotice(
            data.error ||
              "Video loaded, but no captions were found for this link.",
            "error"
          );
          return;
        }

        const loadedCues: ParsedSubtitleCue[] = data.cues
          .map((c, idx) => ({
            id: idx + 1,
            start: Number(c.start) || 0,
            end: Math.max((Number(c.start) || 0) + 0.5, Number(c.end) || 0),
            text: String(c.text || "").trim(),
            rawCueText: String(c.text || "").trim(),
            translation: String(c.translation || "").trim() || undefined,
            translationUr: String(c.translationUr || "").trim() || undefined,
            translationSd: String(c.translationSd || "").trim() || undefined,
          }))
          .filter((c) => c.text.length > 0);

        if (!loadedCues.length) {
          flashNotice("Video loaded, but no subtitle lines were found.", "error");
          return;
        }

        const displayTitle = String(data.video?.title || `YouTube (${videoId})`).slice(0, 140);
        const baseTitle = displayTitle
          .replace(/[\\/:*?"<>|]/g, "")
          .slice(0, 50);
        const jpName = `${baseTitle}.yt.ja.srt`;
        const trName = `${baseTitle}.yt.en-ur-sd.srt`;
        const jpOnly = stripTranslationsFromCues(loadedCues);
        const jpSrt = buildSrtFromCues(jpOnly);
        const trSrt = buildTranslationSrtFromCues(loadedCues);

        setJpSubName(jpName);
        setJpRawCues(jpOnly);
        setTrSubName(trSrt ? trName : null);
        setTrRawText(trSrt || null);
        setCues(loadedCues);
        setVisibleLimit(MAX_VISIBLE_LINES);
        setShowSubtitles(true);
        setShowTranslation(true);
        activeCueIdxRef.current = 0;
        setActiveCueIdx(0);
        if (data.video?.durationSec) setDuration(data.video.durationSec);

        try {
          await saveChoukaiJpSubsUpload({
            name: jpName,
            rawText: jpSrt,
            cues: jpOnly,
          });
          if (trSrt) {
            await saveChoukaiTrSubsUpload({ name: trName, rawText: trSrt });
          } else {
            await removeChoukaiTrSubsUpload();
          }
        } catch {
          // Non-fatal persistence failure
        }

        await persistSubtitleToCache({
          cacheKey: ytKey,
          kind: "youtube",
          label: displayTitle,
          videoId,
          jpSubName: jpName,
          jpSrt,
          jpCues: jpOnly,
          trSubName: trSrt ? trName : null,
          trSrt: trSrt || null,
          durationSec: data.video?.durationSec,
          source: "youtube",
        });

        flashNotice(
          `YouTube ready: ${loadedCues.length} subtitle lines + translations saved permanently.`
        );
      } catch (err) {
        flashNotice(
          err instanceof Error
            ? err.message
            : "Could not fetch YouTube subtitles.",
          "error"
        );
      } finally {
        setYtLoading(false);
      }
    },
    [
      ytInput,
      ytVideo?.url,
      getActiveMediaEl,
      applyCachedSubtitleRecord,
      persistSubtitleToCache,
      flashNotice,
    ]
  );

  const handleRemoveYouTube = useCallback(() => {
    setYtVideo(null);
    setIsPlaying(false);
    try {
      window.localStorage.removeItem(YT_STORAGE_KEY);
    } catch {
      // ignore
    }
    const localEl = getActiveMediaEl();
    if (localEl) {
      const t = localEl.currentTime || 0;
      const d = Number.isFinite(localEl.duration) ? localEl.duration : 0;
      currentTimeRef.current = t;
      lastMediaTickRef.current = t;
      setCurrentTime(t);
      setDuration(d > 0 ? d : cuesRef.current[cuesRef.current.length - 1]?.end || 0);
    } else {
      currentTimeRef.current = 0;
      lastMediaTickRef.current = 0;
      setCurrentTime(0);
      setDuration(cuesRef.current[cuesRef.current.length - 1]?.end || 0);
    }
    flashNotice("YouTube video removed.");
  }, [getActiveMediaEl, flashNotice]);

  const handleJumpToCue = useCallback(
    (idx: number) => {
      const cue = cuesRef.current[idx];
      if (!cue) return;
      activeCueIdxRef.current = idx;
      setActiveCueIdx(idx);
      const targetTime = Math.max(0, cue.start + offsetMsRef.current / 1000);
      lastMediaTickRef.current = targetTime;
      currentTimeRef.current = targetTime;
      if (ytVideo) {
        try {
          ytPlayerRef.current?.seekTo?.(targetTime, true);
          ytPlayerRef.current?.playVideo?.();
        } catch {
          // ignore YT errors before ready
        }
        setCurrentTime(targetTime);
        return;
      }
      const el = getActiveMediaEl();
      if (el) {
        el.currentTime = targetTime;
        setCurrentTime(targetTime);
        if (el.paused) {
          el.play().catch(() => {});
        }
      } else {
        setCurrentTime(targetTime);
        speakJapanese(cue.text, playbackRate);
      }
    },
    [ytVideo, getActiveMediaEl, playbackRate]
  );

  const handleToggleFullscreen = useCallback(async () => {
    const node = stageRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    if (!node) return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const nativeFsEl = document.fullscreenElement || doc.webkitFullscreenElement;
    if (nativeFsEl) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        isNativeFullscreenRef.current = false;
        setIsFullscreen(false);
        onFullscreenChange?.(false);
      }
      return;
    }
    if (isFullscreen && !isNativeFullscreenRef.current) {
      setIsFullscreen(false);
      onFullscreenChange?.(false);
      return;
    }
    // Always activate CSS fullscreen immediately so iframes/mobile expand right away,
    // then upgrade to native browser fullscreen when permitted.
    setIsFullscreen(true);
    onFullscreenChange?.(true);
    try {
      if (node.requestFullscreen) {
        await node.requestFullscreen();
      } else if (node.webkitRequestFullscreen) {
        await node.webkitRequestFullscreen();
      }
    } catch {
      // Keep CSS fullscreen fallback active when native fullscreen is blocked (e.g. iframe/mobile Safari)
    }
  }, [isFullscreen, onFullscreenChange]);

  // Keyboard shortcuts (YouTube-style: Space, ←/→, M, C, T, R, F)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const hasAnyMedia = Boolean(ytVideo) || mediaKind !== "none";
      const hasVideoLike = Boolean(ytVideo) || mediaKind === "video";
      if (e.code === "Space" && hasAnyMedia) {
        e.preventDefault();
        handleTogglePlay();
        pokeControls();
      } else if (e.key === "ArrowLeft" && hasAnyMedia) {
        e.preventDefault();
        handleSeek(currentTimeRef.current - 5);
        flashSeekBadge("back");
        pokeControls();
      } else if (e.key === "ArrowRight" && hasAnyMedia) {
        e.preventDefault();
        handleSeek(currentTimeRef.current + 5);
        flashSeekBadge("forward");
        pokeControls();
      } else if ((e.key === "m" || e.key === "M") && hasAnyMedia) {
        e.preventDefault();
        setIsMuted((m) => !m);
        pokeControls();
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        setShowSubtitles((v) => !v);
        pokeControls();
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        setShowTranslation((v) => !v);
        pokeControls();
      } else if ((e.key === "r" || e.key === "R") && cuesRef.current.length > 0) {
        e.preventDefault();
        handleJumpToCue(activeCueIdxRef.current);
      } else if ((e.key === "f" || e.key === "F") && hasVideoLike) {
        e.preventDefault();
        void handleToggleFullscreen();
      } else if (e.key === "Escape") {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else if (isFullscreen && !document.fullscreenElement) {
          setIsFullscreen(false);
          onFullscreenChange?.(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    ytVideo,
    mediaKind,
    settingsOpen,
    isFullscreen,
    onFullscreenChange,
    handleTogglePlay,
    handleSeek,
    handleJumpToCue,
    handleToggleFullscreen,
    pokeControls,
    flashSeekBadge,
  ]);

  // Upload handlers (all persisted to IndexedDB until explicitly removed)
  const loadVideoFile = useCallback(
    async (file: File) => {
      stopJapaneseSpeech();
      setIsPlaying(false);
      const kind: "video" | "audio" = isAudioFile(file) ? "audio" : "video";

      // Clear active YouTube player so newly uploaded local video/audio plays immediately
      if (ytVideo) {
        setYtVideo(null);
        try {
          window.localStorage.removeItem(YT_STORAGE_KEY);
        } catch {
          // ignore
        }
      }

      if (mediaUrlRef.current) {
        try {
          URL.revokeObjectURL(mediaUrlRef.current);
        } catch {
          // ignore
        }
      }
      const url = URL.createObjectURL(file);
      mediaUrlRef.current = url;
      mediaBlobRef.current = file;
      pendingResumeTimeRef.current = 0;
      currentTimeRef.current = 0;
      lastMediaTickRef.current = 0;

      setMediaUrl(url);
      setMediaKind(kind);
      setMediaName(file.name);
      setMediaSize(file.size);
      setVideoAspect(null);
      setCurrentTime(0);
      setDuration(0);

      const cacheKey = await computeChoukaiMediaCacheKey(file, file.name);
      currentMediaCacheKeyRef.current = cacheKey;
      setCurrentMediaCacheKey(cacheKey);
      const cached = await getCachedChoukaiSubtitles(cacheKey);

      let storageFailed = false;
      try {
        await saveChoukaiVideoUpload(file, {
          name: file.name,
          type: file.type,
          kind,
          aspect: null,
        });
      } catch {
        storageFailed = true;
      }

      if (cached && cached.jpCues.length > 0) {
        await applyCachedSubtitleRecord(cached);
        flashNotice(
          `${kind === "audio" ? "Audio" : "Video"} loaded with saved subtitles (${cached.jpCues.length} lines) — no need to generate again.`
        );
      } else if (cuesRef.current.length >= 3) {
        void runAutoSyncRef.current?.(cuesRef.current, { autoTriggered: true });
      } else if (storageFailed) {
        flashNotice(
          `${kind === "audio" ? "Audio" : "Video"} loaded, but browser storage is full so it may not persist after reload.`,
          "error"
        );
      } else {
        flashNotice(`${kind === "audio" ? "Audio" : "Video"} saved — stays until removed.`);
      }
    },
    [ytVideo, applyCachedSubtitleRecord, flashNotice]
  );

  const loadTranslationText = useCallback(
    async (rawText: string, fileName: string) => {
      const trCues = parseTranslationSubtitleText(rawText);
      if (!trCues.length) {
        flashNotice(`No translation lines found in ${fileName}.`, "error");
        return;
      }

      setTrSubName(fileName);
      setTrRawText(rawText);
      setShowTranslation(true);

      const base = jpRawCues.length > 0 ? stripTranslationsFromCues(jpRawCues) : [];
      if (base.length > 0) {
        const { cues: merged, matchedCount, alignOffsetMs, usedProportional } =
          computeMergedCues(base, rawText);
        setCues(merged);
        if (matchedCount === 0) {
          flashNotice(
            `Translation saved (${fileName}), but timestamps didn't match current subtitles.`,
            "error"
          );
        } else if (usedProportional) {
          flashNotice(
            `Translation auto-aligned by order (${matchedCount}/${base.length} lines matched).`
          );
        } else if (Math.abs(alignOffsetMs) >= 150) {
          const sign = alignOffsetMs > 0 ? "+" : "";
          flashNotice(
            `Translation auto-synced (${sign}${(alignOffsetMs / 1000).toFixed(2)}s) — ${matchedCount}/${base.length} lines matched.`
          );
        } else {
          flashNotice(`Translation saved (${matchedCount}/${base.length} lines matched).`);
        }
        const activeCacheKey = ytVideo
          ? getYouTubeCacheKey(ytVideo.videoId)
          : currentMediaCacheKeyRef.current;
        if (activeCacheKey) {
          await persistSubtitleToCache({
            cacheKey: activeCacheKey,
            kind: ytVideo ? "youtube" : "local",
            label: ytVideo?.title || mediaName || jpSubName || "Video",
            videoId: ytVideo?.videoId,
            fileName: !ytVideo ? mediaName || undefined : undefined,
            fileSize: !ytVideo ? mediaSize || undefined : undefined,
            jpSubName: jpSubName || "subtitles.srt",
            jpSrt: buildSrtFromCues(base),
            jpCues: base,
            trSubName: fileName,
            trSrt: rawText,
            durationSec: duration || undefined,
            source: ytVideo ? "youtube" : jpSubName?.includes(".auto.") ? "auto-ai" : "upload",
          });
        }
      } else {
        flashNotice(`Translation saved (${fileName}) — upload Japanese subtitles to pair.`);
      }

      try {
        await saveChoukaiTrSubsUpload({ name: fileName, rawText });
      } catch {
        flashNotice("Could not save translation to browser storage.", "error");
      }
    },
    [
      jpRawCues,
      jpSubName,
      ytVideo,
      mediaName,
      mediaSize,
      duration,
      computeMergedCues,
      persistSubtitleToCache,
      flashNotice,
    ]
  );

  const autoTranslateUploadedCues = useCallback(
    async (baseCues: ParsedSubtitleCue[], jpFileName: string, jpSrtText: string) => {
      if (!baseCues.length) return;
      if (autoAbortRef.current) {
        autoAbortRef.current.abort();
      }
      const controller = new AbortController();
      autoAbortRef.current = controller;
      setAutoJob({
        mode: "translate",
        progress: 35,
        message: `Auto-translating ${baseCues.length} subtitle lines (EN / UR / SD)...`,
      });

      try {
        const resp = await fetch("/api/choukai/translate-cues", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cues: baseCues.map((c) => ({
              start: c.start,
              end: c.end,
              text: c.text,
            })),
          }),
          signal: controller.signal,
        });

        const data = (await resp.json().catch(() => ({}))) as {
          error?: string;
          cues?: Array<{
            start: number;
            end: number;
            text: string;
            translation?: string;
            translationUr?: string;
            translationSd?: string;
          }>;
        };
        if (controller.signal.aborted) return;
        if (!resp.ok || !Array.isArray(data.cues) || !data.cues.length) {
          throw new Error(data.error || "Could not auto-translate subtitles.");
        }

        const merged: ParsedSubtitleCue[] = baseCues.map((cue, idx) => {
          const tr = data.cues?.[idx];
          return {
            ...cue,
            translation: String(tr?.translation || "").trim() || undefined,
            translationUr: String(tr?.translationUr || "").trim() || undefined,
            translationSd: String(tr?.translationSd || "").trim() || undefined,
          };
        });

        const translatedCount = merged.filter((c) =>
          Boolean(c.translation || c.translationUr || c.translationSd)
        ).length;
        if (translatedCount === 0) {
          throw new Error("No translations were returned for these subtitles.");
        }

        const baseLabel = jpFileName.replace(/\.[^.]+$/, "");
        const trName = `${baseLabel}.translation.srt`;
        const trSrt = buildTranslationSrtFromCues(merged);

        setCues(merged);
        setTrSubName(trName);
        setTrRawText(trSrt);
        setShowTranslation(true);

        if (trSrt) {
          await saveChoukaiTrSubsUpload({ name: trName, rawText: trSrt });
        }

        const activeCacheKey = ytVideo
          ? getYouTubeCacheKey(ytVideo.videoId)
          : currentMediaCacheKeyRef.current;
        if (activeCacheKey && trSrt) {
          await persistSubtitleToCache({
            cacheKey: activeCacheKey,
            kind: ytVideo ? "youtube" : "local",
            label: ytVideo?.title || mediaName || jpFileName,
            videoId: ytVideo?.videoId,
            fileName: !ytVideo ? mediaName || undefined : undefined,
            fileSize: !ytVideo ? mediaSize || undefined : undefined,
            jpSubName: jpFileName,
            jpSrt: jpSrtText,
            jpCues: baseCues,
            trSubName: trName,
            trSrt,
            durationSec: duration || merged[merged.length - 1]?.end || undefined,
            source: "upload",
          });
        }

        flashNotice(
          `Subtitles saved + auto-translated (${translatedCount}/${merged.length} lines).`
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        flashNotice(
          err instanceof Error
            ? `Subtitles saved, but auto-translation failed: ${err.message}`
            : "Subtitles saved, but auto-translation failed.",
          "error"
        );
      } finally {
        if (autoAbortRef.current === controller) {
          autoAbortRef.current = null;
          setAutoJob(null);
        }
      }
    },
    [ytVideo, mediaName, mediaSize, duration, persistSubtitleToCache, flashNotice]
  );

  const runAutoSyncSubtitles = useCallback(
    async (
      targetCues?: ParsedSubtitleCue[],
      opts?: { autoTriggered?: boolean }
    ) => {
      const list = targetCues ?? cuesRef.current;
      if (ytVideo) {
        if (!opts?.autoTriggered) {
          flashNotice(
            "YouTube blocks browser audio reading — use −0.25s / +0.25s to adjust sync.",
            "info"
          );
        }
        return;
      }
      const blob = mediaBlobRef.current;
      if (!blob) {
        if (!opts?.autoTriggered) {
          flashNotice(
            "Upload a local video or audio file first to auto-sync.",
            "info"
          );
        }
        return;
      }
      if (list.length < 3) {
        if (!opts?.autoTriggered) {
          flashNotice("Upload at least 3 subtitle lines to auto-sync.", "info");
        }
        return;
      }

      const runId = ++autoSyncRunIdRef.current;
      setIsAutoSyncing(true);
      flashNotice("Auto-syncing subtitles with video audio...");

      try {
        const res = await autoSyncSubtitlesWithMedia(blob, list);
        if (autoSyncRunIdRef.current !== runId) return;

        if (!res.ok) {
          if (res.reason) {
            flashNotice(res.reason, opts?.autoTriggered ? "info" : "error");
          }
          return;
        }

        if (res.scaleFactor !== 1) {
          const scaledList = list.map((c) => ({
            ...c,
            start: Math.max(0, Number((c.start * res.scaleFactor).toFixed(3))),
            end: Math.max(
              0.1,
              Number((c.end * res.scaleFactor).toFixed(3))
            ),
          }));
          const scaledJp = stripTranslationsFromCues(scaledList);
          setJpRawCues(scaledJp);
          setCues(scaledList);
          cuesRef.current = scaledList;
          const scaledJpSrt = buildSrtFromCues(scaledJp);
          const hasScaledTr = scaledList.some((c) =>
            Boolean(c.translation || c.translationUr || c.translationSd)
          );
          const scaledTrSrt = hasScaledTr
            ? buildTranslationSrtFromCues(scaledList)
            : null;
          if (scaledTrSrt) {
            setTrRawText(scaledTrSrt);
          }
          if (scaledJpSrt && jpSubName) {
            await saveChoukaiJpSubsUpload({
              name: jpSubName,
              rawText: scaledJpSrt,
              cues: scaledJp,
            }).catch(() => {});
          }
          if (scaledTrSrt && trSubName) {
            await saveChoukaiTrSubsUpload({
              name: trSubName,
              rawText: scaledTrSrt,
            }).catch(() => {});
          }
        }

        setOffsetMs(res.offsetMs);
        offsetMsRef.current = res.offsetMs;
        const activeList = cuesRef.current;
        if (activeList.length > 0) {
          const syncedIdx = findCueIndexForTime(
            activeList,
            currentTimeRef.current - res.offsetMs / 1000
          );
          if (syncedIdx >= 0) {
            activeCueIdxRef.current = syncedIdx;
            setActiveCueIdx(syncedIdx);
          }
        }

        if (res.alreadySynced) {
          flashNotice("Subtitles are already in sync with the video.");
        } else {
          const sign = res.offsetMs > 0 ? "+" : "";
          const secStr = (res.offsetMs / 1000).toFixed(2);
          flashNotice(
            `Auto-synced subtitles (${sign}${secStr}s${
              res.scaleFactor !== 1 ? ", FPS drift fixed" : ""
            }).`
          );
        }
      } finally {
        if (autoSyncRunIdRef.current === runId) {
          setIsAutoSyncing(false);
        }
      }
    },
    [ytVideo, jpSubName, trSubName, flashNotice]
  );

  runAutoSyncRef.current = runAutoSyncSubtitles;

  const loadJapaneseSubFile = useCallback(
    async (file: File) => {
      const rawText = await file.text();
      const parsed = parseSubtitleText(rawText);
      if (!parsed.length) {
        flashNotice(`No valid subtitle lines found in ${file.name}.`, "error");
        return;
      }

      const fileHasJp = parsed.some((c) => JP_CHAR_RE.test(c.text));
      const baseHasJp = jpRawCues.some((c) => JP_CHAR_RE.test(c.text));
      if (!fileHasJp && baseHasJp) {
        await loadTranslationText(rawText, file.name);
        return;
      }

      const cleanBase = stripTranslationsFromCues(parsed);
      const savedJpSrt = buildSrtFromCues(cleanBase) || rawText;
      setJpSubName(file.name);
      setJpRawCues(cleanBase);
      setVisibleLimit(MAX_VISIBLE_LINES);

      const embeddedMeaningsCount = parsed.filter((c) =>
        Boolean(c.translation || c.translationUr || c.translationSd)
      ).length;

      let finalCues = parsed;
      let trMatched = 0;
      let extractedTrName: string | null = null;
      let extractedTrSrt: string | null = null;

      if (embeddedMeaningsCount > 0) {
        const baseLabel = file.name.replace(/\.[^.]+$/, "");
        extractedTrName = `${baseLabel}.translation.srt`;
        extractedTrSrt = buildTranslationSrtFromCues(parsed);
        setTrSubName(extractedTrName);
        setTrRawText(extractedTrSrt);
        finalCues = parsed;
      } else if (trRawText) {
        const res = computeMergedCues(cleanBase, trRawText);
        if (res.matchedCount > 0) {
          finalCues = res.cues;
          trMatched = res.matchedCount;
        }
      }

      setCues(finalCues);
      cuesRef.current = finalCues;
      setOffsetMs(0);
      offsetMsRef.current = 0;
      activeCueIdxRef.current = 0;
      setActiveCueIdx(0);
      setShowSubtitles(true);
      if (embeddedMeaningsCount > 0 || trMatched > 0) {
        setShowTranslation(true);
      }
      if (mediaKind === "none" && finalCues.length > 0) {
        setDuration(finalCues[finalCues.length - 1].end || 0);
      }

      try {
        await saveChoukaiJpSubsUpload({
          name: file.name,
          rawText: savedJpSrt,
          cues: cleanBase,
        });
        if (extractedTrSrt && extractedTrName) {
          await saveChoukaiTrSubsUpload({
            name: extractedTrName,
            rawText: extractedTrSrt,
          });
        }
        const activeCacheKey = ytVideo
          ? getYouTubeCacheKey(ytVideo.videoId)
          : currentMediaCacheKeyRef.current;
        if (activeCacheKey) {
          const savedTrSrt = extractedTrSrt || (trMatched > 0 ? trRawText : null);
          const savedTrName = extractedTrName || (trMatched > 0 ? trSubName : null);
          await persistSubtitleToCache({
            cacheKey: activeCacheKey,
            kind: ytVideo ? "youtube" : "local",
            label: ytVideo?.title || mediaName || file.name,
            videoId: ytVideo?.videoId,
            fileName: !ytVideo ? mediaName || undefined : undefined,
            fileSize: !ytVideo ? mediaSize || undefined : undefined,
            jpSubName: file.name,
            jpSrt: savedJpSrt,
            jpCues: cleanBase,
            trSubName: savedTrSrt ? savedTrName || `${file.name}.tr.srt` : null,
            trSrt: savedTrSrt,
            durationSec: duration || finalCues[finalCues.length - 1]?.end || undefined,
            source: "upload",
          });
        }

        if (!ytVideo && mediaBlobRef.current && finalCues.length >= 3) {
          window.setTimeout(() => {
            void runAutoSyncSubtitles(finalCues, { autoTriggered: true });
          }, 40);
        } else if (embeddedMeaningsCount > 0) {
          flashNotice(
            `Detected ${parsed.length} subtitles + ${embeddedMeaningsCount} translations (separated & saved).`
          );
        } else if (trMatched > 0) {
          flashNotice(`Subtitles saved (${parsed.length} lines + ${trMatched} translations).`);
        } else {
          flashNotice(
            `Subtitles saved (${parsed.length} lines) — tap Show Translation to translate into EN / UR / SD.`
          );
        }
      } catch {
        flashNotice(
          "Subtitles loaded, but could not persist to browser storage.",
          "error"
        );
      }
    },
    [
      jpRawCues,
      trRawText,
      trSubName,
      mediaKind,
      mediaName,
      mediaSize,
      ytVideo,
      duration,
      computeMergedCues,
      loadTranslationText,
      persistSubtitleToCache,
      runAutoSyncSubtitles,
      flashNotice,
    ]
  );

  const handleTranslationToggleClick = useCallback(() => {
    const currentlyHasTr = cues.some((c) =>
      Boolean(c.translation || c.translationUr || c.translationSd)
    );
    if (currentlyHasTr) {
      setShowTranslation((v) => !v);
      return;
    }
    if (autoJob?.mode === "translate") return;
    const baseCues =
      jpRawCues.length > 0
        ? stripTranslationsFromCues(jpRawCues)
        : stripTranslationsFromCues(cues);
    if (!baseCues.length) {
      flashNotice("Upload Japanese subtitles first.", "error");
      return;
    }
    const baseName = jpSubName || mediaName || "subtitles.srt";
    void autoTranslateUploadedCues(baseCues, baseName, buildSrtFromCues(baseCues));
  }, [
    cues,
    jpRawCues,
    jpSubName,
    mediaName,
    autoJob,
    autoTranslateUploadedCues,
    flashNotice,
  ]);

  const handleRemoveVideo = useCallback(async () => {
    stopJapaneseSpeech();
    const el = getActiveMediaEl();
    if (el) el.pause();
    setIsPlaying(false);
    if (mediaUrlRef.current) {
      try {
        URL.revokeObjectURL(mediaUrlRef.current);
      } catch {
        // ignore
      }
      mediaUrlRef.current = null;
    }
    mediaBlobRef.current = null;
    currentMediaCacheKeyRef.current = null;
    setCurrentMediaCacheKey(null);
    if (autoAbortRef.current) {
      autoAbortRef.current.abort();
      autoAbortRef.current = null;
      setAutoJob(null);
    }
    setMediaUrl(null);
    setMediaKind("none");
    setMediaName(null);
    setMediaSize(0);
    setVideoAspect(null);
    setCurrentTime(0);
    setDuration(cuesRef.current[cuesRef.current.length - 1]?.end || 0);
    pendingResumeTimeRef.current = null;
    try {
      await removeChoukaiVideoUpload();
      await saveChoukaiPlayerPrefs({
        offsetMs,
        playbackRate,
        showSubtitles,
        showTranslation,
        lastTime: 0,
      });
    } catch {
      // ignore
    }
    flashNotice("Video removed (saved subtitles remain available).");
  }, [getActiveMediaEl, offsetMs, playbackRate, showSubtitles, showTranslation, flashNotice]);

  const handleRemoveJpSubs = useCallback(async () => {
    setJpSubName(null);
    setJpRawCues([]);
    setCues([]);
    setActiveCueIdx(0);
    activeCueIdxRef.current = 0;
    setTappedWord(null);
    if (mediaKind === "none") setDuration(0);
    try {
      await removeChoukaiJpSubsUpload();
    } catch {
      // ignore
    }
    flashNotice("Subtitles removed.");
  }, [mediaKind, flashNotice]);

  const handleRemoveTranslation = useCallback(async () => {
    setTrSubName(null);
    setTrRawText(null);
    if (jpRawCues.length > 0) {
      setCues(jpRawCues);
    }
    try {
      await removeChoukaiTrSubsUpload();
    } catch {
      // ignore
    }
    flashNotice("Translation removed.");
  }, [jpRawCues, flashNotice]);

  const handleCancelAutoJob = useCallback(() => {
    if (autoAbortRef.current) {
      autoAbortRef.current.abort();
      autoAbortRef.current = null;
    }
    setAutoJob(null);
    flashNotice("Auto-subtitle generation cancelled.");
  }, [flashNotice]);

  const handleAutoGenerateSubtitles = useCallback(
    async (forceRegenerate = false) => {
      if (autoJob) return;
      let blob: Blob | null = mediaBlobRef.current;
      let blobName = mediaName;
      if (!blob) {
        const saved = await loadAllChoukaiUploads();
        blob = saved.video?.blob || null;
        if (!blobName) blobName = saved.video?.name || null;
        if (blob) mediaBlobRef.current = blob;
      }
      if (!blob) {
        flashNotice("Upload a video or audio file first.", "error");
        return;
      }
      if (blob.size > 150 * 1024 * 1024) {
        flashNotice(
          "File is larger than 150 MB. Please trim or compress it first for auto-subtitles.",
          "error"
        );
        return;
      }

      const cacheKey =
        currentMediaCacheKeyRef.current ||
        (await computeChoukaiMediaCacheKey(blob, blobName));
      currentMediaCacheKeyRef.current = cacheKey;
      setCurrentMediaCacheKey(cacheKey);

      if (!forceRegenerate) {
        const cached = await getCachedChoukaiSubtitles(cacheKey);
        if (cached && cached.jpCues.length > 0) {
          await applyCachedSubtitleRecord(cached);
          flashNotice(
            `Saved subtitles loaded (${cached.jpCues.length} lines) — no need to generate again.`
          );
          return;
        }
      }

    const controller = new AbortController();
    autoAbortRef.current = controller;
    let activeJobId: string | null = null;
    setAutoJob({
      mode: "subtitles",
      progress: 3,
      message: "Starting upload for accurate AI transcription...",
    });

    const readErrMessage = async (res: Response, fallback: string): Promise<string> => {
      try {
        const text = await res.text();
        if (text) {
          try {
            const parsed = JSON.parse(text) as { error?: string; message?: string };
            if (parsed?.error) return parsed.error;
            if (parsed?.message) return parsed.message;
          } catch {
            // Non-JSON proxy response (e.g., 413/502 HTML page)
            if (res.status === 413) {
              return "Upload size exceeded server limit. Please use a smaller clip.";
            }
          }
        }
      } catch {
        // ignore read error
      }
      return fallback;
    };

    try {
      const initResp = await fetch("/api/choukai/auto-subtitles/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalBytes: blob.size }),
        signal: controller.signal,
      });

      if (!initResp.ok) {
        throw new Error(
          await readErrMessage(
            initResp,
            `Auto-subtitles unavailable (HTTP ${initResp.status}).`
          )
        );
      }

      const initData = (await initResp.json()) as { jobId?: string };
      if (!initData?.jobId) {
        throw new Error("Could not initialize subtitle upload session.");
      }
      activeJobId = initData.jobId;

      const CHUNK_BYTES = 4 * 1024 * 1024;
      const totalParts = Math.max(1, Math.ceil(blob.size / CHUNK_BYTES));
      for (let part = 0; part < totalParts; part += 1) {
        const start = part * CHUNK_BYTES;
        const end = Math.min(blob.size, start + CHUNK_BYTES);
        const slice = blob.slice(start, end);
        const uploadPct = Math.round(4 + ((part + 0.5) / totalParts) * 14);
        setAutoJob({
          mode: "subtitles",
          progress: uploadPct,
          message:
            totalParts > 1
              ? `Uploading media (${part + 1}/${totalParts})...`
              : "Uploading media...",
        });
        const chunkResp = await fetch(
          `/api/choukai/auto-subtitles/chunk/${encodeURIComponent(activeJobId)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/octet-stream" },
            body: slice,
            signal: controller.signal,
          }
        );
        if (!chunkResp.ok) {
          throw new Error(
            await readErrMessage(
              chunkResp,
              `Upload chunk failed (HTTP ${chunkResp.status}).`
            )
          );
        }
      }

      setAutoJob({
        mode: "subtitles",
        progress: 18,
        message: "Starting speech transcription & translation...",
      });

      const resp = await fetch(
        `/api/choukai/auto-subtitles/run/${encodeURIComponent(activeJobId)}`,
        {
          method: "POST",
          signal: controller.signal,
        }
      );
      activeJobId = null;

      if (!resp.ok) {
        throw new Error(
          await readErrMessage(
            resp,
            `Auto-subtitles failed (HTTP ${resp.status}).`
          )
        );
      }

      if (!resp.body) {
        throw new Error("Server did not return a progress stream.");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      type AutoSubDonePayload = {
        cues: Array<{
          id?: number;
          start: number;
          end: number;
          text: string;
          translation?: string;
          translationUr?: string;
          translationSd?: string;
        }>;
        trimmed?: boolean;
        processedSec?: number;
      };
      let donePayload: AutoSubDonePayload | null = null;

      const processNdjsonLine = (rawLine: string): AutoSubDonePayload | null => {
        const line = rawLine.trim();
        if (!line) return null;
        let ev: {
          type?: string;
          progress?: number;
          message?: string;
          trimmed?: boolean;
          processedSec?: number;
          cues?: AutoSubDonePayload["cues"];
        };
        try {
          ev = JSON.parse(line) as typeof ev;
        } catch {
          return null;
        }
        if (ev.type === "status") {
          setAutoJob({
            mode: "subtitles",
            progress:
              typeof ev.progress === "number"
                ? Math.max(5, Math.min(99, ev.progress))
                : 50,
            message: ev.message || "Generating subtitles & translations...",
          });
        } else if (ev.type === "error") {
          throw new Error(
            ev.message || "Could not generate subtitles for this file."
          );
        } else if (ev.type === "done" && Array.isArray(ev.cues)) {
          return {
            cues: ev.cues,
            trimmed: ev.trimmed,
            processedSec: ev.processedSec,
          };
        }
        return null;
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const rawLine of lines) {
          const parsedDone = processNdjsonLine(rawLine);
          if (parsedDone) donePayload = parsedDone;
        }
      }
      if (buffer.trim()) {
        const parsedDone = processNdjsonLine(buffer);
        if (parsedDone) donePayload = parsedDone;
      }

      if (!donePayload || !donePayload.cues.length) {
        throw new Error("No subtitle lines were returned by the server.");
      }

      const generatedCues: ParsedSubtitleCue[] = donePayload.cues
        .map((c, idx) => ({
          id: idx + 1,
          start: Number(c.start) || 0,
          end: Math.max((Number(c.start) || 0) + 0.5, Number(c.end) || 0),
          text: String(c.text || "").trim(),
          rawCueText: String(c.text || "").trim(),
          translation: String(c.translation || "").trim() || undefined,
          translationUr: String(c.translationUr || "").trim() || undefined,
          translationSd: String(c.translationSd || "").trim() || undefined,
        }))
        .filter((c) => c.text.length > 0);

      if (!generatedCues.length) {
        throw new Error("No valid spoken Japanese lines were detected.");
      }

      const baseLabel = (mediaName || "video").replace(/\.[^.]+$/, "");
      const jpName = `${baseLabel}.auto.ja.srt`;
      const trName = `${baseLabel}.auto.en-ur-sd.srt`;
      const jpSrt = buildSrtFromCues(stripTranslationsFromCues(generatedCues));
      const trSrt = buildTranslationSrtFromCues(generatedCues);

      setJpSubName(jpName);
      setJpRawCues(stripTranslationsFromCues(generatedCues));
      setTrSubName(trSrt ? trName : null);
      setTrRawText(trSrt || null);
      setCues(generatedCues);
      setVisibleLimit(MAX_VISIBLE_LINES);
      setShowSubtitles(true);
      setShowTranslation(true);

      const syncIdx = findCueIndexForTime(
        generatedCues,
        currentTimeRef.current - offsetMsRef.current / 1000
      );
      activeCueIdxRef.current = Math.max(0, syncIdx);
      setActiveCueIdx(Math.max(0, syncIdx));

      const jpOnly = stripTranslationsFromCues(generatedCues);
      try {
        await saveChoukaiJpSubsUpload({
          name: jpName,
          rawText: jpSrt,
          cues: jpOnly,
        });
        if (trSrt) {
          await saveChoukaiTrSubsUpload({
            name: trName,
            rawText: trSrt,
          });
        } else {
          await removeChoukaiTrSubsUpload();
        }
      } catch {
        // Non-fatal persistence failure
      }

      await persistSubtitleToCache({
        cacheKey,
        kind: "local",
        label: blobName || mediaName || baseLabel,
        fileName: blobName || mediaName || undefined,
        fileSize: blob.size,
        jpSubName: jpName,
        jpSrt,
        jpCues: jpOnly,
        trSubName: trSrt ? trName : null,
        trSrt: trSrt || null,
        durationSec: donePayload.processedSec || duration || undefined,
        trimmed: donePayload.trimmed,
        source: "auto-ai",
      });

      const translatedCount = generatedCues.filter((c) =>
        Boolean(c.translation || c.translationUr || c.translationSd)
      ).length;
      const processedMins = Math.max(
        1,
        Math.round((donePayload.processedSec || 1800) / 60)
      );
      const trimNote = donePayload.trimmed
        ? ` (first ${processedMins} min processed)`
        : "";
      if (translatedCount === 0) {
        flashNotice(
          `Subtitles generated (${generatedCues.length} lines). Upload a translation/bilingual file if needed.`,
          "error"
        );
      } else {
        flashNotice(
          `Auto subtitles ready: ${generatedCues.length} lines + ${translatedCount} translations saved permanently${trimNote}.`
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      flashNotice(
        err instanceof Error ? err.message : "Auto-subtitles failed.",
        "error"
      );
    } finally {
      if (activeJobId) {
        const idToCancel = activeJobId;
        activeJobId = null;
        void fetch(
          `/api/choukai/auto-subtitles/cancel/${encodeURIComponent(idToCancel)}`,
          { method: "POST" }
        ).catch(() => {});
      }
      if (autoAbortRef.current === controller) {
        autoAbortRef.current = null;
      }
      setAutoJob(null);
    }
  }, [
    autoJob,
    mediaName,
    duration,
    applyCachedSubtitleRecord,
    persistSubtitleToCache,
    flashNotice,
  ]);

  const handleVideoInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void loadVideoFile(file);
  };

  const handleSubInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void loadJapaneseSubFile(file);
  };

  const handleTrInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    void file.text().then((txt) => {
      // Auto-detect combined bilingual files (both Japanese subtitles + translations in one file)
      const parsed = parseSubtitleText(txt);
      const hasJp = parsed.some((c) => JP_CHAR_RE.test(c.text));
      const hasEmbeddedTr = parsed.some((c) =>
        Boolean(c.translation || c.translationUr || c.translationSd)
      );
      if (hasJp && hasEmbeddedTr) {
        void loadJapaneseSubFile(file);
        return;
      }
      void loadTranslationText(txt, file.name);
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer?.files;
    if (!files?.length) return;
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      if (/\.(srt|vtt)$/i.test(f.name)) {
        void loadJapaneseSubFile(f);
      } else if (
        f.type.startsWith("video/") ||
        f.type.startsWith("audio/") ||
        /\.(mp4|webm|mov|mkv|mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name)
      ) {
        void loadVideoFile(f);
      }
    }
  };

  const handleLoadedMetadata = useCallback(() => {
    const el = getActiveMediaEl();
    if (!el) return;
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setDuration(el.duration);
    }
    if (el instanceof HTMLVideoElement && el.videoWidth > 0 && el.videoHeight > 0) {
      const ratio = el.videoWidth / el.videoHeight;
      setVideoAspect(ratio);
      void updateChoukaiVideoAspect(ratio);
    }
    el.volume = volume;
    el.muted = isMuted;
    el.playbackRate = playbackRate;
    if (
      pendingResumeTimeRef.current &&
      pendingResumeTimeRef.current > 0 &&
      el.duration > 0 &&
      pendingResumeTimeRef.current < el.duration - 0.5
    ) {
      const resumeAt = pendingResumeTimeRef.current;
      el.currentTime = resumeAt;
      currentTimeRef.current = resumeAt;
      lastMediaTickRef.current = resumeAt;
      setCurrentTime(resumeAt);
      const list = cuesRef.current;
      if (list.length > 0) {
        const idx = findCueIndexForTime(list, resumeAt - offsetMsRef.current / 1000);
        if (idx >= 0) {
          activeCueIdxRef.current = idx;
          setActiveCueIdx(idx);
        }
      }
    }
    pendingResumeTimeRef.current = null;
  }, [getActiveMediaEl, volume, isMuted, playbackRate]);

  const savedDictWordSet = useMemo(() => {
    const s = new Set<string>();
    for (const w of choukaiDict) s.add(w.word);
    for (const w of dokkaiDict) s.add(w.word);
    return s;
  }, [choukaiDict, dokkaiDict]);

  const handleToggleSaveWord = useCallback(
    (entry: PassageDictEntry) => {
      const cleanWord = entry.word.trim();
      if (!cleanWord) return;

      const inChoukai = choukaiDict.some((w) => w.word === cleanWord);
      if (inChoukai) {
        const next = choukaiDict.filter((w) => w.word !== cleanWord);
        setChoukaiDict(next);
        savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
        flashNotice(`Removed「${cleanWord}」from Dictionary.`);
        return;
      }

      const inDokkai = dokkaiDict.some((w) => w.word === cleanWord);
      if (inDokkai) {
        const next = dokkaiDict.filter((w) => w.word !== cleanWord);
        setDokkaiDict(next);
        savePersonalDict(next, DOKKAI_PERSONAL_DICT_KEY);
        flashNotice(`Removed「${cleanWord}」from Dictionary.`);
        return;
      }

      const sentInfo = tappedWord?.sentence;
      const wordId = `${cleanWord}-${Date.now()}`;
      const newWord: PersonalDictWord = {
        id: wordId,
        word: cleanWord,
        reading: entry.reading || cleanWord,
        romaji: entry.romaji || "",
        meaning: entry.meaning || "",
        meaningUrRo: entry.meaningUrRo,
        urduMeaning: entry.urduMeaning,
        sindhiMeaning: entry.sindhiMeaning,
        exampleJp: sentInfo?.jp,
        exampleEn: sentInfo?.en,
        sourceStoryId: "choukai",
        sourceStoryTitle: jpSubName || "Choukai Subtitles",
        remembered: false,
        addedAt: Date.now(),
      };
      const next = [newWord, ...choukaiDict];
      setChoukaiDict(next);
      savePersonalDict(next, CHOUKAI_PERSONAL_DICT_KEY);
      flashNotice(`Added「${cleanWord}」to Anki Dictionary deck.`);

      // Extract native audio clip for the complete sentence from the local video/audio
      if (
        !ytVideo &&
        mediaBlobRef.current &&
        sentInfo &&
        typeof sentInfo.start === "number" &&
        typeof sentInfo.end === "number" &&
        sentInfo.end > sentInfo.start
      ) {
        const mediaBlob = mediaBlobRef.current;
        const offSec = offsetMsRef.current / 1000;
        const clipStart = Math.max(0, sentInfo.start + offSec);
        const clipEnd = Math.max(clipStart + 0.3, sentInfo.end + offSec);
        const hash = Math.abs(
          Array.from(`${cleanWord}|${sentInfo.jp}|${Math.round(clipStart * 10)}`).reduce(
            (acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) | 0,
            0
          )
        ).toString(36);
        const clipName = `choukai_sent_${hash}.wav`;

        void (async () => {
          const wav = await extractAudioClipWav(mediaBlob, clipStart, clipEnd);
          if (!wav) return;
          await saveMediaBlobsToIdb([{ name: clipName, blob: wav }]);
          const latest = loadPersonalDict(CHOUKAI_PERSONAL_DICT_KEY);
          const updated = latest.map((item) =>
            item.id === wordId ? { ...item, sentenceAudioName: clipName } : item
          );
          setChoukaiDict(updated);
          savePersonalDict(updated, CHOUKAI_PERSONAL_DICT_KEY);
          flashNotice(`Native audio clip attached for「${cleanWord}」in Anki Dictionary.`);
        })();
      }
    },
    [choukaiDict, dokkaiDict, tappedWord, jpSubName, ytVideo, flashNotice]
  );

  const handleWordTap = useCallback(
    (token: SentenceWordToken, anchorEl: HTMLElement, cueIdx: number) => {
      const rect = anchorEl.getBoundingClientRect();
      const list = cuesRef.current;
      const cue = list[cueIdx];
      const sentence = cue ? buildCompleteSentenceForCue(list, cueIdx) : undefined;
      setTappedWord({
        token,
        anchorRect: {
          top: rect.top,
          left: rect.left,
          bottom: rect.bottom,
          width: rect.width,
        },
        sentence,
      });
      if (cue && cueIdx !== activeCueIdxRef.current) {
        activeCueIdxRef.current = cueIdx;
        setActiveCueIdx(cueIdx);
      }
    },
    []
  );

  const safeActiveCueIdx =
    cues.length > 0 ? Math.max(0, Math.min(cues.length - 1, activeCueIdx)) : -1;
  const activeCue = safeActiveCueIdx >= 0 ? cues[safeActiveCueIdx] : null;
  const subClockSec = currentTime - offsetMs / 1000;
  // Keep the last spoken subtitle visible until the next line begins.
  const isActiveCueVisibleOnScreen = Boolean(
    activeCue && subClockSec >= activeCue.start - 0.3
  );
  const activeTokens = useMemo(
    () => (activeCue ? cachedTokenizeSentence(activeCue.text) : []),
    [activeCue]
  );
  const activeGrammar = useMemo(
    () => (showGrammar && activeCue ? explainJapaneseLineOffline(activeCue.text) : null),
    [showGrammar, activeCue]
  );

  const activeTr = activeCue ? getCueTranslations(activeCue) : null;
  const hasAnyTranslation = useMemo(
    () =>
      cues.some((c) => Boolean(c.translation || c.translationUr || c.translationSd)),
    [cues]
  );

  const visibleCues = useMemo(
    () => cues.slice(0, visibleLimit),
    [cues, visibleLimit]
  );

  const currentMediaCachedRecord = useMemo(() => {
    if (!currentMediaCacheKey) return null;
    return (
      savedSubLibrary.find((r) => r.cacheKey === currentMediaCacheKey) || null
    );
  }, [currentMediaCacheKey, savedSubLibrary]);

  const handleLoadSavedSubRecord = useCallback(
    async (record: CachedChoukaiSubtitleRecord) => {
      await applyCachedSubtitleRecord(record);
      if (record.kind === "youtube" && record.videoId) {
        const localEl = getActiveMediaEl();
        if (localEl && !localEl.paused) localEl.pause();
        setIsPlaying(false);
        const saved: SavedYouTubeVideo = {
          videoId: record.videoId,
          title: record.label,
          url: `https://www.youtube.com/watch?v=${record.videoId}`,
        };
        setYtVideo(saved);
        try {
          window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(saved));
        } catch {
          // ignore
        }
      } else if (
        record.kind === "local" &&
        currentMediaCacheKeyRef.current === record.cacheKey &&
        ytVideo
      ) {
        setYtVideo(null);
        try {
          window.localStorage.removeItem(YT_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
      flashNotice(
        `Loaded saved subtitles: ${record.label} (${record.jpCues.length} lines).`
      );
    },
    [ytVideo, getActiveMediaEl, applyCachedSubtitleRecord, flashNotice]
  );

  const handleDeleteSavedSubRecord = useCallback(
    async (record: CachedChoukaiSubtitleRecord) => {
      try {
        await deleteCachedChoukaiSubtitles(record.cacheKey);
        if (renamingCacheKey === record.cacheKey) {
          setRenamingCacheKey(null);
          setRenameDraft("");
        }
        await refreshSavedSubLibrary();
        flashNotice(`Deleted saved subtitles for ${record.label}.`);
      } catch {
        flashNotice("Could not delete saved subtitles.", "error");
      }
    },
    [renamingCacheKey, refreshSavedSubLibrary, flashNotice]
  );

  const handleStartRenameSavedSub = useCallback(
    (record: CachedChoukaiSubtitleRecord) => {
      setRenamingCacheKey(record.cacheKey);
      setRenameDraft(record.label);
    },
    []
  );

  const handleCancelRenameSavedSub = useCallback(() => {
    setRenamingCacheKey(null);
    setRenameDraft("");
  }, []);

  const handleConfirmRenameSavedSub = useCallback(
    async (record: CachedChoukaiSubtitleRecord) => {
      const cleaned = renameDraft.trim().slice(0, 140);
      if (!cleaned) {
        flashNotice("Please enter a name for the saved subtitles.", "error");
        return;
      }
      try {
        const updated = await renameCachedChoukaiSubtitles(record.cacheKey, cleaned);
        if (!updated) {
          flashNotice("Could not rename saved subtitles.", "error");
          return;
        }
        await refreshSavedSubLibrary();
        if (record.kind === "youtube" && record.videoId && ytVideo?.videoId === record.videoId) {
          const nextYt: SavedYouTubeVideo = {
            ...ytVideo,
            title: cleaned,
          };
          setYtVideo(nextYt);
          try {
            window.localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(nextYt));
          } catch {
            // ignore
          }
        }
        setRenamingCacheKey(null);
        setRenameDraft("");
        flashNotice(`Renamed to "${cleaned}".`);
      } catch {
        flashNotice("Could not rename saved subtitles.", "error");
      }
    },
    [renameDraft, refreshSavedSubLibrary, ytVideo, flashNotice]
  );

  const handleDownloadSavedSubRecord = useCallback(
    (record: CachedChoukaiSubtitleRecord) => {
      try {
        const { cues: merged } = computeMergedCues(record.jpCues, record.trSrt || null);
        const hasTranslations = merged.some((c) =>
          Boolean(c.translation || c.translationUr || c.translationSd)
        );
        const srtContent = hasTranslations
          ? merged
              .map((cue, idx) => {
                const start = formatSrtTimestamp(cue.start);
                const end = formatSrtTimestamp(Math.max(cue.start + 0.4, cue.end));
                const lines = [cue.text];
                if (cue.translation?.trim()) lines.push(cue.translation.trim());
                if (cue.translationUr?.trim()) lines.push(cue.translationUr.trim());
                if (cue.translationSd?.trim()) lines.push(cue.translationSd.trim());
                return `${idx + 1}\n${start} --> ${end}\n${lines.join("\n")}`;
              })
              .join("\n\n")
          : record.jpSrt || buildSrtFromCues(record.jpCues);

        const safeBase =
          record.label
            .replace(/[\\/:*?"<>|]+/g, "_")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 80) || "subtitles";
        const fileName = safeBase.toLowerCase().endsWith(".srt")
          ? safeBase
          : `${safeBase}.srt`;

        const blob = new Blob(["\uFEFF", srtContent], {
          type: "application/x-subrip;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        flashNotice(`Downloaded ${fileName}`);
      } catch {
        flashNotice("Could not download subtitle file.", "error");
      }
    },
    [computeMergedCues, flashNotice]
  );

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const hasFsSubPanel =
    isFullscreen &&
    cues.length > 0 &&
    (showSubtitles ||
      (showTranslation &&
        Boolean(activeTr?.en || activeTr?.ur || activeTr?.sd)));

  return (
    <div className="lj-container space-y-3 sm:pt-3">
      {/* Hidden File Inputs */}
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*,audio/*,.mp4,.webm,.mov,.mkv,.mp3,.wav,.m4a,.ogg,.aac,.flac"
        onChange={handleVideoInputChange}
        className="hidden"
      />
      <input
        ref={subInputRef}
        type="file"
        accept=".srt,.vtt"
        onChange={handleSubInputChange}
        className="hidden"
      />
      <input
        ref={trInputRef}
        type="file"
        accept=".srt,.vtt,.txt"
        onChange={handleTrInputChange}
        className="hidden"
      />

      {/* YouTube-Style Cinema Video Player Stage (pinned at top) */}
      <div
        ref={stageRef}
        onMouseMove={pokeControls}
        onMouseLeave={() => {
          setHoverSeek(null);
          if (isPlaying && !settingsOpen && !tappedWord && !isDraggingSeek) {
            setControlsVisible(false);
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`overflow-hidden ${
          isFullscreen
            ? "fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col rounded-none border-0"
            : ytVideo || (mediaKind === "video" && mediaUrl)
            ? "relative -mx-5 rounded-none border-x-0 border-b sm:mx-0 sm:rounded-2xl sm:border"
            : "relative mt-3 rounded-2xl border sm:mt-0"
        } ${dragOver ? "ring-2 ring-[var(--lj-accent)]" : ""}`}
        style={{
          borderColor: isFullscreen ? undefined : "var(--lj-border)",
          background:
            ytVideo || mediaKind === "video"
              ? hasFsSubPanel
                ? "var(--lj-bg)"
                : "#000000"
              : "var(--neu-surface-grad)",
          boxShadow: isFullscreen ? undefined : "var(--neu-raised-sm)",
        }}
      >
        {ytVideo ? (
          <div
            className={`relative flex w-full flex-col ${
              isFullscreen ? "min-h-0 flex-1" : "shrink-0"
            }`}
            style={{
              background: cues.length > 0 && !isFullscreen ? "var(--lj-bg)" : "#000000",
            }}
          >
            <div
              ref={ytContainerRef}
              className={`w-full bg-black ${
                isFullscreen && !hasFsSubPanel ? "min-h-0 flex-1" : "shrink-0"
              }`}
              style={
                isFullscreen && !hasFsSubPanel
                  ? undefined
                  : {
                      aspectRatio: "16 / 9",
                      maxHeight: hasFsSubPanel ? "62dvh" : "72vh",
                    }
              }
            />

            {/* Synced live subtitle bar directly below YouTube (keeps YouTube native controls completely unobstructed) */}
            {cues.length > 0 && (
              <div
                className={`flex flex-col gap-2 border-t px-4 py-3 text-center sm:px-6 ${
                  isFullscreen ? "min-h-0 flex-1 justify-center overflow-y-auto" : ""
                }`}
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-bg)",
                  color: "var(--lj-text)",
                }}
              >
                {activeCue &&
                  isActiveCueVisibleOnScreen &&
                  (showSubtitles ||
                    (showTranslation &&
                      Boolean(activeTr?.en || activeTr?.ur || activeTr?.sd))) && (
                    <div className="space-y-1">
                      {showSubtitles && (
                        <div className="flex flex-wrap items-baseline justify-center gap-x-0 gap-y-1 font-[var(--font-jp)] text-base font-medium leading-[1.85] sm:text-lg">
                          {activeTokens.length > 0
                            ? activeTokens.map((tok, idx) => {
                                if (isWhitespaceToken(tok)) return null;
                                const gapClass = getWordGapClass(activeTokens, idx);
                                return tok.isPunctuation ? (
                                  <span key={idx} className={gapClass}>
                                    {tok.surface}
                                  </span>
                                ) : (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={(e) =>
                                      handleWordTap(
                                        tok,
                                        e.currentTarget,
                                        safeActiveCueIdx
                                      )
                                    }
                                    className={`cursor-pointer rounded px-0.5 hover:bg-black/10 dark:hover:bg-white/10 ${gapClass}`}
                                  >
                                    {showFurigana &&
                                    tok.reading &&
                                    tok.reading !== tok.surface ? (
                                      <ruby className="[ruby-position:over]">
                                        {tok.surface}
                                        <rp>(</rp>
                                        <rt
                                          className="text-[0.55em] font-normal leading-none tracking-normal"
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
                              })
                            : activeCue.text}
                        </div>
                      )}
                      {showTranslation &&
                        activeTr &&
                        (activeTr.en || activeTr.ur || activeTr.sd) && (
                          <div className="space-y-0.5 text-xs sm:text-sm">
                            {activeTr.en && (
                              <div style={{ color: "var(--lj-text)" }}>
                                {activeTr.en}
                              </div>
                            )}
                            {activeTr.ur && (
                              <div
                                dir="rtl"
                                lang="ur"
                                className="font-[var(--font-ur)]"
                                style={{ color: "var(--lj-muted)" }}
                              >
                                {activeTr.ur}
                              </div>
                            )}
                            {activeTr.sd && (
                              <div
                                dir="rtl"
                                lang="sd"
                                className="font-[var(--font-ur)]"
                                style={{ color: "var(--lj-muted)" }}
                              >
                                {activeTr.sd}
                              </div>
                            )}
                          </div>
                        )}
                      {showGrammar && activeGrammar && (
                        <div
                          className="mt-2 space-y-1.5 rounded-lg border p-2.5 text-left text-xs"
                          style={{
                            borderColor: "var(--lj-border)",
                            background: "var(--lj-inset)",
                            color: "var(--lj-text)",
                          }}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                              style={{
                                background: "var(--lj-bg)",
                                color: "var(--lj-accent)",
                                border: "1px solid var(--lj-border)",
                              }}
                            >
                              {activeGrammar.politeness}
                            </span>
                            <span style={{ color: "var(--lj-muted)" }}>
                              {activeGrammar.politenessNote}
                            </span>
                          </div>
                          {activeGrammar.items.length > 0 ? (
                            <div className="space-y-1">
                              {activeGrammar.items.map((g, gi) => (
                                <div key={gi} className="leading-snug">
                                  <span className="font-[var(--font-jp)] font-semibold">
                                    {g.form}
                                  </span>
                                  {g.standardForm && g.standardForm !== g.form && (
                                    <span style={{ color: "var(--lj-muted)" }}>
                                      {" → "}
                                      <span className="font-[var(--font-jp)]">
                                        {g.standardForm}
                                      </span>
                                    </span>
                                  )}
                                  <span style={{ color: "var(--lj-muted)" }}> — </span>
                                  <span>{g.meaningEn}</span>
                                  <span style={{ color: "var(--lj-muted)" }}>
                                    {" "}({g.meaningUr})
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div style={{ color: "var(--lj-muted)" }}>
                              {activeGrammar.summary}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setOffsetMs((v) => Math.max(-60000, v - 250))}
                    className="lj-tab-btn px-2 py-1"
                    title="Subtitles earlier 0.25s"
                  >
                    −0.25s
                  </button>
                  <button
                    type="button"
                    onClick={() => setOffsetMs(0)}
                    className="lj-tab-btn px-2 py-1 font-[var(--font-mono)] tabular-nums"
                    title="Reset sync offset"
                  >
                    Sync{" "}
                    {offsetMs === 0
                      ? "0s"
                      : `${offsetMs > 0 ? "+" : ""}${(offsetMs / 1000).toFixed(2)}s`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOffsetMs((v) => Math.min(60000, v + 250))}
                    className="lj-tab-btn px-2 py-1"
                    title="Subtitles later 0.25s"
                  >
                    +0.25s
                  </button>
                  <button
                    type="button"
                    disabled={isAutoSyncing}
                    onClick={() => void runAutoSyncSubtitles()}
                    className="lj-tab-btn px-2 py-1 disabled:opacity-60"
                    title="Automatically align subtitles to video speech"
                  >
                    {isAutoSyncing ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3 w-3" />
                    )}
                    <span>{isAutoSyncing ? "Syncing..." : "Auto Sync"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoopLine((v) => !v)}
                    className={`lj-tab-btn px-2 py-1 ${
                      loopLine ? "lj-tab-btn--active" : ""
                    }`}
                  >
                    <Repeat className="h-3 w-3" />
                    <span>{loopLine ? "Loop ON" : "Loop"}</span>
                  </button>
                  {activeCue && (
                    <button
                      type="button"
                      onClick={() => speakJapanese(activeCue.text, playbackRate)}
                      className="lj-tab-btn p-1.5"
                      title="Speak current line"
                      aria-label="Speak current line"
                    >
                      <SpeakerGlyph className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleToggleFullscreen()}
                    className="lj-tab-btn p-1.5"
                    title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3 w-3" />
                    ) : (
                      <Maximize2 className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : mediaKind === "video" && mediaUrl ? (
          <>
          <div
            className={`relative flex w-full items-center justify-center bg-black select-none ${
              isFullscreen && !hasFsSubPanel ? "min-h-0 flex-1" : "shrink-0"
            }`}
            style={
              hasFsSubPanel
                ? {
                    aspectRatio: videoAspect
                      ? `${Math.max(0.56, Math.min(2.5, videoAspect))}`
                      : "16 / 9",
                    maxHeight: "62dvh",
                  }
                : !isFullscreen
                ? {
                    aspectRatio: videoAspect
                      ? `${Math.max(0.56, Math.min(2.5, videoAspect))}`
                      : "16 / 9",
                    maxHeight: "72vh",
                  }
                : undefined
            }
          >
            <video
              ref={videoRef}
              src={mediaUrl}
              playsInline
              onLoadedMetadata={handleLoadedMetadata}
              onPlay={() => {
                setIsPlaying(true);
                pokeControls();
              }}
              onPause={(e) => {
                setIsPlaying(false);
                setControlsVisible(true);
                currentTimeRef.current = e.currentTarget.currentTime;
                setCurrentTime(e.currentTarget.currentTime);
              }}
              onEnded={() => {
                setIsPlaying(false);
                setControlsVisible(true);
                currentTimeRef.current = 0;
                if (hydratedRef.current) {
                  void saveChoukaiPlayerPrefs({
                    offsetMs: offsetMsRef.current,
                    playbackRate,
                    showSubtitles,
                    showTranslation,
                    lastTime: 0,
                  });
                }
              }}
              onError={() => {
                setIsPlaying(false);
                setControlsVisible(true);
                flashNotice(
                  "This video format could not be played in your browser. Try MP4 (H.264) or WebM.",
                  "error"
                );
              }}
              onVolumeChange={(e) => {
                const el = e.currentTarget;
                setIsMuted(el.muted);
                if (!el.muted && el.volume > 0) setVolume(el.volume);
              }}
              onTimeUpdate={(e) => {
                if (!isPlaying) {
                  currentTimeRef.current = e.currentTarget.currentTime;
                  setCurrentTime(e.currentTarget.currentTime);
                }
              }}
              className="h-full w-full object-contain"
            />

            {/* Click / Double-Tap Surface (desktop + mobile: Play/Pause, ±5s seek, center double-tap fullscreen) */}
            <div
              role="presentation"
              onClick={(e) => {
                if (settingsOpen) {
                  setSettingsOpen(false);
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const ratioX = (e.clientX - rect.left) / Math.max(1, rect.width);
                const zone: "left" | "center" | "right" =
                  ratioX < 0.35 ? "left" : ratioX > 0.65 ? "right" : "center";
                const now = Date.now();
                const prev = ytLastTapRef.current;
                const isDoubleTap =
                  Boolean(prev) && now - (prev?.time || 0) < 280 && prev?.zone === zone;

                if (isDoubleTap) {
                  ytLastTapRef.current = null;
                  if (singleClickTimerRef.current !== null) {
                    window.clearTimeout(singleClickTimerRef.current);
                    singleClickTimerRef.current = null;
                  }
                  if (zone === "left") {
                    handleSeek(currentTimeRef.current - 5);
                    flashSeekBadge("back");
                  } else if (zone === "right") {
                    handleSeek(currentTimeRef.current + 5);
                    flashSeekBadge("forward");
                  } else {
                    void handleToggleFullscreen();
                  }
                  pokeControls();
                  return;
                }

                ytLastTapRef.current = { time: now, zone };
                if (singleClickTimerRef.current !== null) {
                  window.clearTimeout(singleClickTimerRef.current);
                }
                singleClickTimerRef.current = window.setTimeout(() => {
                  singleClickTimerRef.current = null;
                  const wasPaused = videoRef.current?.paused ?? true;
                  handleTogglePlay();
                  flashSeekBadge(wasPaused ? "play" : "pause");
                  pokeControls();
                }, 220);
              }}
              className={`absolute inset-0 z-[2] ${
                controlsVisible || !isPlaying ? "cursor-pointer" : "cursor-none"
              }`}
            />

            {/* Centered Play / Seek Feedback Badge (YouTube style) */}
            {(!isPlaying || seekBadge) && (
              <div className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center">
                {seekBadge === "back" ? (
                  <div className="flex flex-col items-center gap-1 rounded-full bg-black/65 px-5 py-4 text-white">
                    <RotateCcw className="h-6 w-6" />
                    <span className="font-[var(--font-mono)] text-xs font-semibold">−5s</span>
                  </div>
                ) : seekBadge === "forward" ? (
                  <div className="flex flex-col items-center gap-1 rounded-full bg-black/65 px-5 py-4 text-white">
                    <RotateCw className="h-6 w-6" />
                    <span className="font-[var(--font-mono)] text-xs font-semibold">+5s</span>
                  </div>
                ) : !isPlaying ? (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/25 transition-transform">
                    <Play className="ml-1 h-7 w-7 fill-white" />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-white">
                    {seekBadge === "pause" ? (
                      <Pause className="h-6 w-6 fill-white" />
                    ) : (
                      <Play className="ml-0.5 h-6 w-6 fill-white" />
                    )}
                  </div>
                )}
              </div>
            )}

            {/* In-Video Live Subtitles & Translation Overlay (normal mode only; fullscreen uses dedicated panel below) */}
            {!isFullscreen &&
              activeCue &&
              isActiveCueVisibleOnScreen &&
              (showSubtitles ||
                (showTranslation &&
                  Boolean(activeTr?.en || activeTr?.ur || activeTr?.sd))) && (
              <div
                className="pointer-events-none absolute inset-x-0 z-[6] flex justify-center px-3 sm:px-6"
                style={{
                  bottom: controlsVisible || !isPlaying ? "78px" : "18px",
                  transition: "bottom 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <div
                  className="pointer-events-auto max-w-[92%] rounded-xl px-3.5 py-2 text-center sm:max-w-[82%] sm:px-5 sm:py-2.5"
                  style={{
                    background: "rgba(8, 10, 14, 0.74)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    color: "#FFFFFF",
                  }}
                >
                  {showSubtitles && (
                    <div className="flex flex-wrap items-baseline justify-center gap-x-0 gap-y-1 font-[var(--font-jp)] text-base font-medium leading-[1.8] text-white sm:text-xl md:text-[22px]">
                      {activeTokens.length > 0 ? (
                        activeTokens.map((tok, idx) => {
                          if (isWhitespaceToken(tok)) return null;
                          const gapClass = getWordGapClass(activeTokens, idx);
                          if (tok.isPunctuation) {
                            return (
                              <span key={idx} className={`text-white ${gapClass}`}>
                                {tok.surface}
                              </span>
                            );
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={(e: ReactMouseEvent<HTMLButtonElement>) => {
                                e.stopPropagation();
                                handleWordTap(tok, e.currentTarget, activeCueIdx);
                              }}
                              className={`cursor-pointer rounded px-0.5 text-white transition-colors hover:bg-white/20 ${gapClass}`}
                            >
                              {showFurigana &&
                              tok.reading &&
                              tok.reading !== tok.surface ? (
                                <ruby className="[ruby-position:over]">
                                  {tok.surface}
                                  <rp>(</rp>
                                  <rt className="text-[0.52em] font-normal leading-none tracking-normal text-white/80">
                                    {tok.reading}
                                  </rt>
                                  <rp>)</rp>
                                </ruby>
                              ) : (
                                tok.surface
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <span>{activeCue.text}</span>
                      )}
                    </div>
                  )}

                  {showTranslation &&
                    activeTr &&
                    (activeTr.en || activeTr.ur || activeTr.sd) && (
                      <div
                        className={`space-y-0.5 text-xs sm:text-sm md:text-[15px] ${
                          showSubtitles ? "mt-1.5 border-t border-white/15 pt-1.5" : ""
                        }`}
                      >
                        {activeTr.en && (
                          <div className="font-medium leading-snug text-white/90">
                            {activeTr.en}
                          </div>
                        )}
                        {activeTr.ur && (
                          <div
                            dir="rtl"
                            lang="ur"
                            className="font-[var(--font-ur)] leading-relaxed text-white/85"
                          >
                            {activeTr.ur}
                          </div>
                        )}
                        {activeTr.sd && (
                          <div
                            dir="rtl"
                            lang="sd"
                            className="font-[var(--font-ur)] leading-relaxed text-white/85"
                          >
                            {activeTr.sd}
                          </div>
                        )}
                      </div>
                    )}
                  {showGrammar && activeGrammar && (
                    <div className="mt-1.5 space-y-1 border-t border-white/15 pt-1.5 text-left text-[11px] leading-snug text-white/90 sm:text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                          {activeGrammar.politeness}
                        </span>
                        <span className="text-white/75">{activeGrammar.politenessNote}</span>
                      </div>
                      {activeGrammar.items.length > 0 ? (
                        activeGrammar.items.slice(0, 4).map((g, gi) => (
                          <div key={gi}>
                            <span className="font-[var(--font-jp)] font-semibold text-white">
                              {g.form}
                            </span>
                            {g.standardForm && g.standardForm !== g.form && (
                              <span className="text-white/75">
                                {" → "}
                                <span className="font-[var(--font-jp)]">{g.standardForm}</span>
                              </span>
                            )}
                            <span className="text-white/70"> — </span>
                            <span>{g.meaningEn}</span>
                            <span className="text-white/75"> ({g.meaningUr})</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-white/75">{activeGrammar.summary}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* YouTube-Style Settings Gear Popover */}
            {settingsOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-[68px] right-3 z-[10] w-60 space-y-2.5 rounded-xl border border-white/15 bg-[#0f0f0f]/95 p-3 text-xs text-white shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Playback speed</span>
                  <select
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(Number(e.target.value))}
                    aria-label="Playback speed"
                    className="cursor-pointer rounded-md border border-white/20 bg-black/60 px-2 py-1 font-[var(--font-mono)] text-xs text-white outline-none"
                  >
                    {SPEED_OPTIONS.map((rate) => (
                      <option key={rate} value={rate} className="bg-slate-900 text-white">
                        {rate}×
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-white/80">Subtitle sync</span>
                  <div className="inline-flex items-center overflow-hidden rounded-md border border-white/20">
                    <button
                      type="button"
                      onClick={() => setOffsetMs((v) => Math.max(-60000, v - 250))}
                      className="cursor-pointer px-2 py-0.5 hover:bg-white/15"
                      title="Earlier 0.25s"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setOffsetMs(0)}
                      className="cursor-pointer px-2 py-0.5 font-[var(--font-mono)] tabular-nums hover:bg-white/15"
                      title="Reset sync"
                    >
                      {offsetMs === 0
                        ? "0.0s"
                        : `${offsetMs > 0 ? "+" : ""}${(offsetMs / 1000).toFixed(2)}s`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOffsetMs((v) => Math.min(60000, v + 250))}
                      className="cursor-pointer px-2 py-0.5 hover:bg-white/15"
                      title="Later 0.25s"
                    >
                      +
                    </button>
                  </div>
                </div>

                {cues.length >= 3 && (
                  <button
                    type="button"
                    disabled={isAutoSyncing}
                    onClick={() => void runAutoSyncSubtitles()}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-white/10 disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2 text-white/90">
                      {isAutoSyncing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      {isAutoSyncing ? "Auto-syncing..." : "Auto sync subtitles"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLoopLine((v) => !v)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-white/10"
                >
                  <span className="inline-flex items-center gap-2 text-white/90">
                    <Repeat className="h-3.5 w-3.5" />
                    Loop current line
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      loopLine ? "bg-red-600 text-white" : "bg-white/15 text-white/70"
                    }`}
                  >
                    {loopLine ? "ON" : "OFF"}
                  </span>
                </button>

                {onToggleFurigana && (
                  <button
                    type="button"
                    onClick={onToggleFurigana}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-white/10"
                  >
                    <span className="text-white/90">Furigana</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        showFurigana ? "bg-red-600 text-white" : "bg-white/15 text-white/70"
                      }`}
                    >
                      {showFurigana ? "ON" : "OFF"}
                    </span>
                  </button>
                )}

                {activeCue && (
                  <button
                    type="button"
                    onClick={() => speakJapanese(activeCue.text, playbackRate)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-white/10"
                  >
                    <span className="text-white/90">Speak current line</span>
                    <SpeakerGlyph className="h-3.5 w-3.5 text-white/80" />
                  </button>
                )}
              </div>
            )}

            {/* Classic YouTube Bottom Overlay Controls Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute inset-x-0 bottom-0 z-[8] px-3 pb-2 pt-10 text-white transition-opacity duration-200 sm:px-4 ${
                controlsVisible || !isPlaying || settingsOpen
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
              style={{
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.5) 55%, transparent 100%)",
              }}
            >
              {/* YouTube Slim Red Progress Scrubber with Hover Time Preview */}
              <div
                ref={scrubberRef}
                role="slider"
                tabIndex={0}
                aria-label="Seek video"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration || 0)}
                aria-valuenow={Math.round(currentTime)}
                onKeyDown={(e) => {
                  if (!duration) return;
                  if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    handleSeek(currentTimeRef.current - 5);
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    handleSeek(currentTimeRef.current + 5);
                  }
                }}
                onMouseMove={(e) => {
                  if (!duration) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (rect.width <= 0) return;
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setHoverSeek({ pct: pct * 100, time: pct * duration });
                }}
                onMouseLeave={() => {
                  if (!isDraggingSeek) setHoverSeek(null);
                }}
                onMouseDown={(e) => {
                  if (!duration || e.button !== 0) return;
                  e.preventDefault();
                  setIsDraggingSeek(true);
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (rect.width <= 0) return;
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setHoverSeek({ pct: pct * 100, time: pct * duration });
                  handleSeek(pct * duration);
                }}
                onTouchStart={(e) => {
                  if (!duration || !e.touches[0]) return;
                  setIsDraggingSeek(true);
                  const touch = e.touches[0];
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (rect.width <= 0) return;
                  const pct = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
                  setHoverSeek({ pct: pct * 100, time: pct * duration });
                  handleSeek(pct * duration);
                }}
                className="group relative mb-1.5 flex h-5 cursor-pointer items-center touch-none outline-none"
              >
                {hoverSeek && (
                  <div
                    className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded bg-black/85 px-1.5 py-0.5 font-[var(--font-mono)] text-[11px] font-medium tabular-nums text-white"
                    style={{ left: `${Math.max(4, Math.min(96, hoverSeek.pct))}%` }}
                  >
                    {formatClock(hoverSeek.time)}
                  </div>
                )}
                <div className="relative h-[3px] w-full rounded-full bg-white/30 transition-[height] duration-100 group-hover:h-[5px]">
                  {hoverSeek && (
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-white/35"
                      style={{ width: `${hoverSeek.pct}%` }}
                    />
                  )}
                  <div
                    ref={scrubberFillRef}
                    className="absolute inset-y-0 left-0 rounded-full bg-red-600"
                    style={{ width: `${progressPct}%` }}
                  />
                  <div
                    ref={scrubberThumbRef}
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-red-600 shadow transition-transform duration-100 group-hover:scale-100"
                    style={{ left: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* YouTube Control Icons Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                    className="cursor-pointer rounded-full p-1.5 hover:bg-white/15"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 fill-white" />
                    ) : (
                      <Play className="h-5 w-5 fill-white" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleSeek(currentTime - 5);
                      flashSeekBadge("back");
                    }}
                    aria-label="Back 5 seconds"
                    title="Back 5s"
                    className="hidden cursor-pointer rounded-full p-1.5 hover:bg-white/15 sm:inline-flex"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleSeek(currentTime + 5);
                      flashSeekBadge("forward");
                    }}
                    aria-label="Forward 5 seconds"
                    title="Forward 5s"
                    className="hidden cursor-pointer rounded-full p-1.5 hover:bg-white/15 sm:inline-flex"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>

                  <div className="group/vol flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? "Unmute" : "Mute"}
                      title={isMuted ? "Unmute (M)" : "Mute (M)"}
                      className="cursor-pointer rounded-full p-1.5 hover:bg-white/15"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setVolume(v);
                        if (v > 0 && isMuted) setIsMuted(false);
                      }}
                      aria-label="Volume"
                      className="hidden h-1 w-14 cursor-pointer accent-white sm:block"
                    />
                  </div>

                  <span className="ml-1 shrink-0 font-[var(--font-mono)] text-xs tabular-nums text-white/95">
                    {formatClock(currentTime)}
                    <span className="text-white/60"> / {formatClock(duration)}</span>
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                  {/* Show/Hide Subtitles (CC) toggle */}
                  {cues.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowSubtitles((v) => !v)}
                      aria-label={showSubtitles ? "Hide subtitles" : "Show subtitles"}
                      title={showSubtitles ? "Hide Subtitles (C)" : "Show Subtitles (C)"}
                      className="relative cursor-pointer rounded-md p-1.5 hover:bg-white/15"
                    >
                      <Captions className="h-5 w-5" />
                      <span
                        className={`absolute bottom-0.5 left-1.5 right-1.5 h-[2.5px] rounded-full transition-colors ${
                          showSubtitles ? "bg-red-600" : "bg-transparent"
                        }`}
                      />
                    </button>
                  )}

                  {/* Independent Show/Hide Translation toggle (generates EN/UR/SD if missing) */}
                  {cues.length > 0 && (
                    <button
                      type="button"
                      disabled={autoJob?.mode === "translate"}
                      onClick={handleTranslationToggleClick}
                      aria-label={
                        !hasAnyTranslation
                          ? "Generate and show translation"
                          : showTranslation
                          ? "Hide translation"
                          : "Show translation"
                      }
                      title={
                        !hasAnyTranslation
                          ? "Generate English, Urdu & Sindhi translation"
                          : showTranslation
                          ? "Hide Translation (T)"
                          : "Show Translation (T)"
                      }
                      className="relative inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-semibold hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {autoJob?.mode === "translate" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Languages className="h-4 w-4" />
                      )}
                      <span className="hidden sm:inline">
                        {autoJob?.mode === "translate"
                          ? "TR..."
                          : hasAnyTranslation && showTranslation
                          ? "TR"
                          : "TR off"}
                      </span>
                      <span
                        className={`absolute bottom-0.5 left-1.5 right-1.5 h-[2.5px] rounded-full transition-colors ${
                          hasAnyTranslation && showTranslation
                            ? "bg-red-600"
                            : "bg-transparent"
                        }`}
                      />
                    </button>
                  )}

                  {/* Grammar / Casual Contractions Explanation toggle */}
                  {cues.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowGrammar((v) => !v)}
                      aria-label={showGrammar ? "Hide grammar explanation" : "Explain grammar"}
                      title={showGrammar ? "Hide Grammar Explanation" : "Explain Grammar & Casual Speech"}
                      className="relative inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-semibold hover:bg-white/15"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span className="hidden sm:inline">GR</span>
                      <span
                        className={`absolute bottom-0.5 left-1.5 right-1.5 h-[2.5px] rounded-full transition-colors ${
                          showGrammar ? "bg-red-600" : "bg-transparent"
                        }`}
                      />
                    </button>
                  )}

                  {/* Speed + Sync + Loop Settings Gear */}
                  <button
                    type="button"
                    onClick={() => setSettingsOpen((v) => !v)}
                    aria-label="Player settings"
                    title="Settings (Speed, Sync, Loop)"
                    className={`cursor-pointer rounded-full p-1.5 hover:bg-white/15 transition-transform ${
                      settingsOpen ? "rotate-45" : ""
                    }`}
                  >
                    <Settings className="h-5 w-5" />
                  </button>

                  {/* Fullscreen toggle */}
                  <button
                    type="button"
                    onClick={() => void handleToggleFullscreen()}
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                    title={isFullscreen ? "Exit Fullscreen (F)" : "Fullscreen (F)"}
                    className="cursor-pointer rounded-full p-1.5 hover:bg-white/15"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-5 w-5" />
                    ) : (
                      <Maximize2 className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Dedicated Classic Fullscreen Subtitle Interface filling all space below the video (follows app light/dark theme) */}
          {hasFsSubPanel && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  if (settingsOpen) setSettingsOpen(false);
                }}
                className="flex min-h-0 flex-1 flex-col overflow-hidden border-t px-4 py-3 sm:px-6 sm:py-4"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-bg)",
                  color: "var(--lj-text)",
                }}
              >
                <div className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col gap-2.5">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-semibold"
                        style={{ color: "var(--lj-accent)" }}
                      >
                        {isActiveCueVisibleOnScreen && activeCue
                          ? `${activeCueIdx + 1} / ${cues.length}`
                          : "Subtitles"}
                      </span>
                      {isActiveCueVisibleOnScreen && activeCue && (
                        <span
                          className="font-[var(--font-mono)] tabular-nums"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          {formatClock(activeCue.start)} → {formatClock(activeCue.end)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isActiveCueVisibleOnScreen && activeCue && (
                        <button
                          type="button"
                          onClick={() => speakJapanese(activeCue.text, playbackRate)}
                          className="lj-tab-btn inline-flex cursor-pointer items-center justify-center p-1.5"
                          aria-label="Speak subtitle line"
                          title="Speak line"
                        >
                          <SpeakerGlyph className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowSubtitles((v) => !v)}
                        className={`lj-tab-btn inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-xs font-medium ${
                          showSubtitles ? "lj-tab-btn--active" : ""
                        }`}
                      >
                        <Captions className="h-3.5 w-3.5" />
                        <span>{showSubtitles ? "Hide Subtitles" : "Show Subtitles"}</span>
                      </button>
                      {cues.length > 0 && (
                        <button
                          type="button"
                          disabled={autoJob?.mode === "translate"}
                          onClick={handleTranslationToggleClick}
                          className={`lj-tab-btn inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-60 ${
                            hasAnyTranslation && showTranslation ? "lj-tab-btn--active" : ""
                          }`}
                        >
                          {autoJob?.mode === "translate" ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Languages className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {autoJob?.mode === "translate"
                              ? "Translating..."
                              : hasAnyTranslation && showTranslation
                              ? "Hide Translation"
                              : "Show Translation"}
                          </span>
                        </button>
                      )}
                      {cues.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowGrammar((v) => !v)}
                          className={`lj-tab-btn inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 text-xs font-medium ${
                            showGrammar ? "lj-tab-btn--active" : ""
                          }`}
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{showGrammar ? "Hide Grammar" : "Grammar"}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isActiveCueVisibleOnScreen && activeCue ? (
                    <div
                      className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-xl border px-4 py-4 text-center"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--neu-surface-grad)",
                        boxShadow: "var(--neu-raised-sm)",
                      }}
                    >
                      <div className="my-auto w-full space-y-2">
                      {showSubtitles && (
                        <div
                          className="flex flex-wrap items-baseline justify-center gap-x-0 gap-y-1 font-[var(--font-jp)] text-xl font-medium leading-[1.85] sm:text-2xl"
                          style={{ color: "var(--lj-text)" }}
                        >
                          {activeTokens.length > 0 ? (
                            activeTokens.map((tok, idx) => {
                              if (isWhitespaceToken(tok)) return null;
                              const gapClass = getWordGapClass(activeTokens, idx);
                              return tok.isPunctuation ? (
                                <span
                                  key={idx}
                                  className={gapClass}
                                  style={{ color: "var(--lj-text)" }}
                                >
                                  {tok.surface}
                                </span>
                              ) : (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={(e: ReactMouseEvent<HTMLButtonElement>) =>
                                    handleWordTap(tok, e.currentTarget, activeCueIdx)
                                  }
                                  className={`cursor-pointer rounded px-0.5 transition-colors hover:bg-[color:var(--lj-inset)] ${gapClass}`}
                                  style={{ color: "var(--lj-text)" }}
                                >
                                  {showFurigana &&
                                  tok.reading &&
                                  tok.reading !== tok.surface ? (
                                    <ruby className="[ruby-position:over]">
                                      {tok.surface}
                                      <rp>(</rp>
                                      <rt
                                        className="text-[0.52em] font-normal leading-none tracking-normal"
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
                            })
                          ) : (
                            <span>{activeCue.text}</span>
                          )}
                        </div>
                      )}

                      {showTranslation &&
                        activeTr &&
                        (activeTr.en || activeTr.ur || activeTr.sd) && (
                          <div
                            className={`space-y-1 text-sm sm:text-base ${
                              showSubtitles ? "border-t pt-2" : ""
                            }`}
                            style={{ borderColor: "var(--lj-border)" }}
                          >
                            {activeTr.en && (
                              <div
                                className="font-medium leading-relaxed"
                                style={{ color: "var(--lj-text)" }}
                              >
                                {activeTr.en}
                              </div>
                            )}
                            {activeTr.ur && (
                              <div
                                dir="rtl"
                                lang="ur"
                                className="font-[var(--font-ur)] leading-relaxed"
                                style={{ color: "var(--lj-muted)" }}
                              >
                                {activeTr.ur}
                              </div>
                            )}
                            {activeTr.sd && (
                              <div
                                dir="rtl"
                                lang="sd"
                                className="font-[var(--font-ur)] leading-relaxed"
                                style={{ color: "var(--lj-muted)" }}
                              >
                                {activeTr.sd}
                              </div>
                            )}
                          </div>
                        )}
                      {showGrammar && activeGrammar && (
                        <div
                          className="mt-2 space-y-1.5 rounded-xl border p-3 text-left text-xs sm:text-sm"
                          style={{
                            borderColor: "var(--lj-border)",
                            background: "var(--lj-inset)",
                            color: "var(--lj-text)",
                          }}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                              style={{
                                background: "var(--lj-bg)",
                                color: "var(--lj-accent)",
                                border: "1px solid var(--lj-border)",
                              }}
                            >
                              {activeGrammar.politeness}
                            </span>
                            <span className="text-xs" style={{ color: "var(--lj-muted)" }}>
                              {activeGrammar.politenessNote}
                            </span>
                          </div>
                          {activeGrammar.items.length > 0 ? (
                            <div className="space-y-1.5">
                              {activeGrammar.items.map((g, gi) => (
                                <div key={gi} className="leading-snug">
                                  <span className="font-[var(--font-jp)] font-semibold">
                                    {g.form}
                                  </span>
                                  {g.standardForm && g.standardForm !== g.form && (
                                    <span style={{ color: "var(--lj-muted)" }}>
                                      {" → "}
                                      <span className="font-[var(--font-jp)]">
                                        {g.standardForm}
                                      </span>
                                    </span>
                                  )}
                                  <span style={{ color: "var(--lj-muted)" }}> — </span>
                                  <span>{g.meaningEn}</span>
                                  <span style={{ color: "var(--lj-muted)" }}>
                                    {" "}({g.meaningUr})
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div style={{ color: "var(--lj-muted)" }}>
                              {activeGrammar.summary}
                            </div>
                          )}
                        </div>
                      )}
                      </div>
                    </div>
                  ) : (
                    <div
                      className="flex min-h-0 flex-1 items-center justify-center rounded-xl border px-4 py-4 text-center text-sm"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--neu-surface-grad)",
                        boxShadow: "var(--neu-raised-sm)",
                        color: "var(--lj-muted)",
                      }}
                    >
                      —
                    </div>
                  )}

                  {/* Frozen Bottom Subtitle Controls (does not scroll with subtitle box) */}
                  {cues.length > 0 && (
                    <div
                      className="grid shrink-0 grid-cols-3 gap-2 border-t pt-2.5 pb-[env(safe-area-inset-bottom)]"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-bg)",
                      }}
                    >
                      <button
                        type="button"
                        disabled={safeActiveCueIdx <= 0}
                        onClick={() => handleJumpToCue(Math.max(0, safeActiveCueIdx - 1))}
                        aria-label="Previous subtitle line"
                        className="lj-tab-btn inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="h-4 w-4 shrink-0" />
                        <span>Previous</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setLoopLine((v) => !v)}
                        aria-label={loopLine ? "Disable line repeat loop" : "Repeat current line"}
                        className={`lj-tab-btn inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm ${
                          loopLine ? "lj-tab-btn--active" : ""
                        }`}
                      >
                        <Repeat className="h-4 w-4 shrink-0" />
                        <span>{loopLine ? "Loop ON" : "Repeat"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={safeActiveCueIdx >= cues.length - 1}
                        onClick={() =>
                          handleJumpToCue(Math.min(cues.length - 1, safeActiveCueIdx + 1))
                        }
                        aria-label="Next subtitle line"
                        className="lj-tab-btn inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        ) : mediaKind === "audio" && mediaUrl ? (
          <div className="space-y-4 px-5 py-8">
            <audio
              ref={audioRef}
              src={mediaUrl}
              onLoadedMetadata={handleLoadedMetadata}
              onPlay={() => setIsPlaying(true)}
              onPause={(e) => {
                setIsPlaying(false);
                currentTimeRef.current = e.currentTarget.currentTime;
                setCurrentTime(e.currentTarget.currentTime);
              }}
              onEnded={() => {
                setIsPlaying(false);
                currentTimeRef.current = 0;
                if (hydratedRef.current) {
                  void saveChoukaiPlayerPrefs({
                    offsetMs: offsetMsRef.current,
                    playbackRate,
                    showSubtitles,
                    showTranslation,
                    lastTime: 0,
                  });
                }
              }}
              onError={() => {
                setIsPlaying(false);
                flashNotice(
                  "This audio file could not be played in your browser. Try MP3, M4A, WAV, or OGG.",
                  "error"
                );
              }}
              onVolumeChange={(e) => {
                const el = e.currentTarget;
                setIsMuted(el.muted);
                if (!el.muted && el.volume > 0) setVolume(el.volume);
              }}
              onTimeUpdate={(e) => {
                if (!isPlaying) {
                  currentTimeRef.current = e.currentTarget.currentTime;
                  setCurrentTime(e.currentTarget.currentTime);
                }
              }}
            />
            <div className="flex flex-col items-center gap-2 text-center">
              <Film className="h-8 w-8" style={{ color: "var(--lj-accent)" }} />
              <div
                className="max-w-md truncate text-sm font-semibold"
                style={{ color: "var(--lj-text)" }}
              >
                {mediaName}
              </div>
            </div>

            {activeCue &&
              isActiveCueVisibleOnScreen &&
              (showSubtitles ||
                (showTranslation && Boolean(activeTr?.en || activeTr?.ur || activeTr?.sd))) && (
              <div
                className="mx-auto max-w-2xl rounded-xl border px-4 py-3 text-center"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                }}
              >
                {showSubtitles && (
                  <div
                    className="flex flex-wrap items-baseline justify-center gap-x-0 gap-y-1 font-[var(--font-jp)] text-lg leading-[1.85]"
                    style={{ color: "var(--lj-text)" }}
                  >
                    {activeTokens.length > 0
                      ? activeTokens.map((tok, idx) => {
                          if (isWhitespaceToken(tok)) return null;
                          const gapClass = getWordGapClass(activeTokens, idx);
                          return tok.isPunctuation ? (
                            <span key={idx} className={gapClass}>
                              {tok.surface}
                            </span>
                          ) : (
                            <button
                              key={idx}
                              type="button"
                              onClick={(e) =>
                                handleWordTap(tok, e.currentTarget, safeActiveCueIdx)
                              }
                              className={`cursor-pointer rounded px-0.5 hover:bg-black/10 dark:hover:bg-white/10 ${gapClass}`}
                              style={{ color: "var(--lj-text)" }}
                            >
                              {showFurigana && tok.reading && tok.reading !== tok.surface ? (
                                <ruby className="[ruby-position:over]">
                                  {tok.surface}
                                  <rp>(</rp>
                                  <rt
                                    className="text-[0.55em] font-normal leading-none tracking-normal"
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
                        })
                      : activeCue.text}
                  </div>
                )}
                {showTranslation && activeTr && (activeTr.en || activeTr.ur || activeTr.sd) && (
                  <div
                    className={`space-y-0.5 text-sm ${
                      showSubtitles ? "mt-2 border-t pt-2" : ""
                    }`}
                    style={{ borderColor: "var(--lj-border)" }}
                  >
                    {activeTr.en && (
                      <div style={{ color: "var(--lj-text)" }}>{activeTr.en}</div>
                    )}
                    {activeTr.ur && (
                      <div dir="rtl" lang="ur" style={{ color: "var(--lj-muted)" }}>
                        {activeTr.ur}
                      </div>
                    )}
                    {activeTr.sd && (
                      <div dir="rtl" lang="sd" style={{ color: "var(--lj-muted)" }}>
                        {activeTr.sd}
                      </div>
                    )}
                  </div>
                )}
                {showGrammar && activeGrammar && (
                  <div
                    className="mt-2 space-y-1.5 rounded-lg border p-2.5 text-left text-xs"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-bg)",
                      color: "var(--lj-text)",
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                        style={{
                          background: "var(--lj-inset)",
                          color: "var(--lj-accent)",
                          border: "1px solid var(--lj-border)",
                        }}
                      >
                        {activeGrammar.politeness}
                      </span>
                      <span style={{ color: "var(--lj-muted)" }}>
                        {activeGrammar.politenessNote}
                      </span>
                    </div>
                    {activeGrammar.items.length > 0 ? (
                      <div className="space-y-1">
                        {activeGrammar.items.map((g, gi) => (
                          <div key={gi} className="leading-snug">
                            <span className="font-[var(--font-jp)] font-semibold">
                              {g.form}
                            </span>
                            {g.standardForm && g.standardForm !== g.form && (
                              <span style={{ color: "var(--lj-muted)" }}>
                                {" → "}
                                <span className="font-[var(--font-jp)]">
                                  {g.standardForm}
                                </span>
                              </span>
                            )}
                            <span style={{ color: "var(--lj-muted)" }}> — </span>
                            <span>{g.meaningEn}</span>
                            <span style={{ color: "var(--lj-muted)" }}>
                              {" "}({g.meaningUr})
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: "var(--lj-muted)" }}>{activeGrammar.summary}</div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="mx-auto max-w-xl space-y-2.5">
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.05}
                value={Math.min(currentTime, duration || 0)}
                onChange={(e) => handleSeek(Number(e.target.value))}
                aria-label="Seek audio"
                className="h-1.5 w-full cursor-pointer accent-red-600"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="cursor-pointer rounded-full bg-red-600 p-2 text-white hover:opacity-90"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeek(currentTimeRef.current - 5)}
                    className="lj-tab-btn p-1.5"
                    aria-label="Back 5 seconds"
                    title="Back 5s"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeek(currentTimeRef.current + 5)}
                    className="lj-tab-btn p-1.5"
                    aria-label="Forward 5 seconds"
                    title="Forward 5s"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="lj-tab-btn p-1.5"
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    title={isMuted ? "Unmute (M)" : "Mute (M)"}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span className="font-[var(--font-mono)] tabular-nums" style={{ color: "var(--lj-muted)" }}>
                    {formatClock(currentTime)} / {formatClock(duration)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(Number(e.target.value))}
                    aria-label="Playback speed"
                    className="cursor-pointer rounded-lg border px-2 py-1 font-[var(--font-mono)] text-xs outline-none"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-text)",
                    }}
                  >
                    {SPEED_OPTIONS.map((rate) => (
                      <option key={rate} value={rate}>
                        {rate}×
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setLoopLine((v) => !v)}
                    className={`lj-tab-btn px-2 py-1 text-xs ${
                      loopLine ? "lj-tab-btn--active" : ""
                    }`}
                    title="Loop current subtitle line"
                  >
                    <Repeat className="h-3.5 w-3.5" />
                    <span>{loopLine ? "Loop ON" : "Loop"}</span>
                  </button>
                  {cues.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowSubtitles((v) => !v)}
                      className={`lj-tab-btn px-2.5 py-1 text-xs ${
                        showSubtitles ? "lj-tab-btn--active" : ""
                      }`}
                    >
                      <Captions className="h-3.5 w-3.5" />
                      <span>{showSubtitles ? "Hide Subtitles" : "Show Subtitles"}</span>
                    </button>
                  )}
                  {cues.length > 0 && (
                    <button
                      type="button"
                      disabled={autoJob?.mode === "translate"}
                      onClick={handleTranslationToggleClick}
                      className={`lj-tab-btn px-2.5 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-60 ${
                        hasAnyTranslation && showTranslation ? "lj-tab-btn--active" : ""
                      }`}
                    >
                      {autoJob?.mode === "translate" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Languages className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {autoJob?.mode === "translate"
                          ? "Translating..."
                          : hasAnyTranslation && showTranslation
                          ? "Hide Translation"
                          : "Show Translation"}
                      </span>
                    </button>
                  )}
                  {cues.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowGrammar((v) => !v)}
                      className={`lj-tab-btn px-2.5 py-1 text-xs ${
                        showGrammar ? "lj-tab-btn--active" : ""
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{showGrammar ? "Hide Grammar" : "Grammar"}</span>
                    </button>
                  )}
                </div>
              </div>
              {cues.length > 0 && (
                <div className="flex items-center justify-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setOffsetMs((v) => Math.max(-60000, v - 250))}
                    className="lj-tab-btn px-2 py-1"
                  >
                    −0.25s
                  </button>
                  <button
                    type="button"
                    onClick={() => setOffsetMs(0)}
                    className="lj-tab-btn px-2 py-1 font-[var(--font-mono)] tabular-nums"
                  >
                    Sync{" "}
                    {offsetMs === 0
                      ? "0s"
                      : `${offsetMs > 0 ? "+" : ""}${(offsetMs / 1000).toFixed(2)}s`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOffsetMs((v) => Math.min(60000, v + 250))}
                    className="lj-tab-btn px-2 py-1"
                  >
                    +0.25s
                  </button>
                  <button
                    type="button"
                    disabled={isAutoSyncing}
                    onClick={() => void runAutoSyncSubtitles()}
                    className="lj-tab-btn px-2 py-1 disabled:opacity-60"
                    title="Automatically align subtitles to video speech"
                  >
                    {isAutoSyncing ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3 w-3" />
                    )}
                    <span>{isAutoSyncing ? "Syncing..." : "Auto Sync"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 px-6 py-16 text-center transition-opacity hover:opacity-85"
            style={{ color: "var(--lj-muted)" }}
          >
            <Upload className="h-8 w-8" style={{ color: "var(--lj-accent)" }} />
            <div className="text-sm font-semibold" style={{ color: "var(--lj-text)" }}>
              {hydrating ? "Restoring saved files..." : "Upload a Video or Audio File"}
            </div>
            <div className="text-xs">
              Drop video &amp; .srt/.vtt subtitles here — everything stays saved until you remove it.
            </div>
          </button>
        )}
      </div>

      {/* Simple Subtitle Transcript List with Independent Show/Hide Subtitles & Translation Controls */}
      {cues.length > 0 && (
        <section
          aria-label="Subtitle lines"
          className="space-y-2.5 rounded-2xl border p-3.5 sm:p-4"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span style={{ color: "var(--lj-text)" }}>Subtitle Lines</span>
              <span
                className="font-[var(--font-mono)] tabular-nums"
                style={{ color: "var(--lj-muted)" }}
              >
                {cues.length} lines
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowSubtitles((v) => !v)}
                className={`lj-tab-btn px-2.5 py-1 text-xs ${
                  showSubtitles ? "lj-tab-btn--active" : ""
                }`}
              >
                <Captions className="h-3.5 w-3.5" />
                <span>{showSubtitles ? "Hide Subtitles" : "Show Subtitles"}</span>
              </button>

              {cues.length > 0 && (
                <button
                  type="button"
                  disabled={autoJob?.mode === "translate"}
                  onClick={handleTranslationToggleClick}
                  className={`lj-tab-btn px-2.5 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-60 ${
                    hasAnyTranslation && showTranslation ? "lj-tab-btn--active" : ""
                  }`}
                >
                  {autoJob?.mode === "translate" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Languages className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {autoJob?.mode === "translate"
                      ? "Translating..."
                      : hasAnyTranslation && showTranslation
                      ? "Hide Translation"
                      : "Show Translation"}
                  </span>
                </button>
              )}
              {cues.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowGrammar((v) => !v)}
                  className={`lj-tab-btn px-2.5 py-1 text-xs ${
                    showGrammar ? "lj-tab-btn--active" : ""
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{showGrammar ? "Hide Grammar" : "Grammar"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {visibleCues.map((cue, idx) => (
              <TranscriptRow
                key={`${cue.id}-${idx}`}
                cue={cue}
                index={idx}
                isActive={idx === activeCueIdx}
                showSubtitles={showSubtitles}
                showTranslation={showTranslation}
                showFurigana={showFurigana}
                explanationLang={explanationLang}
                onJump={handleJumpToCue}
                onWordTap={handleWordTap}
              />
            ))}
          </div>

          {cues.length > visibleLimit && (
            <button
              type="button"
              onClick={() => setVisibleLimit((n) => n + MAX_VISIBLE_LINES)}
              className="lj-tab-btn w-full justify-center py-2 text-xs"
            >
              Show more lines ({cues.length - visibleLimit} remaining)
            </button>
          )}
        </section>
      )}

      {/* Clean Upload Bar (Video, Subtitles, Translation — persisted until removed) */}
      <div
        className="space-y-3 rounded-2xl border p-3.5 sm:p-4"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--neu-surface-grad)",
          boxShadow: "var(--neu-raised-sm)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="lj-cta-btn px-3.5 py-2 text-xs whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{mediaName ? "Replace Video" : "Upload Video / Audio"}</span>
          </button>

          {mediaUrl && (
            <>
              <button
                type="button"
                disabled={Boolean(autoJob)}
                onClick={() => void handleAutoGenerateSubtitles(false)}
                className={`${
                  currentMediaCachedRecord ? "lj-tab-btn" : "lj-cta-btn"
                } px-3.5 py-2 text-xs whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60`}
                title={
                  currentMediaCachedRecord
                    ? "Saved subtitles found — loads instantly without regenerating"
                    : "Generate Japanese subtitles and translations"
                }
              >
                {autoJob?.mode === "subtitles" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : currentMediaCachedRecord ? (
                  <BookmarkCheck className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>
                  {autoJob?.mode === "subtitles"
                    ? "Generating..."
                    : currentMediaCachedRecord
                    ? "Load Saved Subtitles"
                    : "Auto Subtitles"}
                </span>
              </button>

              {currentMediaCachedRecord && (
                <button
                  type="button"
                  disabled={Boolean(autoJob)}
                  onClick={() => void handleAutoGenerateSubtitles(true)}
                  className="lj-tab-btn px-3 py-2 text-xs whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
                  title="Regenerate subtitles again and overwrite the saved copy"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Regenerate</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => subInputRef.current?.click()}
            className="lj-tab-btn px-3.5 py-2 text-xs whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{jpSubName ? "Replace Subtitles" : "Upload Subtitles (.srt/.vtt)"}</span>
          </button>

          <button
            type="button"
            onClick={() => trInputRef.current?.click()}
            className="lj-tab-btn px-3.5 py-2 text-xs whitespace-nowrap"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{trSubName ? "Replace Translation" : "Upload Translation (.srt/.vtt)"}</span>
          </button>
        </div>

        {/* Play any YouTube Video URL directly */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLoadYouTube(false);
          }}
          className="flex flex-wrap items-center gap-2 border-t pt-3"
          style={{ borderColor: "var(--lj-border)" }}
        >
          <div
            className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border px-3 py-1.5"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
            }}
          >
            <Link2
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--lj-muted)" }}
            />
            <input
              type="text"
              inputMode="url"
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              placeholder="Paste YouTube video URL (youtube.com/watch?v=... or youtu.be/...)"
              aria-label="YouTube video URL"
              className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
              style={{ color: "var(--lj-text)" }}
            />
          </div>
          <button
            type="submit"
            disabled={ytLoading || !ytInput.trim()}
            className="lj-tab-btn px-3.5 py-2 text-xs whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Play YouTube</span>
          </button>
          <button
            type="button"
            disabled={ytLoading || !ytInput.trim()}
            onClick={() => void handleLoadYouTube(true)}
            className="lj-cta-btn px-3.5 py-2 text-xs whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-55"
          >
            {ytLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{ytLoading ? "Loading..." : "Play + Subtitles"}</span>
          </button>
        </form>

        {autoJob && (
          <div
            className="space-y-2 rounded-xl border px-3 py-2.5 text-xs"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
              color: "var(--lj-text)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Loader2
                  className="h-3.5 w-3.5 shrink-0 animate-spin"
                  style={{ color: "var(--lj-accent)" }}
                />
                <span className="truncate font-medium">{autoJob.message}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className="font-[var(--font-mono)] tabular-nums"
                  style={{ color: "var(--lj-muted)" }}
                >
                  {autoJob.progress}%
                </span>
                <button
                  type="button"
                  onClick={handleCancelAutoJob}
                  className="cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium hover:opacity-80"
                  style={{
                    borderColor: "var(--lj-border)",
                    color: "var(--lj-muted)",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ background: "var(--lj-border)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${autoJob.progress}%`,
                  background: "var(--lj-accent)",
                }}
              />
            </div>
          </div>
        )}

        {(ytVideo || mediaName || jpSubName || trSubName) && (
          <div className="flex flex-wrap items-center gap-2">
            {ytVideo && (
              <div
                className="flex max-w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-text)",
                }}
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--lj-accent)" }} />
                <span className="max-w-[220px] truncate font-medium">
                  {ytVideo.title}
                </span>
                <button
                  type="button"
                  onClick={handleRemoveYouTube}
                  aria-label="Remove YouTube video"
                  title="Remove YouTube video"
                  className="ml-0.5 cursor-pointer rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {mediaName && (
              <div
                className="flex max-w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-text)",
                }}
              >
                <Film className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--lj-accent)" }} />
                <span className="max-w-[200px] truncate font-medium">{mediaName}</span>
                {mediaSize > 0 && (
                  <span className="shrink-0 opacity-65">{formatBytes(mediaSize)}</span>
                )}
                <button
                  type="button"
                  onClick={() => void handleRemoveVideo()}
                  aria-label="Remove uploaded video"
                  title="Remove video"
                  className="ml-0.5 cursor-pointer rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {jpSubName && (
              <div
                className="flex max-w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-text)",
                }}
              >
                <FileText className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--lj-accent)" }} />
                <span className="max-w-[200px] truncate font-medium">{jpSubName}</span>
                <span className="shrink-0 opacity-65">{cues.length} lines</span>
                <button
                  type="button"
                  onClick={() => void handleRemoveJpSubs()}
                  aria-label="Remove uploaded subtitles"
                  title="Remove subtitles"
                  className="ml-0.5 cursor-pointer rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {trSubName && (
              <div
                className="flex max-w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-text)",
                }}
              >
                <Languages className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--lj-accent)" }} />
                <span className="max-w-[200px] truncate font-medium">{trSubName}</span>
                <button
                  type="button"
                  onClick={() => void handleRemoveTranslation()}
                  aria-label="Remove uploaded translation"
                  title="Remove translation"
                  className="ml-0.5 cursor-pointer rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {savedSubLibrary.length > 0 && (
          <div
            className="space-y-2 border-t pt-3"
            style={{ borderColor: "var(--lj-border)" }}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 font-semibold"
                style={{ color: "var(--lj-text)" }}
              >
                <BookmarkCheck
                  className="h-3.5 w-3.5"
                  style={{ color: "var(--lj-accent)" }}
                />
                Saved Subtitles
              </span>
              <span
                className="font-[var(--font-mono)] text-[11px] tabular-nums"
                style={{ color: "var(--lj-muted)" }}
              >
                {savedSubLibrary.length} saved
              </span>
            </div>

            <div className="flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-0.5">
              {savedSubLibrary.map((rec) => {
                const isActiveRec =
                  (ytVideo &&
                    rec.kind === "youtube" &&
                    rec.videoId === ytVideo.videoId) ||
                  (!ytVideo &&
                    currentMediaCacheKey &&
                    rec.cacheKey === currentMediaCacheKey);
                const isRenaming = renamingCacheKey === rec.cacheKey;
                const sourceLabel =
                  rec.source === "auto-ai"
                    ? "AI"
                    : rec.source === "youtube"
                    ? "YouTube"
                    : "File";
                return (
                  <div
                    key={rec.cacheKey}
                    className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
                    style={{
                      borderColor: isActiveRec
                        ? "var(--lj-accent)"
                        : "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-text)",
                    }}
                  >
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleConfirmRenameSavedSub(rec);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-1.5"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") {
                              e.preventDefault();
                              handleCancelRenameSavedSub();
                            }
                          }}
                          placeholder="Subtitle name"
                          aria-label="Rename saved subtitles"
                          className="min-w-0 flex-1 rounded-lg border px-2 py-1 text-xs outline-none"
                          style={{
                            borderColor: "var(--lj-accent)",
                            background: "var(--lj-bg)",
                            color: "var(--lj-text)",
                          }}
                        />
                        <button
                          type="submit"
                          aria-label="Save name"
                          title="Save name"
                          className="shrink-0 cursor-pointer rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                          style={{ color: "var(--lj-accent)" }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelRenameSavedSub}
                          aria-label="Cancel rename"
                          title="Cancel"
                          className="shrink-0 cursor-pointer rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleLoadSavedSubRecord(rec)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left hover:opacity-80"
                          title="Load these saved subtitles"
                        >
                          {rec.kind === "youtube" ? (
                            <Link2
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: "var(--lj-accent)" }}
                            />
                          ) : (
                            <Film
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: "var(--lj-accent)" }}
                            />
                          )}
                          <span className="truncate font-medium">{rec.label}</span>
                          <span
                            className="shrink-0 font-[var(--font-mono)] text-[10px] tabular-nums"
                            style={{ color: "var(--lj-muted)" }}
                          >
                            {rec.jpCues.length} lines · {sourceLabel}
                          </span>
                        </button>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => handleStartRenameSavedSub(rec)}
                            aria-label={`Rename saved subtitles for ${rec.label}`}
                            title="Rename"
                            className="cursor-pointer rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                            style={{ color: "var(--lj-muted)" }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadSavedSubRecord(rec)}
                            aria-label={`Download subtitles for ${rec.label}`}
                            title="Download .srt to device"
                            className="cursor-pointer rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                            style={{ color: "var(--lj-muted)" }}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteSavedSubRecord(rec)}
                            aria-label={`Delete saved subtitles for ${rec.label}`}
                            title="Delete saved subtitles"
                            className="cursor-pointer rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                            style={{ color: "var(--lj-muted)" }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {notice && (
          <div
            className={`text-xs font-medium ${
              notice.kind === "error"
                ? "text-rose-600 dark:text-rose-300"
                : "text-[var(--lj-accent)]"
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* Clean on-demand word meaning popup */}
      <DokkaiWordPopover
        token={tappedWord?.token || null}
        anchorRect={tappedWord?.anchorRect || null}
        showFurigana={showFurigana}
        showRomaji={showRomaji}
        explanationLang={explanationLang}
        isSavedInDict={Boolean(
          tappedWord?.token &&
            (savedDictWordSet.has(tappedWord.token.surface) ||
              Boolean(
                tappedWord.token.entry?.word &&
                  savedDictWordSet.has(tappedWord.token.entry.word)
              ))
        )}
        onClose={() => setTappedWord(null)}
        onToggleSave={handleToggleSaveWord}
        onOpenAddCustom={() => {}}
        onOpenFullWord={() => {}}
        onOpenKanji={() => {}}
        portalContainer={isFullscreen ? stageRef.current : undefined}
        simpleMeaningOnly
      />
    </div>
  );
}
