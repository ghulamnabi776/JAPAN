import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Plus,
  X,
} from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { PassageDictEntry } from "../data/dokkaiDictionary";
import type { SentenceWordToken } from "../data/dokkaiTokenizer";
import type { ExplanationLang } from "../types/grammar";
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
  portalContainer?: HTMLElement | null;
}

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
  portalContainer,
}: DokkaiWordPopoverProps) {
  useEffect(() => {
    if (!token) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [token, onClose]);

  if (!token || typeof document === "undefined") return null;

  const entry: PassageDictEntry = token.entry || {
    word: token.surface,
    reading: token.reading,
    romaji: token.romaji,
    meaning: "",
    scriptType: "Hiragana",
    kanjiDetails: [],
  };

  const hasMeaning = Boolean(entry.meaning && entry.meaning.trim().length > 0);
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
        background: "rgba(6, 8, 18, 0.56)",
        backdropFilter: "blur(5px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Word details for ${entry.word}`}
        className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-2xl border p-5 shadow-2xl space-y-3.5"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--lj-surface)",
          color: "var(--lj-text)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
          animation: "modalPop 0.16s ease-out both",
        }}
      >
        {/* Top Row: Word + Reading + Close */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              {token.partOfSpeech && (
                <span
                  className="rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                    color: "var(--lj-accent)",
                  }}
                >
                  {token.partOfSpeech}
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
                  In My Dictionary ✓
                </span>
              )}
            </div>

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

            {token.matchedBaseWord && (
              <div
                className="mt-1 text-[11px] font-medium"
                style={{ color: "var(--lj-muted)" }}
              >
                Dictionary form:{" "}
                <strong
                  className="font-[var(--font-jp)]"
                  style={{ color: "var(--lj-text)" }}
                >
                  {token.matchedBaseWord}
                </strong>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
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
          {hasMeaning ? (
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
            <div className="text-xs" style={{ color: "var(--lj-muted)" }}>
              No built-in translation for this word yet — check the Kanji breakdown below or add your own meaning to My Dictionary.
            </div>
          )}
        </div>

        {savedNote && (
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
        {entry.kanjiDetails.length > 0 && (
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
          {hasMeaning ? (
            <button
              type="button"
              onClick={() => onToggleSave(entry)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors"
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
                <BookmarkCheck className="h-3.5 w-3.5" />
              ) : (
                <BookmarkPlus className="h-3.5 w-3.5" />
              )}
              <span>{isSavedInDict ? "Saved ✓" : "Save Word"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAddCustom(entry.word, entry.reading)}
              className="lj-cta-btn text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add to Dictionary</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenFullWord(entry)}
            className="lj-tab-btn text-xs"
          >
            <span>Full Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>,
    portalContainer || document.body
  );
}
