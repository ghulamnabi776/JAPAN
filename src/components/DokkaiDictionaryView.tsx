import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileUp,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  extractKanjiDetails,
  searchBuiltInDictionary,
  type PassageDictEntry,
} from "../data/dokkaiDictionary";
import type { ExplanationLang } from "../types/grammar";
import type { PersonalDictWord } from "../utils/dokkaiStorage";
import {
  lookupWordOnline,
  type OnlineLookupResult,
} from "../utils/onlineDictionaryLookup";
import { speakJapanese } from "../utils/speech";
import { SpeakerGlyph } from "./SpeakerGlyph";

type DictFilterMode = "ALL" | "LEARNING" | "REMEMBERED";
type DictSortMode = "NEWEST" | "OLDEST" | "ALPHA" | "LEARNING_FIRST";

interface DokkaiDictionaryViewProps {
  words: PersonalDictWord[];
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  onOpenAddModal: (prefillWord?: string) => void;
  onEditWord: (entry: PersonalDictWord) => void;
  onToggleRemembered: (id: string) => void;
  onDeleteWord: (id: string) => void;
  onOpenWordDetail: (entry: PersonalDictWord) => void;
  onOpenSourceStory: (storyId: string) => void;
  onQuickAddBuiltIn: (entry: PassageDictEntry) => void;
  onOpenImportModal?: () => void;
  dictionaryTitle?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DokkaiDictionaryView({
  words,
  showFurigana,
  showRomaji,
  explanationLang,
  onOpenAddModal,
  onEditWord,
  onToggleRemembered,
  onDeleteWord,
  onOpenWordDetail,
  onOpenSourceStory,
  onQuickAddBuiltIn,
  onOpenImportModal,
  dictionaryTitle = "My Dokkai Dictionary · マイ単語帳",
  emptyTitle = "Your Dokkai Dictionary is empty",
  emptyDescription = "Save words from any passage or add your own custom words to review and remember anytime.",
}: DokkaiDictionaryViewProps) {
  const [filterMode, setFilterMode] = useState<DictFilterMode>("ALL");
  const [sortMode, setSortMode] = useState<DictSortMode>("NEWEST");
  const [query, setQuery] = useState("");
  const [studyMode, setStudyMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [onlineSearch, setOnlineSearch] = useState<{
    query: string;
    loading: boolean;
    error: string;
    result: OnlineLookupResult | null;
  }>({ query: "", loading: false, error: "", result: null });
  const activeOnlineQueryRef = useRef("");

  const savedWordSet = useMemo(
    () => new Set(words.map((w) => w.word)),
    [words]
  );

  const stats = useMemo(() => {
    const remembered = words.filter((w) => w.remembered).length;
    return {
      total: words.length,
      remembered,
      learning: words.length - remembered,
    };
  }, [words]);

  const pctRemembered = stats.total
    ? Math.round((stats.remembered / stats.total) * 100)
    : 0;

  const filteredWords = useMemo(() => {
    const raw = query.trim();
    const q = raw.toLowerCase();

    const list = words.filter((w) => {
      if (filterMode === "LEARNING" && w.remembered) return false;
      if (filterMode === "REMEMBERED" && !w.remembered) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.reading.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        (w.meaningUrRo || "").toLowerCase().includes(q) ||
        (w.note || "").toLowerCase().includes(q) ||
        (w.sourceStoryTitle || "").toLowerCase().includes(q) ||
        (w.urduMeaning || "").includes(raw) ||
        (w.sindhiMeaning || "").includes(raw)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === "OLDEST") return a.addedAt - b.addedAt;
      if (sortMode === "ALPHA") return a.romaji.localeCompare(b.romaji);
      if (sortMode === "LEARNING_FIRST") {
        if (a.remembered !== b.remembered) return a.remembered ? 1 : -1;
        return b.addedAt - a.addedAt;
      }
      return b.addedAt - a.addedAt;
    });
  }, [words, filterMode, sortMode, query]);

  const builtInMatches = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return searchBuiltInDictionary(q, 6).filter((e) => !savedWordSet.has(e.word));
  }, [query, savedWordSet]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOnlineSearch = async (rawTerm?: string) => {
    const q = (rawTerm ?? query).trim();
    if (!q) return;
    activeOnlineQueryRef.current = q;
    setOnlineSearch({ query: q, loading: true, error: "", result: null });
    const res = await lookupWordOnline(q, {
      includeUrdu: true,
      includeSindhi: explanationLang === "all" || explanationLang === "sd",
      forceRetry: true,
    });
    if (activeOnlineQueryRef.current !== q) return;
    if (!res) {
      const isOffline =
        typeof navigator !== "undefined" && navigator.onLine === false;
      setOnlineSearch({
        query: q,
        loading: false,
        error: isOffline
          ? "You appear to be offline — connect to the internet to search online."
          : `No online dictionary match found for "${q}". You can still add it manually.`,
        result: null,
      });
      return;
    }
    setOnlineSearch({ query: q, loading: false, error: "", result: res });
  };

  return (
    <div className="space-y-5">
      {/* Dictionary Summary & Controls Card */}
      <div
        className="rounded-2xl border p-4 sm:p-5 space-y-4"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--neu-surface-grad)",
          boxShadow: "var(--neu-raised-sm)",
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-accent)" }}
            >
              {dictionaryTitle}
            </div>
            <h2 className="mt-0.5 text-lg font-bold sm:text-xl">
              Saved & Custom Words ({stats.total})
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--lj-muted)" }}>
              {emptyDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStudyMode((v) => !v);
                setRevealedIds({});
              }}
              className={`lj-tab-btn ${studyMode ? "lj-tab-btn--active" : ""}`}
              title="Hide meanings to test your memory"
            >
              {studyMode ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>{studyMode ? "Study Mode: Hidden" : "Recall Study Mode"}</span>
            </button>

            {onOpenImportModal && (
              <button
                type="button"
                onClick={onOpenImportModal}
                className="lj-tab-btn whitespace-nowrap"
                title="Bulk import CSV, TSV, JSON, or word list"
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>Import List</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenAddModal()}
              className="lj-cta-btn whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Any Word</span>
            </button>
          </div>
        </div>

        {/* Filter Tabs + Search + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="lj-tab-row">
            {(
              [
                ["ALL", `All Words (${stats.total})`],
                ["LEARNING", `Need Practice (${stats.learning})`],
                ["REMEMBERED", `Remembered ✓ (${stats.remembered})`],
              ] as Array<[DictFilterMode, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterMode(id)}
                className={`lj-tab-btn ${filterMode === id ? "lj-tab-btn--active" : ""}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div
              className="relative flex flex-1 items-center sm:w-64 rounded-xl border px-3 py-2"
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
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (!val.trim() || (onlineSearch.query && val.trim() !== onlineSearch.query)) {
                    activeOnlineQueryRef.current = "";
                    setOnlineSearch({ query: "", loading: false, error: "", result: null });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) {
                    e.preventDefault();
                    void handleOnlineSearch();
                  }
                }}
                placeholder="Search saved, built-in, or online..."
                aria-label="Search personal dictionary"
                className="w-full bg-transparent text-xs outline-none"
                style={{ color: "var(--lj-text)" }}
              />
            </div>

            {query.trim() && (
              <button
                type="button"
                disabled={onlineSearch.loading}
                onClick={() => void handleOnlineSearch()}
                className="lj-tab-btn whitespace-nowrap disabled:opacity-60"
                title="Look up this word in online Japanese dictionaries"
              >
                {onlineSearch.loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                <span>{onlineSearch.loading ? "Searching..." : "Search Online"}</span>
              </button>
            )}

            <select
              aria-label="Sort dictionary words"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as DictSortMode)}
              className="rounded-xl border px-3 py-2 text-xs font-semibold outline-none cursor-pointer"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
                color: "var(--lj-text)",
              }}
            >
              <option value="NEWEST">Newest First</option>
              <option value="OLDEST">Oldest First</option>
              <option value="LEARNING_FIRST">Practice First</option>
              <option value="ALPHA">A–Z (Romaji)</option>
            </select>
          </div>
        </div>

        {/* Memory Progress Bar */}
        {stats.total > 0 && (
          <div className="space-y-1.5">
            <div className="ns-progress-track">
              <div
                className="ns-progress-fill-blue"
                style={{ width: `${pctRemembered}%` }}
              />
            </div>
            <div
              className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium"
              style={{ color: "var(--lj-muted)" }}
            >
              <span>
                Showing {filteredWords.length} of {stats.total} dictionary words
              </span>
              <span className="tabular-nums">
                {stats.remembered} / {stats.total} Remembered ({pctRemembered}%)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Online Dictionary Lookup Result */}
      {query.trim() &&
        (onlineSearch.loading ||
          onlineSearch.result ||
          onlineSearch.error ||
          (filteredWords.length === 0 && builtInMatches.length === 0)) && (
          <div
            className="rounded-2xl border p-4 space-y-2.5"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-accent)" }}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>
                  Online Dictionary Lookup
                  {onlineSearch.result?.provider
                    ? ` · ${onlineSearch.result.provider}`
                    : ""}
                </span>
              </div>
              {!onlineSearch.loading && !onlineSearch.result && (
                <button
                  type="button"
                  onClick={() => void handleOnlineSearch()}
                  className="lj-cta-btn text-xs whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Lookup「{query.trim()}」Online</span>
                </button>
              )}
            </div>

            {onlineSearch.loading && (
              <div
                className="flex items-center gap-2 text-xs font-medium py-1"
                style={{ color: "var(--lj-muted)" }}
              >
                <Loader2
                  className="h-3.5 w-3.5 animate-spin shrink-0"
                  style={{ color: "var(--lj-accent)" }}
                />
                <span>Searching online dictionary for "{onlineSearch.query}"...</span>
              </div>
            )}

            {onlineSearch.error && (
              <p className="text-xs" style={{ color: "var(--lj-muted)" }}>
                {onlineSearch.error}
              </p>
            )}

            {onlineSearch.result && (() => {
              const resEntry = onlineSearch.result.entry;
              const isAlreadySaved = savedWordSet.has(resEntry.word);
              return (
                <div
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border px-3.5 py-3"
                  style={{
                    borderColor: isAlreadySaved
                      ? "rgba(16, 185, 129, 0.55)"
                      : "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-[var(--font-jp)] text-base font-bold">
                        {resEntry.word}
                      </span>
                      {resEntry.reading && resEntry.reading !== resEntry.word && (
                        <span
                          className="font-[var(--font-jp)] text-xs font-semibold"
                          style={{ color: "var(--lj-accent)" }}
                        >
                          ({resEntry.reading})
                        </span>
                      )}
                      {showRomaji && resEntry.romaji && (
                        <span className="text-xs italic" style={{ color: "var(--lj-muted)" }}>
                          {resEntry.romaji}
                        </span>
                      )}
                      {onlineSearch.result.pos && (
                        <span
                          className="rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase"
                          style={{
                            borderColor: "var(--lj-border)",
                            color: "var(--lj-accent)",
                          }}
                        >
                          {onlineSearch.result.pos}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold">{resEntry.meaning}</div>
                    {(explanationLang === "all" || explanationLang === "ur") &&
                      resEntry.urduMeaning && (
                        <div
                          dir="rtl"
                          lang="ur"
                          className="text-xs font-semibold"
                          style={{
                            color: "var(--lj-accent)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          اردو: {resEntry.urduMeaning}
                        </div>
                      )}
                    {(explanationLang === "all" || explanationLang === "sd") &&
                      resEntry.sindhiMeaning && (
                        <div
                          dir="rtl"
                          lang="sd"
                          className="text-xs font-semibold"
                          style={{
                            color: "var(--lj-muted)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          سنڌي: {resEntry.sindhiMeaning}
                        </div>
                      )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(resEntry.word)}
                      aria-label={`Pronounce ${resEntry.word}`}
                      title="Listen"
                      className="ns-mini-btn"
                    >
                      <SpeakerGlyph className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAddBuiltIn(resEntry)}
                      className="lj-tab-btn whitespace-nowrap"
                      style={
                        isAlreadySaved
                          ? {
                              borderColor: "#10B981",
                              color: "#059669",
                            }
                          : undefined
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{isAlreadySaved ? "Saved ✓" : "Save Word"}</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

      {/* Quick-Add Suggestions from Built-in Core 2000 / Lexicon when searching */}
      {builtInMatches.length > 0 && (
        <div
          className="rounded-2xl border p-4 space-y-2.5"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--lj-accent)" }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Add from Built-in Dictionary ({builtInMatches.length} matches for "{query.trim()}")</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {builtInMatches.map((entry) => (
              <div
                key={`${entry.word}-${entry.reading}`}
                className="flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                }}
              >
                <div className="min-w-0">
                  <div className="font-[var(--font-jp)] text-sm font-bold truncate">
                    {entry.word}{" "}
                    <span className="text-xs font-normal" style={{ color: "var(--lj-muted)" }}>
                      ({entry.reading})
                    </span>
                  </div>
                  <div className="text-xs truncate" style={{ color: "var(--lj-muted)" }}>
                    {entry.meaning}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAddBuiltIn(entry)}
                  className="lj-tab-btn shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State or Word Cards */}
      {words.length === 0 ? (
        <div
          className="rounded-2xl border p-8 sm:p-10 text-center space-y-4"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
              color: "var(--lj-accent)",
            }}
          >
            <BookMarked className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold">{emptyTitle}</h3>
            <p className="mx-auto max-w-md text-xs leading-relaxed" style={{ color: "var(--lj-muted)" }}>
              {emptyDescription}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onOpenAddModal()}
              className="lj-cta-btn"
            >
              <Plus className="h-4 w-4" />
              <span>Add Your First Word</span>
            </button>
          </div>
        </div>
      ) : filteredWords.length === 0 ? (
        <div
          className="rounded-2xl border p-8 text-center space-y-3"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            color: "var(--lj-muted)",
          }}
        >
          <p className="text-sm">
            No saved words match {query.trim() ? `"${query.trim()}"` : "this filter"}.
          </p>
          {query.trim() && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => void handleOnlineSearch()}
                className="lj-tab-btn"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Lookup "{query.trim()}" Online</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAddModal(query.trim())}
                className="lj-cta-btn"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add "{query.trim()}" as a New Word</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredWords.map((entry) => {
            const isHidden = studyMode && !revealedIds[entry.id];
            const kanjiList = extractKanjiDetails(entry.word);
            const showEnglish =
              explanationLang === "all" || explanationLang === "en";
            const showUrdu =
              (explanationLang === "all" || explanationLang === "ur") &&
              Boolean(entry.urduMeaning);
            const showSindhi =
              (explanationLang === "all" || explanationLang === "sd") &&
              Boolean(entry.sindhiMeaning);

            return (
              <article
                key={entry.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all"
                style={{
                  borderColor: entry.remembered
                    ? "rgba(16, 185, 129, 0.65)"
                    : "var(--lj-border)",
                  background: "var(--neu-surface-grad)",
                  boxShadow: entry.remembered
                    ? "0 0 0 1px rgba(16, 185, 129, 0.28), var(--neu-raised-sm)"
                    : "var(--neu-raised-sm)",
                }}
              >
                <div className="space-y-2.5">
                  {/* Card Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenWordDetail(entry)}
                      className="min-w-0 flex-1 cursor-pointer text-left group"
                    >
                      <div
                        className="font-[var(--font-jp)] text-xl font-bold leading-snug group-hover:opacity-85"
                        style={{ color: "var(--lj-text)" }}
                      >
                        {showFurigana &&
                        !isHidden &&
                        entry.reading &&
                        entry.reading !== entry.word ? (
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
                      {!isHidden && (
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                          {entry.reading && entry.reading !== entry.word && (
                            <span
                              className="font-[var(--font-jp)] font-semibold"
                              style={{ color: "var(--lj-muted)" }}
                            >
                              {entry.reading}
                            </span>
                          )}
                          {showRomaji && entry.romaji && (
                            <span
                              className="italic"
                              style={{ color: "var(--lj-accent)" }}
                            >
                              {entry.romaji}
                            </span>
                          )}
                        </div>
                      )}
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakJapanese(entry.word)}
                        aria-label={`Pronounce ${entry.word}`}
                        title="Listen"
                        className="ns-mini-btn"
                      >
                        <SpeakerGlyph className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditWord(entry)}
                        aria-label={`Edit ${entry.word}`}
                        title="Edit word & note"
                        className="ns-mini-btn"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteId === entry.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteWord(entry.id);
                            setConfirmDeleteId(null);
                          }}
                          className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold text-white"
                          style={{ background: "#E11D48" }}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          aria-label={`Delete ${entry.word}`}
                          title="Remove from dictionary"
                          className="ns-mini-btn"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Meanings / Recall Cover */}
                  {isHidden ? (
                    <button
                      type="button"
                      onClick={() => toggleReveal(entry.id)}
                      className="w-full cursor-pointer rounded-xl border border-dashed px-3 py-3 text-center text-xs font-semibold transition-colors hover:opacity-90"
                      style={{
                        borderColor: "var(--lj-accent)",
                        background: "var(--lj-inset)",
                        color: "var(--lj-accent)",
                      }}
                    >
                      Tap to Reveal Meaning & Reading
                    </button>
                  ) : (
                    <div
                      className="rounded-xl border p-3 space-y-1.5"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-inset)",
                      }}
                    >
                      {showEnglish && (
                        <div
                          className="text-sm font-semibold"
                          style={{ color: "var(--lj-text)" }}
                        >
                          {entry.meaning}
                        </div>
                      )}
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
                      {!showEnglish && !showUrdu && !showSindhi && (
                        <div
                          className="text-xs font-medium"
                          style={{ color: "var(--lj-text)" }}
                        >
                          {entry.meaning}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Personal Note */}
                  {entry.note && !isHidden && (
                    <div
                      className="rounded-lg border px-3 py-2 text-xs leading-relaxed"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                        color: "var(--lj-muted)",
                      }}
                    >
                      <strong style={{ color: "var(--lj-text)" }}>Note:</strong>{" "}
                      {entry.note}
                    </div>
                  )}

                  {/* Source Story Chip */}
                  {entry.sourceStoryId && entry.sourceStoryTitle && (
                    <button
                      type="button"
                      onClick={() => onOpenSourceStory(entry.sourceStoryId!)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-inset)",
                        color: "var(--lj-muted)",
                      }}
                    >
                      <BookOpen className="h-3 w-3 shrink-0" />
                      <span className="truncate max-w-[210px]">
                        From: {entry.sourceStoryTitle}
                      </span>
                    </button>
                  )}
                </div>

                {/* Card Footer */}
                <div
                  className="flex items-center justify-between gap-2 border-t pt-2.5"
                  style={{ borderColor: "var(--lj-border)" }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleRemembered(entry.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors"
                    style={
                      entry.remembered
                        ? {
                            borderColor: "#10B981",
                            background: "rgba(16, 185, 129, 0.16)",
                            color: "#059669",
                          }
                        : {
                            borderColor: "var(--lj-border)",
                            background: "var(--lj-inset)",
                            color: "var(--lj-muted)",
                          }
                    }
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{entry.remembered ? "Remembered ✓" : "Mark Remembered"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenWordDetail(entry)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold"
                    style={{ color: "var(--lj-accent)" }}
                  >
                    <span>
                      {kanjiList.length > 0
                        ? `漢字 ${kanjiList.map((k) => k.kanji).join("・")}`
                        : "Details"}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
