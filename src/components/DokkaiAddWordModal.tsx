import { Globe, Loader2, Plus, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  kanaToRomaji,
  lookupBuiltInWord,
  searchBuiltInDictionary,
  type PassageDictEntry,
} from "../data/dokkaiDictionary";
import type { PersonalDictWord } from "../utils/dokkaiStorage";
import { lookupWordOnline } from "../utils/onlineDictionaryLookup";
import { speakJapanese, stripFuriganaBrackets } from "../utils/speech";
import { SpeakerGlyph } from "./SpeakerGlyph";

interface DokkaiAddWordModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (wordData: {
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
  }) => void;
  initialWord?: string;
  initialReading?: string;
  editingEntry?: PersonalDictWord | null;
  sourceStoryId?: string;
  sourceStoryTitle?: string;
  existingWordsSet: Set<string>;
}

export function DokkaiAddWordModal({
  open,
  onClose,
  onSave,
  initialWord = "",
  initialReading = "",
  editingEntry = null,
  sourceStoryId,
  sourceStoryTitle,
  existingWordsSet,
}: DokkaiAddWordModalProps) {
  const [word, setWord] = useState("");
  const [reading, setReading] = useState("");
  const [romaji, setRomaji] = useState("");
  const [meaning, setMeaning] = useState("");
  const [meaningUrRo, setMeaningUrRo] = useState("");
  const [urduMeaning, setUrduMeaning] = useState("");
  const [sindhiMeaning, setSindhiMeaning] = useState("");
  const [note, setNote] = useState("");
  const [showMoreFields, setShowMoreFields] = useState(false);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [error, setError] = useState("");
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editingEntry) {
      setWord(editingEntry.word);
      setReading(editingEntry.reading);
      setRomaji(editingEntry.romaji);
      setMeaning(editingEntry.meaning);
      setMeaningUrRo(editingEntry.meaningUrRo || "");
      setUrduMeaning(editingEntry.urduMeaning || "");
      setSindhiMeaning(editingEntry.sindhiMeaning || "");
      setNote(editingEntry.note || "");
      setShowMoreFields(
        Boolean(
          editingEntry.urduMeaning ||
            editingEntry.sindhiMeaning ||
            editingEntry.meaningUrRo ||
            editingEntry.romaji
        )
      );
      return;
    }

    const cleanInit = stripFuriganaBrackets(initialWord).trim();
    const matched = cleanInit ? lookupBuiltInWord(cleanInit) : null;
    if (matched) {
      setWord(matched.word);
      setReading(matched.reading);
      setRomaji(matched.romaji);
      setMeaning(matched.meaning);
      setMeaningUrRo(matched.meaningUrRo || "");
      setUrduMeaning(matched.urduMeaning || "");
      setSindhiMeaning(matched.sindhiMeaning || "");
      setNote("");
      setShowMoreFields(
        Boolean(matched.urduMeaning || matched.sindhiMeaning || matched.meaningUrRo)
      );
    } else {
      setWord(cleanInit);
      setReading(initialReading.trim());
      setRomaji("");
      setMeaning("");
      setMeaningUrRo("");
      setUrduMeaning("");
      setSindhiMeaning("");
      setNote("");
      setShowMoreFields(false);
    }
  }, [open, editingEntry, initialWord, initialReading]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const suggestions = useMemo(() => {
    if (editingEntry) return [];
    const q = word.trim();
    if (!q) return [];
    return searchBuiltInDictionary(q, 6);
  }, [word, editingEntry]);

  const exactMatch = useMemo(() => {
    if (editingEntry) return null;
    return lookupBuiltInWord(word);
  }, [word, editingEntry]);

  const applySuggestion = (entry: PassageDictEntry) => {
    setWord(entry.word);
    setReading(entry.reading);
    setRomaji(entry.romaji);
    setMeaning(entry.meaning);
    setMeaningUrRo(entry.meaningUrRo || "");
    setUrduMeaning(entry.urduMeaning || "");
    setSindhiMeaning(entry.sindhiMeaning || "");
    setError("");
    if (entry.urduMeaning || entry.sindhiMeaning || entry.meaningUrRo) {
      setShowMoreFields(true);
    }
  };

  const handleOnlineAutoFill = async () => {
    const clean = stripFuriganaBrackets(word).trim();
    if (!clean || onlineLoading) return;
    setOnlineLoading(true);
    setError("");
    const hasJp = /[\u3040-\u309f\u30a0-\u30ff\u3400-\u4dbf\u4e00-\u9faf\u3005]/.test(clean);
    const res = await lookupWordOnline(clean, {
      includeUrdu: true,
      includeSindhi: true,
      forceRetry: true,
      fallbackReading: hasJp ? reading.trim() || undefined : undefined,
    });
    setOnlineLoading(false);
    if (!res) {
      const isOffline =
        typeof navigator !== "undefined" && navigator.onLine === false;
      setError(
        isOffline
          ? "You appear to be offline — connect to the internet or enter your own meaning below."
          : "Could not find that word online. You can enter your own meaning below."
      );
      return;
    }
    if (!hasJp && res.entry.word && res.entry.word !== clean) {
      setWord(res.entry.word);
    }
    setReading(res.entry.reading || reading);
    setRomaji(res.entry.romaji || romaji);
    setMeaning(res.entry.meaning || meaning);
    if (res.entry.urduMeaning) setUrduMeaning(res.entry.urduMeaning);
    if (res.entry.sindhiMeaning) setSindhiMeaning(res.entry.sindhiMeaning);
    if (res.entry.urduMeaning || res.entry.sindhiMeaning || res.entry.romaji) {
      setShowMoreFields(true);
    }
  };

  if (!open || typeof document === "undefined") return null;

  const cleanWordTrimmed = stripFuriganaBrackets(word).trim();
  const autoRomajiPreview =
    romaji.trim() || kanaToRomaji(reading.trim() || cleanWordTrimmed);
  const alreadySaved =
    !editingEntry && cleanWordTrimmed.length > 0 && existingWordsSet.has(cleanWordTrimmed);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cleanWordTrimmed) {
      setError("Please enter a Japanese word.");
      return;
    }
    const finalMeaning = meaning.trim() || exactMatch?.meaning || "";
    if (!finalMeaning) {
      setError("Please enter the English meaning for this word.");
      return;
    }
    const finalReading = reading.trim() || exactMatch?.reading || cleanWordTrimmed;
    const finalRomaji = romaji.trim() || kanaToRomaji(finalReading);

    onSave({
      id: editingEntry?.id,
      word: cleanWordTrimmed,
      reading: finalReading,
      romaji: finalRomaji,
      meaning: finalMeaning,
      meaningUrRo: meaningUrRo.trim() || exactMatch?.meaningUrRo || undefined,
      urduMeaning: urduMeaning.trim() || exactMatch?.urduMeaning || undefined,
      sindhiMeaning: sindhiMeaning.trim() || exactMatch?.sindhiMeaning || undefined,
      note: note.trim() || undefined,
      sourceStoryId: editingEntry ? editingEntry.sourceStoryId : sourceStoryId,
      sourceStoryTitle: editingEntry ? editingEntry.sourceStoryTitle : sourceStoryTitle,
    });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ background: "rgba(6, 8, 18, 0.72)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={editingEntry ? "Edit Dictionary Word" : "Add Word to Dictionary"}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border p-5 sm:p-6 space-y-4"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--lj-surface)",
          color: "var(--lj-text)",
          boxShadow: "var(--neu-raised-sm)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b pb-3.5"
          style={{ borderColor: "var(--lj-border)" }}
        >
          <div>
            <div
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-accent)" }}
            >
              {editingEntry ? "Edit Saved Word · 単語を編集" : "Personal Dictionary · 単語を追加"}
            </div>
            <h3 className="mt-0.5 text-lg font-bold">
              {editingEntry ? `Edit「${editingEntry.word}」` : "Add Any Word to Dictionary"}
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: "var(--lj-muted)" }}>
              Type a Japanese word or search Core 2000 / English to auto-fill, or enter your own custom word.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="lj-tab-btn shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Japanese Word + Audio Preview */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="dict-word-input"
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Japanese Word (単語) *
              </label>
              <div className="flex items-center gap-1.5">
                {cleanWordTrimmed && (
                  <button
                    type="button"
                    disabled={onlineLoading}
                    onClick={handleOnlineAutoFill}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold disabled:opacity-60"
                    style={{
                      background: "var(--lj-inset)",
                      color: "var(--lj-accent)",
                      border: "1px solid var(--lj-border)",
                    }}
                  >
                    {onlineLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Globe className="h-3 w-3" />
                    )}
                    <span>{onlineLoading ? "Fetching..." : "Auto-Fill Online"}</span>
                  </button>
                )}
                {cleanWordTrimmed && (
                  <button
                    type="button"
                    onClick={() => speakJapanese(cleanWordTrimmed)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      background: "var(--lj-inset)",
                      color: "var(--lj-accent)",
                      border: "1px solid var(--lj-border)",
                    }}
                  >
                    <SpeakerGlyph className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                )}
              </div>
            </div>
            <div
              className="flex items-center gap-2 rounded-xl border px-3 py-2"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: "var(--lj-muted)" }} />
              <input
                id="dict-word-input"
                type="text"
                autoFocus
                value={word}
                onChange={(e) => {
                  setWord(e.target.value);
                  setError("");
                }}
                placeholder="e.g. 約束, 新幹線, 食べる, or search English..."
                className="w-full bg-transparent font-[var(--font-jp)] text-sm font-semibold outline-none"
                style={{ color: "var(--lj-text)" }}
              />
            </div>

            {alreadySaved && (
              <p className="mt-1.5 text-xs font-medium text-amber-500">
                「{cleanWordTrimmed}」is already in your dictionary — saving will update it.
              </p>
            )}

            {/* Quick-fill suggestions */}
            {!editingEntry && suggestions.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <div
                  className="flex items-center gap-1 text-[11px] font-semibold"
                  style={{ color: "var(--lj-accent)" }}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Quick-fill from Built-in Dictionary (click to fill):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((s) => (
                    <button
                      key={`${s.word}-${s.reading}`}
                      type="button"
                      onClick={() => applySuggestion(s)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors hover:opacity-90"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-inset)",
                        color: "var(--lj-text)",
                      }}
                    >
                      <span className="font-[var(--font-jp)] font-bold">{s.word}</span>
                      {s.reading !== s.word && (
                        <span style={{ color: "var(--lj-muted)" }}>({s.reading})</span>
                      )}
                      <span style={{ color: "var(--lj-accent)" }}>— {s.meaning}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reading & Meaning */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="dict-reading-input"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Reading (読み方 · Kana)
              </label>
              <input
                id="dict-reading-input"
                type="text"
                value={reading}
                onChange={(e) => setReading(e.target.value)}
                placeholder="e.g. やくそく"
                className="w-full rounded-xl border px-3 py-2 font-[var(--font-jp)] text-sm outline-none"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-text)",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="dict-meaning-input"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                English Meaning *
              </label>
              <input
                id="dict-meaning-input"
                type="text"
                value={meaning}
                onChange={(e) => {
                  setMeaning(e.target.value);
                  setError("");
                }}
                placeholder="e.g. promise / appointment"
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-text)",
                }}
              />
            </div>
          </div>

          {/* Memory Note */}
          <div>
            <label
              htmlFor="dict-note-input"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-muted)" }}
            >
              Personal Memory Note / Example (Optional)
            </label>
            <textarea
              id="dict-note-input"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write a hint, example sentence, or reminder so you remember this word..."
              className="w-full resize-none rounded-xl border px-3 py-2 text-xs leading-relaxed outline-none"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
                color: "var(--lj-text)",
              }}
            />
          </div>

          {/* Toggle Extra Translation Fields */}
          <div>
            <button
              type="button"
              onClick={() => setShowMoreFields((v) => !v)}
              className="cursor-pointer text-xs font-semibold underline-offset-2 hover:underline"
              style={{ color: "var(--lj-accent)" }}
            >
              {showMoreFields
                ? "Hide Romaji / Urdu / Sindhi fields"
                : "+ Add Romaji, Urdu, or Sindhi meanings"}
            </button>

            {showMoreFields && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="dict-romaji-input"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Romaji
                  </label>
                  <input
                    id="dict-romaji-input"
                    type="text"
                    value={romaji}
                    onChange={(e) => setRomaji(e.target.value)}
                    placeholder={autoRomajiPreview || "Auto from reading"}
                    className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-text)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="dict-urro-input"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Urdu Romanji
                  </label>
                  <input
                    id="dict-urro-input"
                    type="text"
                    value={meaningUrRo}
                    onChange={(e) => setMeaningUrRo(e.target.value)}
                    placeholder="e.g. waada"
                    className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-text)",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="dict-urdu-input"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Urdu · اردو
                  </label>
                  <input
                    id="dict-urdu-input"
                    dir="rtl"
                    lang="ur"
                    type="text"
                    value={urduMeaning}
                    onChange={(e) => setUrduMeaning(e.target.value)}
                    placeholder="اردو معنی"
                    className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-text)",
                      fontFamily: "'Noto Naskh Arabic', sans-serif",
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="dict-sindhi-input"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Sindhi · سنڌي
                  </label>
                  <input
                    id="dict-sindhi-input"
                    dir="rtl"
                    lang="sd"
                    type="text"
                    value={sindhiMeaning}
                    onChange={(e) => setSindhiMeaning(e.target.value)}
                    placeholder="سنڌي معنيٰ"
                    className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                      color: "var(--lj-text)",
                      fontFamily: "'Noto Naskh Arabic', sans-serif",
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: "rgba(244, 63, 94, 0.45)",
                background: "rgba(244, 63, 94, 0.12)",
                color: "#E11D48",
              }}
            >
              {error}
            </div>
          )}

          {/* Footer Buttons */}
          <div
            className="flex flex-wrap items-center justify-end gap-2.5 border-t pt-3.5"
            style={{ borderColor: "var(--lj-border)" }}
          >
            <button type="button" onClick={onClose} className="lj-tab-btn">
              Cancel
            </button>
            <button type="submit" className="lj-cta-btn">
              <Plus className="h-3.5 w-3.5" />
              <span>
                {editingEntry
                  ? "Save Changes"
                  : alreadySaved
                  ? "Update in Dictionary"
                  : "Add to Dictionary"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
