import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Search,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DOKKAI_GENRES, DOKKAI_PASSAGES } from "../data/dokkaiStories";
import { getStoryFallbackThumb, getStoryThumb } from "../data/scenes";
import type { ExplanationLang } from "../types/grammar";
import {
  DOKKAI_COMPLETED_KEY,
  DOKKAI_SAVED_KEY,
  loadDokkaiIdList,
  saveDokkaiIdList,
} from "../utils/dokkaiStorage";
import {
  speakJapanese,
  stopJapaneseSpeech,
  stripFuriganaBrackets,
} from "../utils/speech";
import { RubyText } from "./RubyText";
import { SpeakerGlyph } from "./SpeakerGlyph";

interface DokkaiStudioProps {
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  onToggleFurigana: () => void;
  initialStoryId?: string | null;
  onClearInitialStory?: () => void;
}

type LevelFilter = "ALL" | "N5" | "N4" | "N3" | "SAVED" | "MARKED";

const PAGE_BATCH_SIZE = 24;

export function DokkaiStudio({
  showFurigana,
  showRomaji,
  explanationLang,
  onToggleFurigana,
  initialStoryId = null,
  onClearInitialStory,
}: DokkaiStudioProps) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("ALL");
  const [genreFilter, setGenreFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_BATCH_SIZE);

  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(
    initialStoryId
  );
  const [pageIdx, setPageIdx] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadDokkaiIdList(DOKKAI_COMPLETED_KEY)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadDokkaiIdList(DOKKAI_SAVED_KEY)
  );

  useEffect(() => {
    if (initialStoryId) {
      setSelectedStoryId(initialStoryId);
      setPageIdx(0);
      setShowTranslation(false);
    }
  }, [initialStoryId]);

  useEffect(() => {
    return () => {
      stopJapaneseSpeech();
    };
  }, []);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const rankedStories = useMemo(
    () => DOKKAI_PASSAGES.map((story, idx) => ({ story, rank: idx + 1 })),
    []
  );

  const stats = useMemo(() => {
    const n5Stories = DOKKAI_PASSAGES.filter((s) => s.level === "N5");
    const n4Stories = DOKKAI_PASSAGES.filter((s) => s.level === "N4");
    const n3Stories = DOKKAI_PASSAGES.filter((s) => s.level === "N3");
    return {
      ALL: DOKKAI_PASSAGES.length,
      N5: n5Stories.length,
      N4: n4Stories.length,
      N3: n3Stories.length,
      N5M: n5Stories.filter((s) => completedSet.has(s.id)).length,
      N4M: n4Stories.filter((s) => completedSet.has(s.id)).length,
      N3M: n3Stories.filter((s) => completedSet.has(s.id)).length,
      SAVED: DOKKAI_PASSAGES.filter((s) => savedSet.has(s.id)).length,
      MARKED: DOKKAI_PASSAGES.filter((s) => completedSet.has(s.id)).length,
    };
  }, [completedSet, savedSet]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedStories.filter(({ story }) => {
      if (levelFilter === "SAVED" && !savedSet.has(story.id)) return false;
      if (levelFilter === "MARKED" && !completedSet.has(story.id)) return false;
      if (
        levelFilter !== "ALL" &&
        levelFilter !== "SAVED" &&
        levelFilter !== "MARKED" &&
        story.level !== levelFilter
      ) {
        return false;
      }
      if (genreFilter !== "ALL" && !story.genres.includes(genreFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        story.titleEn.toLowerCase().includes(q) ||
        stripFuriganaBrackets(story.titleJp).toLowerCase().includes(q) ||
        story.description.toLowerCase().includes(q) ||
        story.genres.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [rankedStories, levelFilter, genreFilter, searchQuery, savedSet, completedSet]);

  const shownStories = useMemo(
    () => filteredStories.slice(0, visibleLimit),
    [filteredStories, visibleLimit]
  );

  const activeStory = useMemo(
    () => DOKKAI_PASSAGES.find((s) => s.id === selectedStoryId) || null,
    [selectedStoryId]
  );

  const toggleMarkCompleted = (id: string) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveDokkaiIdList(DOKKAI_COMPLETED_KEY, next);
      return next;
    });
  };

  const toggleSaveStory = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveDokkaiIdList(DOKKAI_SAVED_KEY, next);
      return next;
    });
  };

  const openStory = (id: string) => {
    stopJapaneseSpeech();
    setSelectedStoryId(id);
    setPageIdx(0);
    setShowTranslation(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeStory = () => {
    stopJapaneseSpeech();
    setSelectedStoryId(null);
    setPageIdx(0);
    onClearInitialStory?.();
  };

  if (activeStory) {
    const pages =
      activeStory.pages && activeStory.pages.length > 0
        ? activeStory.pages
        : [
            {
              pageNumber: 1,
              heading: activeStory.titleEn,
              sentences: activeStory.sentences,
              vocabNotes: [],
            },
          ];
    const safeIdx = Math.max(0, Math.min(pages.length - 1, pageIdx));
    const currentPage = pages[safeIdx];
    const isFirstPage = safeIdx === 0;
    const isLastPage = safeIdx === pages.length - 1;
    const isRead = completedSet.has(activeStory.id);
    const isSaved = savedSet.has(activeStory.id);
    const chosenAnswer = quizAnswers[activeStory.id];
    const pageSpeechText = currentPage.sentences
      .map((s) => stripFuriganaBrackets(s.jp))
      .join(" ");

    return (
      <div className="lj-container max-w-4xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={closeStory}
              className="lj-tab-btn"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Stories</span>
            </button>
            <span
              className="rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums"
              style={{
                background: "var(--lj-inset)",
                color: "var(--lj-muted)",
                border: "1px solid var(--lj-border)",
              }}
            >
              PAGE {safeIdx + 1} / {pages.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-lg px-2.5 py-1 text-xs font-bold"
              style={{
                background: "var(--lj-inset)",
                color: "var(--lj-accent)",
                border: "1px solid var(--lj-border)",
              }}
            >
              {activeStory.level}
            </span>
            <button
              type="button"
              onClick={() => toggleSaveStory(activeStory.id)}
              aria-label={isSaved ? "Remove bookmark" : "Bookmark story"}
              className="lj-tab-btn"
            >
              <Star
                className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-400 text-amber-400" : ""}`}
              />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleMarkCompleted(activeStory.id)}
              className={`lj-tab-btn ${isRead ? "lj-tab-btn--active" : ""}`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isRead ? "Marked Read" : "Mark Read"}</span>
            </button>
          </div>
        </div>

        {/* Cover Header Card */}
        <div
          className="relative mb-5 overflow-hidden rounded-2xl border"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--lj-surface)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div className="relative h-44 sm:h-52 w-full overflow-hidden">
            <img
              src={getStoryThumb(activeStory)}
              alt={activeStory.titleEn}
              onError={(e) => {
                const fb = getStoryFallbackThumb(activeStory);
                if (e.currentTarget.src !== fb) {
                  e.currentTarget.src = fb;
                }
              }}
              className="lj-neu-mono-img h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(12, 14, 22, 0.92) 8%, rgba(12, 14, 22, 0.42) 55%, rgba(12, 14, 22, 0.15) 100%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/80">
                <span>{activeStory.level}</span>
                <span>·</span>
                <span>{activeStory.genres.join(" · ")}</span>
              </div>
              <h2 className="text-xl font-bold sm:text-2xl">
                {activeStory.titleEn} —{" "}
                <span className="font-[var(--font-jp)]">
                  {stripFuriganaBrackets(activeStory.titleJp)}
                </span>
              </h2>
              {currentPage.heading && (
                <p className="mt-1 text-xs text-white/80">
                  {currentPage.heading}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Main Reading Card */}
        <div
          className="mb-5 rounded-2xl border p-5 sm:p-7"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
            color: "var(--lj-text)",
          }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--lj-border)" }}>
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--lj-muted)" }}>
              Tap any sentence to hear Japanese audio
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(pageSpeechText)}
                className="lj-tab-btn"
              >
                <SpeakerGlyph className="h-3.5 w-3.5" />
                <span>Read Page</span>
              </button>
              <button
                type="button"
                onClick={onToggleFurigana}
                className={`lj-tab-btn ${showFurigana ? "lj-tab-btn--active" : ""}`}
              >
                <span className="font-[var(--font-jp)] font-bold">あ</span>
                <span>{showFurigana ? "Furigana On" : "Furigana Off"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className={`lj-tab-btn ${showTranslation ? "lj-tab-btn--active" : ""}`}
              >
                {showTranslation ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                <span>
                  {showTranslation ? "Hide Translation" : "Show Translation"}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {currentPage.sentences.map((sentence, idx) => (
              <div
                key={idx}
                className="rounded-xl p-3.5 transition-colors"
                style={{
                  background: "var(--lj-inset)",
                  border: "1px solid var(--lj-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(stripFuriganaBrackets(sentence.jp))
                  }
                  className="w-full cursor-pointer text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="text-lg font-medium leading-loose sm:text-xl"
                      style={{ color: "var(--lj-text)" }}
                    >
                      <RubyText
                        text={sentence.jp}
                        showFurigana={showFurigana}
                      />
                    </div>
                    <span
                      className="mt-1.5 shrink-0 opacity-70"
                      style={{ color: "var(--lj-accent)" }}
                    >
                      <SpeakerGlyph className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                {showTranslation && (
                  <div
                    className="mt-2.5 space-y-1.5 border-t pt-2.5"
                    style={{ borderColor: "var(--lj-border)" }}
                  >
                    {showRomaji && sentence.romaji && (
                      <div
                        className="text-xs italic"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        {sentence.romaji}
                      </div>
                    )}
                    {(explanationLang === "all" || explanationLang === "en") && (
                      <div
                        className="text-sm font-medium"
                        style={{ color: "var(--lj-text)" }}
                      >
                        {sentence.en}
                      </div>
                    )}
                    {(explanationLang === "all" || explanationLang === "ur") &&
                      sentence.ur && (
                        <div
                          dir="rtl"
                          lang="ur"
                          className="text-sm leading-relaxed"
                          style={{
                            color: "var(--lj-accent)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          {sentence.ur}
                        </div>
                      )}
                    {(explanationLang === "all" || explanationLang === "sd") &&
                      sentence.sd && (
                        <div
                          dir="rtl"
                          lang="sd"
                          className="text-sm leading-relaxed"
                          style={{
                            color: "var(--lj-muted)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          {sentence.sd}
                        </div>
                      )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {currentPage.vocabNotes && currentPage.vocabNotes.length > 0 && (
            <div
              className="mt-5 border-t pt-4"
              style={{ borderColor: "var(--lj-border)" }}
            >
              <div
                className="mb-2.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Key Vocabulary on This Page
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {currentPage.vocabNotes.map((v, vIdx) => (
                  <button
                    key={vIdx}
                    type="button"
                    onClick={() => speakJapanese(v.word)}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-transform hover:-translate-y-0.5"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--lj-inset)",
                    }}
                  >
                    <div className="min-w-0">
                      <div
                        className="font-[var(--font-jp)] text-sm font-bold truncate"
                        style={{ color: "var(--lj-text)" }}
                      >
                        {v.word}{" "}
                        <span
                          className="text-xs font-normal"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          ({v.reading})
                        </span>
                      </div>
                      <div
                        className="text-xs truncate"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        {v.meaning}
                      </div>
                    </div>
                    <SpeakerGlyph className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Comprehension Quiz on Last Page */}
        {isLastPage && (
          <div
            className="mb-5 rounded-2xl border p-5"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            <div
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-accent)" }}
            >
              Comprehension Check
            </div>
            <h3
              className="mt-1 text-base font-bold sm:text-lg"
              style={{ color: "var(--lj-text)" }}
            >
              {activeStory.question}
            </h3>
            <div className="mt-3 flex flex-col gap-2">
              {activeStory.options.map((opt, idx) => {
                const isChosen = chosenAnswer === idx;
                const isRight = idx === activeStory.answerIndex;
                let borderCol = "var(--lj-border)";
                let bgCol = "var(--lj-inset)";
                if (typeof chosenAnswer === "number") {
                  if (isRight) {
                    borderCol = "#10B981";
                    bgCol = "rgba(16, 185, 129, 0.16)";
                  } else if (isChosen) {
                    borderCol = "#F43F5E";
                    bgCol = "rgba(244, 63, 94, 0.16)";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setQuizAnswers((prev) => ({
                        ...prev,
                        [activeStory.id]: idx,
                      }))
                    }
                    className="cursor-pointer rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors"
                    style={{
                      borderColor: borderCol,
                      background: bgCol,
                      color: "var(--lj-text)",
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Pagination */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={isFirstPage}
            onClick={() => {
              stopJapaneseSpeech();
              setPageIdx((p) => Math.max(0, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: "var(--lj-muted)" }}
          >
            Page {safeIdx + 1} of {pages.length}
          </span>

          <button
            type="button"
            onClick={() => {
              stopJapaneseSpeech();
              if (!isLastPage) {
                setPageIdx((p) => Math.min(pages.length - 1, p + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else {
                if (!completedSet.has(activeStory.id)) {
                  toggleMarkCompleted(activeStory.id);
                }
                closeStory();
              }
            }}
            className="lj-cta-btn"
          >
            <span>{isLastPage ? "Finish & Mark Read" : "Next Page"}</span>
            {!isLastPage && <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    );
  }

  const pctRead = stats.ALL
    ? Math.round((stats.MARKED / stats.ALL) * 100)
    : 0;

  return (
    <div className="lj-container space-y-5">
      {/* Filter & Progress Toolbar */}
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
                ["ALL", `All (${stats.ALL})`],
                ["N5", `N5 · ${stats.N5M}/${stats.N5}`],
                ["N4", `N4 · ${stats.N4M}/${stats.N4}`],
                ["N3", `N3 · ${stats.N3M}/${stats.N3}`],
                ["SAVED", `Saved ★ (${stats.SAVED})`],
                ["MARKED", `Read (${stats.MARKED})`],
              ] as Array<[LevelFilter, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setLevelFilter(id);
                  setVisibleLimit(PAGE_BATCH_SIZE);
                }}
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
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleLimit(PAGE_BATCH_SIZE);
              }}
              placeholder="Search 300 N5–N3 stories..."
              aria-label="Search 300 Dokkai stories"
              className="w-full bg-transparent text-xs outline-none"
              style={{ color: "var(--lj-text)" }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="ns-progress-track">
            <div
              className="ns-progress-fill-blue"
              style={{ width: `${pctRead}%` }}
            />
          </div>
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium"
            style={{ color: "var(--lj-muted)" }}
          >
            <span>
              Showing {shownStories.length} of {filteredStories.length} stories
            </span>
            <span>
              {stats.MARKED} / {stats.ALL} Read ({pctRead}%)
            </span>
          </div>
        </div>
      </div>

      {/* Genre Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setGenreFilter("ALL");
            setVisibleLimit(PAGE_BATCH_SIZE);
          }}
          className={`lj-tab-btn ${genreFilter === "ALL" ? "lj-tab-btn--active" : ""}`}
        >
          All Genres
        </button>
        {DOKKAI_GENRES.map((genre) => {
          const active = genreFilter === genre;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => {
                setGenreFilter(active ? "ALL" : genre);
                setVisibleLimit(PAGE_BATCH_SIZE);
              }}
              className={`lj-tab-btn ${active ? "lj-tab-btn--active" : ""}`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Story Cards Grid */}
      {shownStories.length === 0 ? (
        <div
          className="rounded-2xl border p-8 text-center text-sm"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            color: "var(--lj-muted)",
          }}
        >
          No stories match this filter. Try clearing the search or choosing a different level.
        </div>
      ) : (
        <>
          <div className="ns-c2k-grid">
            {shownStories.map(({ story, rank }) => {
              const isRead = completedSet.has(story.id);
              const isSaved = savedSet.has(story.id);
              const pageCount = story.pages?.length || 1;
              const cleanJp = stripFuriganaBrackets(story.titleJp);

              return (
                <article
                  key={story.id}
                  className={`ns-story-card ${isRead ? "memorized" : ""}`}
                >
                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span
                        className="font-[var(--font-mono)] text-xs font-bold tabular-nums"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        #{String(rank).padStart(3, "0")} · {story.level}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakJapanese(cleanJp)}
                          aria-label={`Play Japanese title ${cleanJp}`}
                          title="Listen to title"
                          className="ns-mini-btn"
                        >
                          <SpeakerGlyph className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveStory(story.id)}
                          aria-label={isSaved ? "Unsave story" : "Save story"}
                          title={isSaved ? "Saved" : "Save story"}
                          className={`ns-mini-btn ${isSaved ? "saved" : ""}`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-400" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openStory(story.id)}
                      className="group relative block h-36 w-full cursor-pointer overflow-hidden rounded-xl text-left"
                    >
                      <img
                        src={getStoryThumb(story)}
                        alt={story.titleEn}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          const fb = getStoryFallbackThumb(story);
                          if (e.currentTarget.src !== fb) {
                            e.currentTarget.src = fb;
                          }
                        }}
                        className="lj-neu-mono-img h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(10, 12, 22, 0.88) 6%, rgba(10, 12, 22, 0.25) 55%, rgba(10, 12, 22, 0.08) 100%)",
                        }}
                      />
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        <span className="rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                          {story.level}
                        </span>
                        <span className="rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-xs">
                          {pageCount} {pageCount === 1 ? "page" : "pages"}
                        </span>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                        <div className="font-[var(--font-jp)] text-base font-bold leading-snug">
                          {cleanJp}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => openStory(story.id)}
                      className="mt-3 block w-full cursor-pointer text-left"
                    >
                      <h3 className="text-base font-bold leading-snug">
                        {story.titleEn}
                      </h3>
                      <p
                        className="mt-1 line-clamp-2 text-xs leading-relaxed"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        {story.description}
                      </p>
                    </button>

                    <div
                      className="mt-2.5 text-[11px] font-medium"
                      style={{ color: "var(--lj-muted)" }}
                    >
                      {story.genres.join(" · ")}
                    </div>
                  </div>

                  <div className="ns-story-card-footer">
                    <button
                      type="button"
                      onClick={() => openStory(story.id)}
                      className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{isRead ? "Completed · Review" : "Tap to read"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMarkCompleted(story.id)}
                      aria-label={isRead ? "Unmark completed" : "Mark story as read"}
                      title={isRead ? "Marked Read" : "Mark Read"}
                      className={`ns-tick-btn ${isRead ? "checked" : ""}`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {shownStories.length < filteredStories.length && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + PAGE_BATCH_SIZE)}
                className="lj-cta-btn"
              >
                Show {PAGE_BATCH_SIZE} More ({filteredStories.length - shownStories.length} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
