import {
  ArrowRight,
  Check,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PassageDictEntry } from "../data/dokkaiDictionary";
import type { SentenceWordToken } from "../data/dokkaiTokenizer";
import type { ExplanationLang } from "../types/grammar";
import {
  lookupWordOnline,
  type OnlineLookupResult,
} from "../utils/onlineDictionaryLookup";
import { speakJapanese } from "../utils/speech";
import { SpeakerGlyph } from "./SpeakerGlyph";

export interface PopoverAnchorRect {
  top: number;
  left: number;
  bottom: number;
  width: number;
}

interface DokkaiWordPopoverProps {
  token: SentenceWordToken | null;
  anchorRect?: PopoverAnchorRect | null;
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  isSavedInDict: boolean;
  savedNote?: string;
  onClose: () => void;
  onToggleSave: (entry: PassageDictEntry) => void;
  onOpenAddCustom: (word: string, reading: string) => void;
  onOpenFullWord: (entry: PassageDictEntry) => void;
  onOpenKanji: (kanjiChar: string) => void;
  onOnlineWordResolved?: () => void;
  portalContainer?: HTMLElement | null;
  simpleMeaningOnly?: boolean;
}

const IDLE_ONLINE_LOOKUP = {
  word: "",
  loading: false,
  failed: false,
  result: null as OnlineLookupResult | null,
};

export function DokkaiWordPopover({
  token,
  showFurigana,
  showRomaji,
  explanationLang,
  isSavedInDict,
  savedNote,
  onClose,
  onToggleSave,
  onOpenAddCustom,
  onOpenFullWord,
  onOpenKanji,
  onOnlineWordResolved,
  portalContainer,
  simpleMeaningOnly = false,
}: DokkaiWordPopoverProps) {
  const [onlineLookup, setOnlineLookup] = useState<{
    word: string;
    loading: boolean;
    failed: boolean;
    result: OnlineLookupResult | null;
  }>(IDLE_ONLINE_LOOKUP);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const onOnlineWordResolvedRef = useRef(onOnlineWordResolved);
  onOnlineWordResolvedRef.current = onOnlineWordResolved;

  const hasToken = Boolean(token);
  const tokenWord = token?.entry?.word || token?.surface || "";
  const tokenReading = token?.reading || token?.entry?.reading || "";
  const tokenBuiltInMeaning = (token?.entry?.meaning || "").trim();
  const activeTokenWordRef = useRef(tokenWord);
  activeTokenWordRef.current = tokenWord;

  useEffect(() => {
    if (!hasToken) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [hasToken]);

  useEffect(() => {
    if (!hasToken || !tokenWord || tokenBuiltInMeaning) {
      setOnlineLookup((prev) =>
        !prev.word && !prev.loading && !prev.failed && prev.result === null
          ? prev
          : IDLE_ONLINE_LOOKUP
      );
      return undefined;
    }

    let cancelled = false;
    setOnlineLookup({
      word: tokenWord,
      loading: true,
      failed: false,
      result: null,
    });

    lookupWordOnline(tokenWord, {
      includeUrdu: explanationLang === "all" || explanationLang === "ur",
      includeSindhi: explanationLang === "all" || explanationLang === "sd",
      fallbackReading: tokenReading || undefined,
    })
      .then((res) => {
        if (cancelled) return;
        if (res) {
          setOnlineLookup({
            word: tokenWord,
            loading: false,
            failed: false,
            result: res,
          });
          if (!res.fromCache) {
            onOnlineWordResolvedRef.current?.();
          }
        } else {
          setOnlineLookup({
            word: tokenWord,
            loading: false,
            failed: true,
            result: null,
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setOnlineLookup({
          word: tokenWord,
          loading: false,
          failed: true,
          result: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [hasToken, tokenWord, tokenReading, tokenBuiltInMeaning, explanationLang]);

  const handleRetryOnlineLookup = () => {
    const reqWord = tokenWord;
    if (!reqWord) return;
    setOnlineLookup({ word: reqWord, loading: true, failed: false, result: null });
    lookupWordOnline(reqWord, {
      includeUrdu: explanationLang === "all" || explanationLang === "ur",
      includeSindhi: explanationLang === "all" || explanationLang === "sd",
      fallbackReading: tokenReading || undefined,
      forceRetry: true,
    })
      .then((res) => {
        if (activeTokenWordRef.current !== reqWord) return;
        if (res) {
          setOnlineLookup({ word: reqWord, loading: false, failed: false, result: res });
          onOnlineWordResolvedRef.current?.();
        } else {
          setOnlineLookup({ word: reqWord, loading: false, failed: true, result: null });
        }
      })
      .catch(() => {
        if (activeTokenWordRef.current !== reqWord) return;
        setOnlineLookup({ word: reqWord, loading: false, failed: true, result: null });
      });
  };

  if (!token || typeof document === "undefined") return null;

  const baseEntry: PassageDictEntry = token.entry || {
    word: token.surface,
    reading: token.reading,
    romaji: token.romaji,
    meaning: "",
    scriptType: "Hiragana",
    kanjiDetails: [],
  };

  const resolvedOnline =
    onlineLookup.word === tokenWord ? onlineLookup.result : null;
  const entry: PassageDictEntry = resolvedOnline
    ? {
        ...baseEntry,
        ...resolvedOnline.entry,
        urduMeaning: resolvedOnline.entry.urduMeaning || baseEntry.urduMeaning,
        sindhiMeaning: resolvedOnline.entry.sindhiMeaning || baseEntry.sindhiMeaning,
        meaningUrRo: baseEntry.meaningUrRo || resolvedOnline.entry.meaningUrRo,
        kanjiDetails:
          resolvedOnline.entry.kanjiDetails.length > 0
            ? resolvedOnline.entry.kanjiDetails
            : baseEntry.kanjiDetails,
      }
    : baseEntry;
  const displayPos =
    resolvedOnline?.pos || token.partOfSpeech || undefined;
  const displayBaseWord =
    resolvedOnline?.baseWord || token.matchedBaseWord || undefined;

  const hasMeaning = Boolean(entry.meaning && entry.meaning.trim().length > 0);
  const isResolvingOnline =
    onlineLookup.word === tokenWord && onlineLookup.loading;
  const isOffline =
    typeof navigator !== "undefined" && navigator.onLine === false;
  const showUrdu =
    (explanationLang === "all" || explanationLang === "ur") &&
    Boolean(entry.urduMeaning);
  const showSindhi =
    (explanationLang === "all" || explanationLang === "sd") &&
    Boolean(entry.sindhiMeaning);

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{
        background: "rgba(6, 8, 18, 0.68)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Word details for ${entry.word}`}
        className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-2xl border p-5 shadow-xl space-y-3.5"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--lj-surface)",
          color: "var(--lj-text)",
          animation: "modalPop 0.12s ease-out both",
        }}
      >
        {/* Top Row: Word + Reading + Close */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {((!simpleMeaningOnly && (displayPos || resolvedOnline)) || isSavedInDict) && (
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                {!simpleMeaningOnly && displayPos && (
                  <span
                    className="rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-accent)",
                    }}
                  >
                    {displayPos}
                  </span>
                )}
                {!simpleMeaningOnly && resolvedOnline && (
                  <span
                    className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-muted)",
                    }}
                  >
                    <Globe className="h-2.5 w-2.5" />
                    {resolvedOnline.provider ? `Online · ${resolvedOnline.provider}` : "Online Dict"}
                  </span>
                )}
                {isSavedInDict && (
                  <span
                    className="rounded-md border px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      borderColor: "rgba(16, 185, 129, 0.45)",
                      background: "rgba(16, 185, 129, 0.14)",
                      color: "#059669",
                    }}
                  >
                    In Anki Dictionary ✓
                  </span>
                )}
              </div>
            )}

            <div className="font-[var(--font-jp)] text-2xl font-bold leading-snug">
              {showFurigana && entry.reading && entry.reading !== entry.word ? (
                <ruby>
                  {entry.word}
                  <rp>(</rp>
                  <rt
                    className="text-[11px] font-medium"
                    style={{ color: "var(--lj-accent)" }}
                  >
                    {entry.reading}
                  </rt>
                  <rp>)</rp>
                </ruby>
              ) : (
                entry.word
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
              {entry.reading && (
                <span
                  className="font-[var(--font-jp)] font-semibold"
                  style={{ color: "var(--lj-accent)" }}
                >
                  {entry.reading}
                </span>
              )}
              {showRomaji && entry.romaji && (
                <span className="italic" style={{ color: "var(--lj-muted)" }}>
                  {entry.romaji}
                </span>
              )}
            </div>

            {displayBaseWord && (
              <div
                className="mt-1 text-[11px] font-medium"
                style={{ color: "var(--lj-muted)" }}
              >
                Dictionary form:{" "}
                <strong
                  className="font-[var(--font-jp)]"
                  style={{ color: "var(--lj-text)" }}
                >
                  {displayBaseWord}
                </strong>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleSave(entry)}
              title={
                isSavedInDict
                  ? "Added to Dictionary (tap to remove)"
                  : "Add to Dictionary"
              }
              aria-label={
                isSavedInDict
                  ? `Added ${entry.word} to Dictionary`
                  : `Add ${entry.word} to Dictionary`
              }
              className="ns-mini-btn transition-all"
              style={
                isSavedInDict
                  ? {
                      borderColor: "#10B981",
                      background: "rgba(16, 185, 129, 0.18)",
                      color: "#059669",
                    }
                  : {
                      borderColor: "var(--lj-accent)",
                      color: "var(--lj-accent)",
                    }
              }
            >
              {isSavedInDict ? (
                <Check className="h-3.5 w-3.5 stroke-[2.6]" />
              ) : (
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => speakJapanese(entry.word, 0.72)}
              title="Speak slowly"
              aria-label={`Speak ${entry.word} slowly`}
              className="ns-mini-btn text-[10px] font-bold px-2 w-auto"
            >
              0.7×
            </button>
            <button
              type="button"
              onClick={() => speakJapanese(entry.word)}
              title="Pronounce word"
              aria-label={`Pronounce ${entry.word}`}
              className="ns-mini-btn"
            >
              <SpeakerGlyph className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close word popup"
              className="ns-mini-btn"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Meanings Box */}
        <div
          className="rounded-xl border p-3 space-y-1.5"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--lj-inset)",
          }}
        >
          {isResolvingOnline ? (
            <div
              className="flex items-center gap-2 text-xs font-medium py-0.5"
              style={{ color: "var(--lj-muted)" }}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" style={{ color: "var(--lj-accent)" }} />
              <span>Looking up meaning online...</span>
            </div>
          ) : hasMeaning ? (
            <>
              <div className="text-sm font-bold leading-snug">
                {entry.meaning}
              </div>
              {showUrdu && entry.urduMeaning && (
                <div
                  dir="rtl"
                  lang="ur"
                  className="text-xs font-semibold leading-relaxed"
                  style={{
                    color: "var(--lj-accent)",
                    fontFamily: "'Noto Naskh Arabic', sans-serif",
                  }}
                >
                  اردو: {entry.urduMeaning}
                </div>
              )}
              {showSindhi && entry.sindhiMeaning && (
                <div
                  dir="rtl"
                  lang="sd"
                  className="text-xs font-semibold leading-relaxed"
                  style={{
                    color: "var(--lj-text)",
                    fontFamily: "'Noto Naskh Arabic', sans-serif",
                  }}
                >
                  سنڌي: {entry.sindhiMeaning}
                </div>
              )}
              {entry.meaningUrRo && (
                <div
                  className="text-[11px]"
                  style={{ color: "var(--lj-muted)" }}
                >
                  Romanji: {entry.meaningUrRo}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2">
              <div className="text-xs" style={{ color: "var(--lj-muted)" }}>
                {isOffline
                  ? "You appear to be offline — connect to the internet to look up this word online."
                  : simpleMeaningOnly
                  ? "Meaning not found in built-in or online dictionary."
                  : "Meaning not found in built-in or online dictionary — check Kanji below or add your own meaning."}
              </div>
              <button
                type="button"
                onClick={handleRetryOnlineLookup}
                className="lj-tab-btn text-[11px] px-2.5 py-1 whitespace-nowrap"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry Online Lookup</span>
              </button>
            </div>
          )}
        </div>

        {!simpleMeaningOnly && savedNote && (
          <div
            className="rounded-xl border px-3 py-2 text-xs leading-relaxed"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
              color: "var(--lj-muted)",
            }}
          >
            <strong style={{ color: "var(--lj-accent)" }}>Note:</strong>{" "}
            {savedNote}
          </div>
        )}

        {/* Kanji Breakdown inside Popup */}
        {!simpleMeaningOnly && entry.kanjiDetails.length > 0 && (
          <div className="space-y-1.5">
            <div
              className="text-[10px] font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-muted)" }}
            >
              Kanji in This Word (tap for Kanji details)
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {entry.kanjiDetails.map((kd) => (
                <button
                  key={kd.kanji}
                  type="button"
                  onClick={() => onOpenKanji(kd.kanji)}
                  className="flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors hover:opacity-90"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-[var(--font-jp)] text-lg font-bold"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                      }}
                    >
                      {kd.kanji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">
                        {kd.englishMeaning}
                      </div>
                      <div
                        className="font-[var(--font-jp)] text-[11px] truncate"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        音: {kd.onyomi || "—"} · 訓: {kd.kunyomi || "—"}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--lj-accent)" }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5"
          style={{ borderColor: "var(--lj-border)" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(entry)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all"
              style={
                isSavedInDict
                  ? {
                      borderColor: "#10B981",
                      background: "rgba(16, 185, 129, 0.16)",
                      color: "#059669",
                    }
                  : {
                      borderColor: "var(--lj-accent)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-accent)",
                    }
              }
            >
              {isSavedInDict ? (
                <Check className="h-3.5 w-3.5 stroke-[2.6]" />
              ) : (
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              )}
              <span>
                {isSavedInDict ? "Added to Dictionary" : "Add to Dictionary"}
              </span>
            </button>

            {!simpleMeaningOnly && hasMeaning && !resolvedOnline && !isResolvingOnline && (
              <button
                type="button"
                onClick={handleRetryOnlineLookup}
                className="lj-tab-btn text-xs whitespace-nowrap"
                title="Fetch definition and translations from online dictionary"
              >
                <Globe className="h-3 w-3" />
                <span>Lookup Online</span>
              </button>
            )}

            {!simpleMeaningOnly && (!hasMeaning || isSavedInDict) && (
              <button
                type="button"
                onClick={() => onOpenAddCustom(entry.word, entry.reading)}
                className="lj-tab-btn text-xs whitespace-nowrap"
              >
                <span>Edit Meaning</span>
              </button>
            )}
          </div>

          {!simpleMeaningOnly && (
            <button
              type="button"
              onClick={() => onOpenFullWord(entry)}
              className="lj-tab-btn text-xs whitespace-nowrap"
            >
              <span>Full Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>,
    portalContainer || document.body
  );
}
