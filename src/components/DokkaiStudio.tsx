import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Languages,
  Plus,
  RotateCcw,
  Search,
  Send,
  Square,
  Star,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildDictEntryFromCustom,
  extractPassageDictionary,
  kanaToRomaji,
  type PassageDictEntry,
} from "../data/dokkaiDictionary";
import {
  tokenizeSentenceWithFurigana,
  type SentenceWordToken,
} from "../data/dokkaiTokenizer";
import { DOKKAI_EXTRA_KANJI_BANK } from "../data/dokkaiExtraKanjiBank";
import {
  DOKKAI_KANJI_BANK,
  type DokkaiKanjiInfo,
} from "../data/dokkaiKanjiBank";
import { DOKKAI_GENRES, DOKKAI_PASSAGES } from "../data/dokkaiStories";
import { getStoryFallbackThumb, getStoryThumb } from "../data/scenes";
import type { ExplanationLang } from "../types/grammar";
import type {
  DokkaiMcq,
  DokkaiPage,
  DokkaiPassage,
  DokkaiSentence,
  DokkaiVocabNote,
  SkmUnitKey,
} from "../types/studio";
import {
  DOKKAI_COMPLETED_KEY,
  DOKKAI_SAVED_KEY,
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
import type { ParsedBulkWordRow } from "../utils/onlineDictionaryLookup";
import { readCachedOnlineKanji } from "../utils/onlineWordCache";
import { scheduleProgressIdbSync } from "../utils/webProgressBackup";
import { BulkImportWordsModal } from "./BulkImportWordsModal";
import { DokkaiAddWordModal } from "./DokkaiAddWordModal";
import { DokkaiDictionaryView } from "./DokkaiDictionaryView";
import {
  DokkaiWordPopover,
  type PopoverAnchorRect,
} from "./DokkaiWordPopover";
import { RubyText } from "./RubyText";
import { SpeakerGlyph } from "./SpeakerGlyph";

interface DokkaiStudioProps {
  scope?: "dokkai" | "books";
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  onToggleFurigana: () => void;
  initialStoryId?: string | null;
  onClearInitialStory?: () => void;
  onSwitchScope?: (nextScope: "dokkai" | "books", storyId?: string) => void;
}

type TopicFilter =
  | "ALL"
  | "DAILY"
  | "WORK_FOOD"
  | "TRAVEL"
  | "SCHOOL_LIFE"
  | "CULTURE"
  | "UNREAD"
  | "MARKED"
  | "SAVED";

type SkmSubFilter = "ALL" | SkmUnitKey;
type ReaderTextSize = "compact" | "comfortable" | "large";

const READER_SIZE_KEY = "dokkai_reader_size_v1";
const DOKKAI_QUIZ_STATE_KEY = "nihongo_dokkai_quiz_state_v1";

function loadDokkaiQuizState(): {
  answers: Record<string, number>;
  submitted: Record<string, boolean>;
} {
  try {
    const raw = localStorage.getItem(DOKKAI_QUIZ_STATE_KEY);
    if (!raw) return { answers: {}, submitted: {} };
    const parsed = JSON.parse(raw) as {
      answers?: Record<string, unknown>;
      submitted?: Record<string, unknown>;
    };
    const answers: Record<string, number> = {};
    if (parsed.answers && typeof parsed.answers === "object") {
      for (const [k, v] of Object.entries(parsed.answers)) {
        if (typeof v === "number" && Number.isFinite(v)) answers[k] = v;
      }
    }
    const submitted: Record<string, boolean> = {};
    if (parsed.submitted && typeof parsed.submitted === "object") {
      for (const [k, v] of Object.entries(parsed.submitted)) {
        if (typeof v === "boolean") submitted[k] = v;
      }
    }
    return { answers, submitted };
  } catch {
    return { answers: {}, submitted: {} };
  }
}

const SKM_UNIT_ORDER: Record<SkmUnitKey, number> = {
  UNIT1_SKILLS: 0,
  UNIT2_STRATEGY: 1,
  UNIT3_SHORT: 2,
  UNIT3_MEDIUM: 3,
  UNIT3_INFO: 4,
  MOCK_EXAM: 5,
  GRAMMAR_REF: 6,
};

const SKM_UNIT_TABS: Array<[SkmSubFilter, string]> = [
  ["ALL", "All Book Content"],
  ["UNIT1_SKILLS", "Unit 1 · Reading Skills"],
  ["UNIT2_STRATEGY", "Unit 2 · Strategy"],
  ["UNIT3_SHORT", "Unit 3 · Short (10–27)"],
  ["UNIT3_MEDIUM", "Unit 3 · Medium (28–37)"],
  ["UNIT3_INFO", "Unit 3 · Info Search (38–42)"],
  ["MOCK_EXAM", "Mock Exam (1–6)"],
  ["GRAMMAR_REF", "Grammar 50 (Ref)"],
];

const PAGE_BATCH_SIZE = 24;
const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

function matchesTopicFilter(story: DokkaiPassage, filter: TopicFilter): boolean {
  if (filter === "ALL" || filter === "UNREAD" || filter === "MARKED" || filter === "SAVED") {
    return true;
  }
  const g = story.genres;
  if (filter === "DAILY") {
    return g.includes("Daily Life") || g.includes("Social") || g.includes("True Stories");
  }
  if (filter === "WORK_FOOD") {
    return g.includes("Work") || g.includes("Food");
  }
  if (filter === "TRAVEL") {
    return g.includes("Transport") || g.includes("Travel");
  }
  if (filter === "SCHOOL_LIFE") {
    return (
      g.includes("School") ||
      g.includes("Hobbies") ||
      g.includes("Sport") ||
      g.includes("Sci-Fi") ||
      g.includes("Romance")
    );
  }
  if (filter === "CULTURE") {
    return g.includes("Traditional") || g.includes("Fantasy");
  }
  return true;
}

export function DokkaiStudio({
  scope = "dokkai",
  showFurigana,
  showRomaji,
  explanationLang,
  onToggleFurigana,
  initialStoryId = null,
  onClearInitialStory,
  onSwitchScope,
}: DokkaiStudioProps) {
  const isBookMode = scope === "books";
  const [dokkaiTab, setDokkaiTab] = useState<"passages" | "dictionary">(
    "passages"
  );
  const [topicFilter, setTopicFilter] = useState<TopicFilter>("ALL");
  const [skmSubFilter, setSkmSubFilter] = useState<SkmSubFilter>("ALL");
  const [genreFilter, setGenreFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(
    isBookMode ? 60 : PAGE_BATCH_SIZE
  );
  const [readerSize, setReaderSize] = useState<ReaderTextSize>(() => {
    try {
      const saved = localStorage.getItem(READER_SIZE_KEY);
      if (saved === "compact" || saved === "comfortable" || saved === "large") {
        return saved;
      }
    } catch {
      // ignore storage failure
    }
    return "comfortable";
  });

  const handleChangeReaderSize = (nextSize: ReaderTextSize) => {
    setReaderSize(nextSize);
    try {
      localStorage.setItem(READER_SIZE_KEY, nextSize);
      scheduleProgressIdbSync();
    } catch {
      // ignore storage failure
    }
  };

  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(
    initialStoryId
  );
  const [showTranslation, setShowTranslation] = useState(false);
  const [showQuestionEn, setShowQuestionEn] = useState(false);
  const [dictFilter, setDictFilter] = useState("");
  const [selectedDictWord, setSelectedDictWord] = useState<string | null>(null);
  const [selectedKanjiChar, setSelectedKanjiChar] = useState<string | null>(
    null
  );
  const [isPlayingPassage, setIsPlayingPassage] = useState(false);
  const [initialQuizState] = useState(() => loadDokkaiQuizState());
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(
    initialQuizState.answers
  );
  const [submittedStories, setSubmittedStories] = useState<
    Record<string, boolean>
  >(initialQuizState.submitted);

  useEffect(() => {
    try {
      localStorage.setItem(
        DOKKAI_QUIZ_STATE_KEY,
        JSON.stringify({ answers: quizAnswers, submitted: submittedStories })
      );
      scheduleProgressIdbSync();
    } catch {
      // ignore storage quota errors
    }
  }, [quizAnswers, submittedStories]);

  useEffect(() => {
    const onRestored = () => {
      setCompletedIds(loadDokkaiIdList(DOKKAI_COMPLETED_KEY));
      setSavedIds(loadDokkaiIdList(DOKKAI_SAVED_KEY));
      setPersonalDict(loadPersonalDict());
      const nextQuiz = loadDokkaiQuizState();
      setQuizAnswers(nextQuiz.answers);
      setSubmittedStories(nextQuiz.submitted);
      try {
        const savedSize = localStorage.getItem(READER_SIZE_KEY);
        if (
          savedSize === "compact" ||
          savedSize === "comfortable" ||
          savedSize === "large"
        ) {
          setReaderSize(savedSize);
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener("nihongo-web-progress-restored", onRestored);
    return () => {
      window.removeEventListener("nihongo-web-progress-restored", onRestored);
    };
  }, []);
  const detailPageRef = useRef<HTMLDivElement | null>(null);
  const dictSectionRef = useRef<HTMLElement | null>(null);
  const returnToDictRef = useRef(false);

  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadDokkaiIdList(DOKKAI_COMPLETED_KEY)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadDokkaiIdList(DOKKAI_SAVED_KEY)
  );
  const [personalDict, setPersonalDict] = useState<PersonalDictWord[]>(() =>
    loadPersonalDict()
  );
  const [addWordModalOpen, setAddWordModalOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [onlineDictVersion, setOnlineDictVersion] = useState(0);
  const handleOnlineWordResolved = useCallback(() => {
    setOnlineDictVersion((v) => v + 1);
  }, []);
  const [addWordPrefill, setAddWordPrefill] = useState("");
  const [addWordReadingPrefill, setAddWordReadingPrefill] = useState("");
  const [editingDictWord, setEditingDictWord] =
    useState<PersonalDictWord | null>(null);
  const [tappedWordPopup, setTappedWordPopup] = useState<{
    token: SentenceWordToken;
    anchorRect: PopoverAnchorRect;
    sentence?: { jp: string; romaji?: string; en?: string };
  } | null>(null);
  const [customDetailEntry, setCustomDetailEntry] =
    useState<PassageDictEntry | null>(null);

  useEffect(() => {
    if (initialStoryId) {
      setDokkaiTab("passages");
      setSelectedStoryId(initialStoryId);
      setShowTranslation(false);
      setShowQuestionEn(false);
      setDictFilter("");
      setSelectedDictWord(null);
      setSelectedKanjiChar(null);
      setCustomDetailEntry(null);
      setTappedWordPopup(null);
      setIsPlayingPassage(false);
    }
  }, [initialStoryId]);

  useEffect(() => {
    if (selectedDictWord || selectedKanjiChar) {
      let innerRaf = 0;
      const outerRaf = window.requestAnimationFrame(() => {
        innerRaf = window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
      return () => {
        window.cancelAnimationFrame(outerRaf);
        if (innerRaf) window.cancelAnimationFrame(innerRaf);
      };
    }
    if (returnToDictRef.current) {
      returnToDictRef.current = false;
      const rafId = window.requestAnimationFrame(() => {
        dictSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [selectedDictWord, selectedKanjiChar]);

  useEffect(() => {
    return () => {
      stopJapaneseSpeech();
    };
  }, []);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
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

  const scopedPassages = useMemo(() => {
    const list = DOKKAI_PASSAGES.filter((s) =>
      isBookMode ? s.sourceBook === "SKM_N4" : s.sourceBook !== "SKM_N4"
    );
    if (!isBookMode) return list;
    return [...list].sort((a, b) => {
      const oa = a.skmUnit ? (SKM_UNIT_ORDER[a.skmUnit] ?? 99) : 99;
      const ob = b.skmUnit ? (SKM_UNIT_ORDER[b.skmUnit] ?? 99) : 99;
      return oa - ob;
    });
  }, [isBookMode]);

  const rankedStories = useMemo(
    () => scopedPassages.map((story, idx) => ({ story, rank: idx + 1 })),
    [scopedPassages]
  );

  const stats = useMemo(() => {
    const marked = scopedPassages.filter((s) => completedSet.has(s.id)).length;
    return {
      ALL: scopedPassages.length,
      DAILY: scopedPassages.filter((s) => matchesTopicFilter(s, "DAILY")).length,
      WORK_FOOD: scopedPassages.filter((s) => matchesTopicFilter(s, "WORK_FOOD")).length,
      TRAVEL: scopedPassages.filter((s) => matchesTopicFilter(s, "TRAVEL")).length,
      SCHOOL_LIFE: scopedPassages.filter((s) => matchesTopicFilter(s, "SCHOOL_LIFE")).length,
      CULTURE: scopedPassages.filter((s) => matchesTopicFilter(s, "CULTURE")).length,
      UNREAD: scopedPassages.length - marked,
      MARKED: marked,
      SAVED: scopedPassages.filter((s) => savedSet.has(s.id)).length,
    };
  }, [scopedPassages, completedSet, savedSet]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedStories.filter(({ story }) => {
      if (isBookMode) {
        if (skmSubFilter !== "ALL" && story.skmUnit !== skmSubFilter) {
          return false;
        }
      } else {
        if (topicFilter === "SAVED" && !savedSet.has(story.id)) return false;
        if (topicFilter === "MARKED" && !completedSet.has(story.id)) return false;
        if (topicFilter === "UNREAD" && completedSet.has(story.id)) return false;
        if (!matchesTopicFilter(story, topicFilter)) return false;
        if (genreFilter !== "ALL" && !story.genres.includes(genreFilter)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        story.titleEn.toLowerCase().includes(q) ||
        stripFuriganaBrackets(story.titleJp).toLowerCase().includes(q) ||
        story.description.toLowerCase().includes(q) ||
        (story.skmSectionNumber || "").toLowerCase().includes(q) ||
        (story.skmUnitLabel || "").toLowerCase().includes(q) ||
        story.genres.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [
    rankedStories,
    isBookMode,
    topicFilter,
    skmSubFilter,
    genreFilter,
    searchQuery,
    savedSet,
    completedSet,
  ]);

  const shownStories = useMemo(
    () => filteredStories.slice(0, visibleLimit),
    [filteredStories, visibleLimit]
  );

  const activeEntry = useMemo(() => {
    if (!selectedStoryId) return null;
    const idx = scopedPassages.findIndex((s) => s.id === selectedStoryId);
    if (idx >= 0) {
      return {
        story: scopedPassages[idx],
        rank: idx + 1,
        total: scopedPassages.length,
        prevStory: idx > 0 ? scopedPassages[idx - 1] : null,
        nextStory:
          idx < scopedPassages.length - 1 ? scopedPassages[idx + 1] : null,
      };
    }
    const fallbackIdx = DOKKAI_PASSAGES.findIndex(
      (s) => s.id === selectedStoryId
    );
    if (fallbackIdx === -1) return null;
    return {
      story: DOKKAI_PASSAGES[fallbackIdx],
      rank: fallbackIdx + 1,
      total: DOKKAI_PASSAGES.length,
      prevStory: null,
      nextStory: null,
    };
  }, [selectedStoryId, scopedPassages]);

  const toggleMarkCompleted = (id: string) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveDokkaiIdList(DOKKAI_COMPLETED_KEY, next);
      return next;
    });
  };

  const setMarkCompleted = (id: string, value: boolean) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(id);
      if (value && exists) return prev;
      if (!value && !exists) return prev;
      const next = value ? [...prev, id] : prev.filter((item) => item !== id);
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

  const togglePersonalWord = (
    entry: PassageDictEntry,
    source?: {
      id: string;
      title: string;
      sentence?: { jp: string; romaji?: string; en?: string };
    }
  ) => {
    setPersonalDict((prev) => {
      const exists = prev.some((w) => w.word === entry.word);
      const next = exists
        ? prev.filter((w) => w.word !== entry.word)
        : [
            {
              id: `${entry.word}-${Date.now()}`,
              word: entry.word,
              reading: entry.reading,
              romaji: entry.romaji,
              meaning: entry.meaning,
              meaningUrRo: entry.meaningUrRo,
              urduMeaning: entry.urduMeaning,
              sindhiMeaning: entry.sindhiMeaning,
              exampleJp: source?.sentence?.jp,
              exampleRomaji: source?.sentence?.romaji,
              exampleEn: source?.sentence?.en,
              sourceStoryId: source?.id,
              sourceStoryTitle: source?.title,
              remembered: false,
              addedAt: Date.now(),
            },
            ...prev,
          ];
      savePersonalDict(next);
      return next;
    });
  };

  const handleSaveCustomWord = (wordData: {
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
      const existingById = wordData.id
        ? prev.find((w) => w.id === wordData.id)
        : undefined;
      const existingByWord = prev.find((w) => w.word === wordData.word);
      const target = existingById || existingByWord;
      let next: PersonalDictWord[];
      if (target) {
        next = prev.map((item) =>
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
                sourceStoryId: wordData.sourceStoryId ?? item.sourceStoryId,
                sourceStoryTitle:
                  wordData.sourceStoryTitle ?? item.sourceStoryTitle,
              }
            : item
        );
      } else {
        const newEntry: PersonalDictWord = {
          id: `${wordData.word}-${Date.now()}`,
          word: wordData.word,
          reading: wordData.reading,
          romaji: wordData.romaji,
          meaning: wordData.meaning,
          meaningUrRo: wordData.meaningUrRo,
          urduMeaning: wordData.urduMeaning,
          sindhiMeaning: wordData.sindhiMeaning,
          note: wordData.note,
          sourceStoryId: wordData.sourceStoryId,
          sourceStoryTitle: wordData.sourceStoryTitle,
          remembered: false,
          addedAt: Date.now(),
        };
        next = [newEntry, ...prev];
      }
      savePersonalDict(next);
      return next;
    });
  };

  const handleBulkImportWords = (rows: ParsedBulkWordRow[]): number => {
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
            sourceStoryTitle: "Imported List",
            remembered: false,
            addedAt: now + idx,
          });
        }
      });
      const next = Array.from(byWord.values()).sort(
        (a, b) => b.addedAt - a.addedAt
      );
      savePersonalDict(next);
      return next;
    });
    return addedCount;
  };

  const handleToggleRememberedWord = (id: string) => {
    setPersonalDict((prev) => {
      const next = prev.map((w) =>
        w.id === id ? { ...w, remembered: !w.remembered } : w
      );
      savePersonalDict(next);
      return next;
    });
  };

  const handleDeletePersonalWord = (id: string) => {
    setPersonalDict((prev) => {
      const next = prev.filter((w) => w.id !== id);
      savePersonalDict(next);
      return next;
    });
  };

  const openAddWordModal = (
    prefill = "",
    editTarget: PersonalDictWord | null = null,
    prefillReading = ""
  ) => {
    setEditingDictWord(editTarget);
    setAddWordPrefill(prefill);
    setAddWordReadingPrefill(prefillReading);
    setAddWordModalOpen(true);
  };

  const openMyDictionary = () => {
    stopJapaneseSpeech();
    setIsPlayingPassage(false);
    setTappedWordPopup(null);
    setCustomDetailEntry(null);
    setSelectedDictWord(null);
    setSelectedKanjiChar(null);
    setSelectedStoryId(null);
    onClearInitialStory?.();
    setDokkaiTab("dictionary");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openStory = (id: string) => {
    const targetStory = DOKKAI_PASSAGES.find((s) => s.id === id);
    if (targetStory && onSwitchScope) {
      const targetIsBook = targetStory.sourceBook === "SKM_N4";
      if (targetIsBook !== isBookMode) {
        stopJapaneseSpeech();
        setIsPlayingPassage(false);
        onSwitchScope(targetIsBook ? "books" : "dokkai", id);
        return;
      }
    }
    stopJapaneseSpeech();
    setIsPlayingPassage(false);
    setDokkaiTab("passages");
    setSelectedStoryId(id);
    setShowTranslation(false);
    setShowQuestionEn(false);
    setDictFilter("");
    setTappedWordPopup(null);
    setCustomDetailEntry(null);
    setSelectedDictWord(null);
    setSelectedKanjiChar(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeStory = () => {
    stopJapaneseSpeech();
    setIsPlayingPassage(false);
    setTappedWordPopup(null);
    setCustomDetailEntry(null);
    setSelectedDictWord(null);
    setSelectedKanjiChar(null);
    setSelectedStoryId(null);
    onClearInitialStory?.();
  };

  const openDictWordPage = (word: string, customEntry?: PassageDictEntry) => {
    stopJapaneseSpeech();
    setIsPlayingPassage(false);
    setTappedWordPopup(null);
    returnToDictRef.current = false;
    setSelectedKanjiChar(null);
    setCustomDetailEntry(customEntry || null);
    setSelectedDictWord(word);
  };

  const openKanjiDetailPage = (kanjiChar: string) => {
    stopJapaneseSpeech();
    setIsPlayingPassage(false);
    setTappedWordPopup(null);
    returnToDictRef.current = false;
    setSelectedKanjiChar(kanjiChar);
  };

  const closeDictDetailPages = () => {
    stopJapaneseSpeech();
    returnToDictRef.current = Boolean(selectedStoryId);
    setSelectedKanjiChar(null);
    setCustomDetailEntry(null);
    setSelectedDictWord(null);
  };

  const personalDictEntries = useMemo(
    () => personalDict.map((item) => buildDictEntryFromCustom(item)),
    [personalDict]
  );

  const renderKanjiDetailView = (
    activeKanjiInfo: DokkaiKanjiInfo,
    activeKanjiIdx: number,
    passageKanjiList: DokkaiKanjiInfo[],
    dictEntries: PassageDictEntry[],
    activeDictEntry: PassageDictEntry | null,
    contextLabel: string,
    backLabel: string
  ) => {
    const prevKanji =
      activeKanjiIdx > 0 ? passageKanjiList[activeKanjiIdx - 1] : null;
    const nextKanji =
      activeKanjiIdx >= 0 && activeKanjiIdx < passageKanjiList.length - 1
        ? passageKanjiList[activeKanjiIdx + 1]
        : null;
    const relatedWords = dictEntries.filter((d) =>
      d.word.includes(activeKanjiInfo.kanji)
    );
    const kanjiSpeechTarget =
      activeKanjiInfo.kunyomi && activeKanjiInfo.kunyomi !== "—"
        ? activeKanjiInfo.kunyomi
            .split(/[,、]/)[0]
            .replace(/[.\-]/g, "")
            .trim() || activeKanjiInfo.kanji
        : activeKanjiInfo.kanji;

    return (
      <div
        key={`kanji-${activeKanjiInfo.kanji}`}
        ref={detailPageRef}
        className="lj-container lj-studio-reveal max-w-4xl scroll-mt-4 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {activeDictEntry && (
              <button
                type="button"
                onClick={() => {
                  stopJapaneseSpeech();
                  setSelectedKanjiChar(null);
                }}
                className="lj-tab-btn"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Word ({activeDictEntry.word})</span>
              </button>
            )}
            <button
              type="button"
              onClick={closeDictDetailPages}
              className="lj-tab-btn"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!prevKanji}
              onClick={() => prevKanji && openKanjiDetailPage(prevKanji.kanji)}
              className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous Kanji</span>
            </button>
            <button
              type="button"
              disabled={!nextKanji}
              onClick={() => nextKanji && openKanjiDetailPage(nextKanji.kanji)}
              className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Next Kanji</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <section
          aria-label="Kanji Detail"
          className="rounded-2xl border p-5 sm:p-7 space-y-5"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-accent)",
                }}
              >
                {activeKanjiInfo.jlpt} Kanji
              </span>
              <span
                className="text-xs font-semibold tabular-nums"
                style={{ color: "var(--lj-muted)" }}
              >
                {activeKanjiInfo.wordCount > 0
                  ? `Used in ${activeKanjiInfo.wordCount} Core 2000 words`
                  : contextLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => speakJapanese(kanjiSpeechTarget)}
              className="lj-cta-btn"
            >
              <SpeakerGlyph className="h-4 w-4" />
              <span>Pronounce</span>
            </button>
          </div>

          <div
            className="rounded-2xl border p-6 sm:p-8 text-center"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
            }}
          >
            <div
              className="font-[var(--font-jp)] text-7xl sm:text-8xl font-bold leading-none"
              style={{ color: "var(--lj-text)" }}
            >
              {activeKanjiInfo.kanji}
            </div>
            <div
              className="mt-3 text-sm font-semibold"
              style={{ color: "var(--lj-accent)" }}
            >
              {activeKanjiInfo.englishMeaning}
            </div>
          </div>

          <div
            className="rounded-xl border p-4"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
            }}
          >
            <div
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-muted)" }}
            >
              English Meaning
            </div>
            <div
              className="mt-1 text-lg font-bold"
              style={{ color: "var(--lj-text)" }}
            >
              {activeKanjiInfo.englishMeaning}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Onyomi (音読み · Chinese Reading)
              </div>
              <div
                className="mt-1.5 font-[var(--font-jp)] text-lg font-bold"
                style={{ color: "var(--lj-accent)" }}
              >
                {activeKanjiInfo.onyomi || "—"}
              </div>
            </div>

            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Kunyomi (訓読み · Native Reading)
              </div>
              <div
                className="mt-1.5 font-[var(--font-jp)] text-lg font-bold"
                style={{ color: "var(--lj-text)" }}
              >
                {activeKanjiInfo.kunyomi || "—"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Urdu Meaning · اردو معنی
              </div>
              <div
                dir="rtl"
                lang="ur"
                className="mt-1.5 text-lg font-bold leading-relaxed"
                style={{
                  color: "var(--lj-accent)",
                  fontFamily: "'Noto Naskh Arabic', sans-serif",
                }}
              >
                {activeKanjiInfo.urduMeaning || "—"}
              </div>
            </div>

            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                Sindhi Meaning · سنڌي معنيٰ
              </div>
              <div
                dir="rtl"
                lang="sd"
                className="mt-1.5 text-lg font-bold leading-relaxed"
                style={{
                  color: "var(--lj-text)",
                  fontFamily: "'Noto Naskh Arabic', sans-serif",
                }}
              >
                {activeKanjiInfo.sindhiMeaning || "—"}
              </div>
            </div>
          </div>
        </section>

        {relatedWords.length > 0 && (
          <section
            aria-label="Words Using This Kanji"
            className="rounded-2xl border p-5 sm:p-6 space-y-3"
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
              Words Using「{activeKanjiInfo.kanji}」({relatedWords.length})
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {relatedWords.map((rw) => (
                <button
                  key={rw.word}
                  type="button"
                  onClick={() => openDictWordPage(rw.word)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-transform hover:-translate-y-0.5"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div className="min-w-0">
                    <div
                      className="font-[var(--font-jp)] text-base font-bold"
                      style={{ color: "var(--lj-text)" }}
                    >
                      {rw.word}{" "}
                      <span
                        className="text-xs font-normal"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        ({rw.reading})
                      </span>
                    </div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: "var(--lj-muted)" }}
                    >
                      {rw.meaning}
                      {rw.meaningUrRo ? ` · ${rw.meaningUrRo}` : ""}
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0"
                    style={{ color: "var(--lj-accent)" }}
                  />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  const renderWordDetailView = (
    activeDictEntry: PassageDictEntry,
    selectedDictIdx: number,
    dictEntries: PassageDictEntry[],
    backLabel: string,
    source?: { id: string; title: string },
    passageMatches: DokkaiPassage["sentences"] = []
  ) => {
    const prevDictEntry =
      selectedDictIdx > 0 ? dictEntries[selectedDictIdx - 1] : null;
    const nextDictEntry =
      selectedDictIdx >= 0 && selectedDictIdx < dictEntries.length - 1
        ? dictEntries[selectedDictIdx + 1]
        : null;
    const savedPersonalItem = personalWordByText.get(activeDictEntry.word);
    const isSavedInPersonal = Boolean(savedPersonalItem);

    return (
      <div
        key={`word-${activeDictEntry.word}`}
        ref={detailPageRef}
        className="lj-container lj-studio-reveal max-w-4xl scroll-mt-4 space-y-5"
      >
        {/* Topbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={closeDictDetailPages}
            className="lj-tab-btn"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
                color: "var(--lj-muted)",
              }}
            >
              Word {selectedDictIdx + 1} / {dictEntries.length}
            </span>
            <button
              type="button"
              disabled={!prevDictEntry}
              onClick={() =>
                prevDictEntry && openDictWordPage(prevDictEntry.word)
              }
              className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={!nextDictEntry}
              onClick={() =>
                nextDictEntry && openDictWordPage(nextDictEntry.word)
              }
              className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Hero & Meanings Card */}
        <section
          aria-label="Word Detail"
          className="rounded-2xl border p-5 sm:p-7 space-y-5"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-lg border px-2.5 py-1 font-[var(--font-mono)] text-xs font-bold tabular-nums"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                  color: "var(--lj-accent)",
                }}
              >
                #{activeDictEntry.coreId
                  ? String(activeDictEntry.coreId).padStart(4, "0")
                  : String(selectedDictIdx + 1).padStart(2, "0")}{" "}
                · {activeDictEntry.scriptType}
              </span>
              {activeDictEntry.coreId && (
                <span
                  className="rounded-lg border px-2 py-0.5 text-[11px] font-bold"
                  style={{
                    borderColor: "rgba(16, 185, 129, 0.35)",
                    background: "rgba(16, 185, 129, 0.12)",
                    color: "#059669",
                  }}
                >
                  Core 2000
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => togglePersonalWord(activeDictEntry, source)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors"
                style={
                  isSavedInPersonal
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
                {isSavedInPersonal ? (
                  <BookmarkCheck className="h-3.5 w-3.5" />
                ) : (
                  <BookmarkPlus className="h-3.5 w-3.5" />
                )}
                <span>
                  {isSavedInPersonal
                    ? "Saved in Dictionary ✓"
                    : "Add to Dictionary"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(activeDictEntry.word, 0.72)}
                className="lj-tab-btn"
              >
                <SpeakerGlyph className="h-3.5 w-3.5" />
                <span>Slow</span>
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(activeDictEntry.word)}
                className="lj-cta-btn"
              >
                <SpeakerGlyph className="h-4 w-4" />
                <span>Pronounce</span>
              </button>
            </div>
          </div>

          <div
            className="rounded-2xl border p-6 sm:p-8 text-center"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
            }}
          >
            <div
              className="font-[var(--font-jp)] text-4xl sm:text-6xl font-bold leading-snug"
              style={{ color: "var(--lj-text)" }}
            >
              {activeDictEntry.word !== activeDictEntry.reading ? (
                <ruby>
                  {activeDictEntry.word}
                  <rp>(</rp>
                  <rt
                    className="text-sm sm:text-base font-medium"
                    style={{ color: "var(--lj-accent)" }}
                  >
                    {activeDictEntry.reading}
                  </rt>
                  <rp>)</rp>
                </ruby>
              ) : (
                activeDictEntry.word
              )}
            </div>

            <div
              className="mt-3 font-[var(--font-jp)] text-base font-semibold"
              style={{ color: "var(--lj-accent)" }}
            >
              {activeDictEntry.reading}
            </div>
            <div
              className="mt-1 text-sm italic"
              style={{ color: "var(--lj-muted)" }}
            >
              {activeDictEntry.romaji}
            </div>
          </div>

          <div className="space-y-3">
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-muted)" }}
              >
                English Meaning
              </div>
              <div
                className="mt-1 text-lg font-bold"
                style={{ color: "var(--lj-text)" }}
              >
                {activeDictEntry.meaning}
              </div>
            </div>

            {savedPersonalItem?.note && (
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                }}
              >
                <div
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--lj-accent)" }}
                >
                  My Memory Note
                </div>
                <div
                  className="mt-1 text-sm leading-relaxed"
                  style={{ color: "var(--lj-text)" }}
                >
                  {savedPersonalItem.note}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                }}
              >
                <div
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--lj-muted)" }}
                >
                  Urdu Meaning · اردو معنی
                </div>
                <div
                  dir="rtl"
                  lang="ur"
                  className="mt-1.5 text-lg font-bold leading-relaxed"
                  style={{
                    color: "var(--lj-accent)",
                    fontFamily: "'Noto Naskh Arabic', sans-serif",
                  }}
                >
                  {activeDictEntry.urduMeaning || "—"}
                </div>
                {activeDictEntry.meaningUrRo && (
                  <div
                    className="mt-1.5 text-xs font-medium"
                    style={{ color: "var(--lj-muted)" }}
                  >
                    Urdu Romanji: {activeDictEntry.meaningUrRo}
                  </div>
                )}
              </div>

              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-inset)",
                }}
              >
                <div
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--lj-muted)" }}
                >
                  Sindhi Meaning · سنڌي معنيٰ
                </div>
                <div
                  dir="rtl"
                  lang="sd"
                  className="mt-1.5 text-lg font-bold leading-relaxed"
                  style={{
                    color: "var(--lj-text)",
                    fontFamily: "'Noto Naskh Arabic', sans-serif",
                  }}
                >
                  {activeDictEntry.sindhiMeaning || "—"}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Kanji Breakdown */}
        <section
          aria-label="Kanji Details and Meanings"
          className="rounded-2xl border p-5 sm:p-7 space-y-4"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div>
            <div
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-accent)" }}
            >
              Kanji Details & Meanings ({activeDictEntry.kanjiDetails.length})
            </div>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--lj-muted)" }}
            >
              {activeDictEntry.kanjiDetails.length > 0
                ? "Click any Kanji tile to open its dedicated Kanji detail page."
                : "Pure Kana word — no Kanji characters in this entry."}
            </p>
          </div>

          {activeDictEntry.kanjiDetails.length > 0 && (
            <div className="space-y-3.5">
              {activeDictEntry.kanjiDetails.map((kd) => (
                <div
                  key={kd.kanji}
                  className="rounded-xl border p-4 sm:p-5 space-y-4"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => openKanjiDetailPage(kd.kanji)}
                        aria-label={`Open Kanji page for ${kd.kanji}`}
                        className="flex h-[68px] w-[68px] shrink-0 cursor-pointer items-center justify-center rounded-2xl border font-[var(--font-jp)] text-4xl font-bold transition-transform hover:-translate-y-0.5"
                        style={{
                          borderColor: "var(--lj-border)",
                          background: "var(--lj-surface)",
                          color: "var(--lj-text)",
                          boxShadow: "var(--neu-raised-sm)",
                        }}
                      >
                        {kd.kanji}
                      </button>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-md border px-2 py-0.5 text-[11px] font-bold"
                            style={{
                              borderColor: "var(--lj-border)",
                              background: "var(--lj-surface)",
                              color: "var(--lj-accent)",
                            }}
                          >
                            {kd.jlpt}
                          </span>
                          {kd.wordCount > 0 && (
                            <span
                              className="text-xs font-medium tabular-nums"
                              style={{ color: "var(--lj-muted)" }}
                            >
                              Used in {kd.wordCount} Core words
                            </span>
                          )}
                        </div>
                        <div
                          className="text-base font-bold"
                          style={{ color: "var(--lj-text)" }}
                        >
                          {kd.englishMeaning}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openKanjiDetailPage(kd.kanji)}
                      className="lj-tab-btn"
                    >
                      <span>Open Kanji Page</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div
                      className="rounded-lg border px-3.5 py-2.5"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                      }}
                    >
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        Onyomi (音読み · Compound)
                      </div>
                      <div
                        className="mt-1 font-[var(--font-jp)] text-sm font-bold"
                        style={{ color: "var(--lj-accent)" }}
                      >
                        {kd.onyomi || "—"}
                      </div>
                    </div>

                    <div
                      className="rounded-lg border px-3.5 py-2.5"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                      }}
                    >
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        Kunyomi (訓読み · Native)
                      </div>
                      <div
                        className="mt-1 font-[var(--font-jp)] text-sm font-bold"
                        style={{ color: "var(--lj-text)" }}
                      >
                        {kd.kunyomi || "—"}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div
                      className="rounded-lg border px-3.5 py-2.5"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                      }}
                    >
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        Kanji Urdu Meaning
                      </div>
                      <div
                        dir="rtl"
                        lang="ur"
                        className="mt-1 text-sm font-bold leading-relaxed"
                        style={{
                          color: "var(--lj-accent)",
                          fontFamily: "'Noto Naskh Arabic', sans-serif",
                        }}
                      >
                        {kd.urduMeaning || "—"}
                      </div>
                    </div>

                    <div
                      className="rounded-lg border px-3.5 py-2.5"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                      }}
                    >
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        Kanji Sindhi Meaning
                      </div>
                      <div
                        dir="rtl"
                        lang="sd"
                        className="mt-1 text-sm font-bold leading-relaxed"
                        style={{
                          color: "var(--lj-text)",
                          fontFamily: "'Noto Naskh Arabic', sans-serif",
                        }}
                      >
                        {kd.sindhiMeaning || "—"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {passageMatches.length > 0 && source && (
          <section
            aria-label="Used in This Passage"
            className="rounded-2xl border p-5 sm:p-7 space-y-3.5"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            <div>
              <div
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-accent)" }}
              >
                Used in This Passage ({passageMatches.length})
              </div>
              <p
                className="mt-0.5 text-xs"
                style={{ color: "var(--lj-muted)" }}
              >
                Tap any sentence from「{source.title}」to hear pronunciation.
              </p>
            </div>

            <div className="space-y-2.5">
              {passageMatches.map((sentence, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    speakJapanese(stripFuriganaBrackets(sentence.jp))
                  }
                  className="w-full cursor-pointer rounded-xl border p-4 text-left transition-colors hover:opacity-95"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div
                        className="font-[var(--font-jp)] text-base font-bold leading-loose"
                        style={{ color: "var(--lj-text)" }}
                      >
                        <RubyText
                          text={sentence.jp}
                          showFurigana={showFurigana}
                        />
                      </div>
                      {sentence.romaji && (
                        <div
                          className="text-xs italic"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          {sentence.romaji}
                        </div>
                      )}
                      <div
                        className="text-xs font-medium"
                        style={{ color: "var(--lj-text)" }}
                      >
                        {sentence.en}
                      </div>
                      {sentence.ur && (
                        <div
                          dir="rtl"
                          lang="ur"
                          className="text-xs leading-relaxed"
                          style={{
                            color: "var(--lj-accent)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          {sentence.ur}
                        </div>
                      )}
                    </div>
                    <SpeakerGlyph className="mt-1 h-4 w-4 shrink-0 opacity-75" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  const renderAddWordModal = (source?: { id: string; title: string }) => (
    <DokkaiAddWordModal
      open={addWordModalOpen}
      onClose={() => {
        setAddWordModalOpen(false);
        setEditingDictWord(null);
        setAddWordReadingPrefill("");
      }}
      onSave={handleSaveCustomWord}
      initialWord={addWordPrefill}
      initialReading={addWordReadingPrefill}
      editingEntry={editingDictWord}
      sourceStoryId={source?.id}
      sourceStoryTitle={source?.title}
      existingWordsSet={personalWordSet}
    />
  );

  if (activeEntry) {
    const { story: activeStory, rank, prevStory, nextStory } = activeEntry;
    const rawPages: DokkaiPage[] =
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

    const isSkmPassage = activeStory.sourceBook === "SKM_N4";
    const allSentences = rawPages.flatMap((p) => p.sentences);
    const readerSections: Array<{
      heading?: string;
      sentences: DokkaiSentence[];
      structuredTable?: DokkaiPage["structuredTable"];
    }> = isSkmPassage
      ? rawPages.map((p) => ({
          heading: p.heading,
          sentences: p.sentences,
          structuredTable: p.structuredTable,
        }))
      : (allSentences.length > 4
          ? [
              allSentences.slice(0, Math.ceil(allSentences.length / 2)),
              allSentences.slice(Math.ceil(allSentences.length / 2)),
            ]
          : [allSentences]
        ).map((sentences) => ({ sentences }));

    const mcqs: DokkaiMcq[] =
      activeStory.mcqs && activeStory.mcqs.length > 0
        ? activeStory.mcqs
        : [
            {
              id: `${activeStory.id}-q1`,
              question: activeStory.question,
              options: activeStory.options,
              answerIndex: activeStory.answerIndex,
              explanationRomaji:
                activeStory.sentences[0]?.romaji ||
                "Passage ko ghaur se parhein.",
              explanationEn: activeStory.sentences[0]?.en,
            },
          ];

    const explicitVocab: DokkaiVocabNote[] = rawPages.flatMap(
      (p) => p.vocabNotes || []
    );
    void onlineDictVersion;
    const dictEntries = extractPassageDictionary(allSentences, explicitVocab, 12);
    const qDict = dictFilter.trim().toLowerCase();
    const visibleDict = qDict
      ? dictEntries.filter(
          (d) =>
            d.word.toLowerCase().includes(qDict) ||
            d.reading.toLowerCase().includes(qDict) ||
            d.romaji.toLowerCase().includes(qDict) ||
            d.meaning.toLowerCase().includes(qDict) ||
            (d.meaningUrRo || "").toLowerCase().includes(qDict) ||
            (d.urduMeaning || "").includes(dictFilter.trim()) ||
            (d.sindhiMeaning || "").includes(dictFilter.trim())
        )
      : dictEntries;

    const isRead = completedSet.has(activeStory.id);
    const isSaved = savedSet.has(activeStory.id);
    const isSubmitted = Boolean(submittedStories[activeStory.id]);

    const fullPassageSpeech = allSentences
      .map((s) => stripFuriganaBrackets(s.jp))
      .join(" ");

    const answeredCount = mcqs.filter(
      (q) => typeof quizAnswers[q.id] === "number"
    ).length;
    const correctCount = mcqs.filter(
      (q) => quizAnswers[q.id] === q.answerIndex
    ).length;

    const handleToggleFullPassage = () => {
      if (isPlayingPassage) {
        stopJapaneseSpeech();
        setIsPlayingPassage(false);
        return;
      }
      setIsPlayingPassage(true);
      speakJapanese(fullPassageSpeech, undefined, () => {
        setIsPlayingPassage(false);
      });
    };

    const handleSubmitAnswers = () => {
      if (answeredCount === 0) return;
      setSubmittedStories((prev) => ({ ...prev, [activeStory.id]: true }));
    };

    const handleResetStoryQuiz = () => {
      setSubmittedStories((prev) => ({ ...prev, [activeStory.id]: false }));
      setQuizAnswers((prev) => {
        const next = { ...prev };
        for (const q of mcqs) {
          delete next[q.id];
        }
        return next;
      });
    };

    const cleanTitleJp = stripFuriganaBrackets(activeStory.titleJp);

    const selectedDictIdx = selectedDictWord
      ? dictEntries.findIndex((d) => d.word === selectedDictWord)
      : -1;
    const activeDictEntry: PassageDictEntry | null =
      selectedDictIdx >= 0
        ? dictEntries[selectedDictIdx]
        : customDetailEntry && customDetailEntry.word === selectedDictWord
        ? customDetailEntry
        : null;
    const effectiveDictIdx = selectedDictIdx >= 0 ? selectedDictIdx : 0;
    const effectiveDictList =
      selectedDictIdx >= 0
        ? dictEntries
        : activeDictEntry
        ? [activeDictEntry]
        : dictEntries;

    const passageKanjiList: DokkaiKanjiInfo[] = [];
    const seenKanjiChars = new Set<string>();
    for (const d of dictEntries) {
      for (const kd of d.kanjiDetails) {
        if (!seenKanjiChars.has(kd.kanji)) {
          seenKanjiChars.add(kd.kanji);
          passageKanjiList.push(kd);
        }
      }
    }

    const activeKanjiIdx = selectedKanjiChar
      ? passageKanjiList.findIndex((k) => k.kanji === selectedKanjiChar)
      : -1;
    const activeKanjiInfo: DokkaiKanjiInfo | null = selectedKanjiChar
      ? DOKKAI_KANJI_BANK[selectedKanjiChar] ||
        DOKKAI_EXTRA_KANJI_BANK[selectedKanjiChar] ||
        readCachedOnlineKanji(selectedKanjiChar) ||
        activeDictEntry?.kanjiDetails.find(
          (k) => k.kanji === selectedKanjiChar
        ) ||
        (activeKanjiIdx >= 0 ? passageKanjiList[activeKanjiIdx] : null) || {
          kanji: selectedKanjiChar,
          jlpt: "N3",
          onyomi: "—",
          kunyomi: "—",
          englishMeaning: "—",
          urduMeaning: "",
          sindhiMeaning: "",
          wordCount: 0,
        }
      : null;

    if (!isBookMode && selectedKanjiChar && activeKanjiInfo) {
      return (
        <>
          {renderKanjiDetailView(
            activeKanjiInfo,
            activeKanjiIdx,
            passageKanjiList,
            dictEntries,
            activeDictEntry,
            `Appears in ${cleanTitleJp}`,
            "Back to Passage"
          )}
          {renderAddWordModal({ id: activeStory.id, title: activeStory.titleEn })}
        </>
      );
    }

    if (!isBookMode && activeDictEntry) {
      const stemBase = activeDictEntry.word.replace(/[\u3040-\u309F]+$/, "");
      const passageMatches = allSentences.filter((s) => {
        const plain = stripFuriganaBrackets(s.jp);
        if (plain.includes(activeDictEntry.word)) return true;
        if (
          stemBase.length >= 1 &&
          /[\u4e00-\u9faf\u3400-\u4dbf]/.test(stemBase) &&
          plain.includes(stemBase)
        ) {
          return true;
        }
        return false;
      });

      return (
        <>
          {renderWordDetailView(
            activeDictEntry,
            effectiveDictIdx,
            effectiveDictList,
            "Back to Passage",
            { id: activeStory.id, title: activeStory.titleEn },
            passageMatches
          )}
          {renderAddWordModal({ id: activeStory.id, title: activeStory.titleEn })}
        </>
      );
    }

    const findSentenceInActiveStory = (
      word: string
    ): { jp: string; romaji?: string; en?: string } | undefined => {
      const allSents = [
        ...(activeStory.sentences || []),
        ...((activeStory.pages || []).flatMap((p) => p.sentences || [])),
      ];
      const match = allSents.find((s) =>
        stripFuriganaBrackets(s.jp).includes(word)
      );
      if (!match) return undefined;
      return {
        jp: stripFuriganaBrackets(match.jp),
        romaji: match.romaji,
        en: match.en,
      };
    };

    const openTokenPopup = (
      tok: SentenceWordToken,
      el: HTMLElement,
      sentenceCtx?: { jp: string; romaji?: string; en?: string }
    ) => {
      const rect = el.getBoundingClientRect();
      setTappedWordPopup({
        token: tok,
        anchorRect: {
          top: rect.top,
          left: rect.left,
          bottom: rect.bottom,
          width: rect.width,
        },
        sentence:
          sentenceCtx ||
          findSentenceInActiveStory(tok.entry?.word || tok.surface),
      });
    };

    const renderClickableJpText = (
      jpText: string,
      sentenceCtx?: { jp: string; romaji?: string; en?: string }
    ) => {
      const tokens = tokenizeSentenceWithFurigana(
        jpText,
        explicitVocab,
        personalDict
      );

      return (
        <>
          {tokens.map((tok, tIdx) => {
            if (tok.isPunctuation) {
              return (
                <span key={tIdx} className="select-text">
                  {tok.surface}
                </span>
              );
            }
            const isActiveToken =
              tappedWordPopup?.token.surface === tok.surface &&
              tappedWordPopup?.token.rawJp === tok.rawJp;
            const isSavedWord = !isBookMode && personalWordSet.has(tok.surface);

            return (
              <span
                key={tIdx}
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  openTokenPopup(tok, e.currentTarget, sentenceCtx);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    openTokenPopup(tok, e.currentTarget, sentenceCtx);
                  }
                }}
                title={
                  isBookMode
                    ? "Tap for word meaning"
                    : "Tap for meaning & details"
                }
                className="inline cursor-pointer rounded-[4px] px-[1px] transition-colors hover:bg-indigo-500/12 focus:outline-none focus-visible:ring-1 focus-visible:ring-indigo-400"
                style={{
                  borderBottom: isSavedWord
                    ? "1.5px solid rgba(16, 185, 129, 0.65)"
                    : undefined,
                  backgroundColor: isActiveToken
                    ? "rgba(99, 102, 241, 0.2)"
                    : undefined,
                }}
              >
                <RubyText text={tok.rawJp} showFurigana={showFurigana} />
              </span>
            );
          })}
        </>
      );
    };

    const renderClickableSentence = (sentence: DokkaiSentence, sIdx: number) => {
      return (
        <span key={sIdx} className="inline">
          {renderClickableJpText(sentence.jp, {
            jp: stripFuriganaBrackets(sentence.jp),
            romaji: sentence.romaji,
            en: sentence.en,
          })}
          {!isBookMode && (
            <button
              type="button"
              onClick={() => {
                setIsPlayingPassage(false);
                speakJapanese(stripFuriganaBrackets(sentence.jp));
              }}
              aria-label="Listen to this sentence"
              title="Listen to this sentence"
              className="ml-1 mr-2 inline-flex cursor-pointer items-center justify-center rounded-full p-1 align-middle opacity-40 transition-opacity hover:opacity-100"
              style={{ color: "var(--lj-accent)" }}
            >
              <SpeakerGlyph className="h-3.5 w-3.5" />
            </button>
          )}
        </span>
      );
    };

    const readerTextClass =
      readerSize === "compact"
        ? "text-[1.02rem] sm:text-[1.08rem] leading-[2.2]"
        : readerSize === "large"
        ? "text-[1.24rem] sm:text-[1.38rem] leading-[2.5]"
        : "text-[1.12rem] sm:text-[1.22rem] leading-[2.35]";

    return (
      <>
      <div className="lj-container max-w-3xl space-y-6">
        {/* Clean Reader Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={closeStory}
              className="lj-tab-btn whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isBookMode ? "All Chapters" : "All Passages"}</span>
            </button>
            <span
              className="text-xs font-semibold tabular-nums"
              style={{ color: "var(--lj-muted)" }}
            >
              {isBookMode ? "Ch." : "#"}
              {String(rank).padStart(isBookMode ? 2 : 3, "0")} /{" "}
              {activeEntry.total}
            </span>
          </div>

          {isBookMode ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleFurigana}
                className={`lj-tab-btn whitespace-nowrap ${showFurigana ? "lj-tab-btn--active" : ""}`}
              >
                <span className="font-[var(--font-jp)] font-bold">あ</span>
                <span>{showFurigana ? "Furigana On" : "Furigana Off"}</span>
              </button>
              <div
                className="inline-flex items-center rounded-xl border p-0.5"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-surface)",
                }}
                role="group"
                aria-label="Reading text size"
              >
                {(
                  [
                    ["compact", "A-"],
                    ["comfortable", "A"],
                    ["large", "A+"],
                  ] as Array<[ReaderTextSize, string]>
                ).map(([sizeId, label]) => (
                  <button
                    key={sizeId}
                    type="button"
                    onClick={() => handleChangeReaderSize(sizeId)}
                    className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition-colors"
                    style={
                      readerSize === sizeId
                        ? {
                            background: "var(--lj-accent)",
                            color: "#ffffff",
                          }
                        : {
                            color: "var(--lj-muted)",
                          }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openMyDictionary}
                className="lj-tab-btn whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>My Dictionary ({personalDict.length})</span>
              </button>
              <button
                type="button"
                onClick={() => toggleSaveStory(activeStory.id)}
                aria-label={isSaved ? "Remove bookmark" : "Bookmark passage"}
                className="lj-tab-btn whitespace-nowrap"
              >
                <Star
                  className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-400 text-amber-400" : ""}`}
                />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleMarkCompleted(activeStory.id)}
                aria-pressed={isRead}
                className={`ns-tick-btn ${isRead ? "checked" : ""}`}
                style={
                  isRead
                    ? {
                        background: "#10B981",
                        borderColor: "#059669",
                        color: "#FFFFFF",
                        width: "auto",
                        paddingLeft: "0.75rem",
                        paddingRight: "0.85rem",
                        gap: "0.35rem",
                      }
                    : {
                        width: "auto",
                        paddingLeft: "0.75rem",
                        paddingRight: "0.85rem",
                        gap: "0.35rem",
                      }
                }
                title={
                  isRead
                    ? "Marked as Read & Understood — click to untick"
                    : "Tick when you finish reading & understanding"
                }
              >
                <Check className="h-3.5 w-3.5" />
                <span className="text-xs font-bold whitespace-nowrap">
                  {isRead ? "Read" : "Mark Read"}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Calm Article Header */}
        <header className="space-y-2 pt-1">
          <div
            className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide"
            style={{ color: "var(--lj-accent)" }}
          >
            <span>
              {isSkmPassage
                ? activeStory.skmUnitLabel || "Shin Kanzen Master N4"
                : "JFT Reading"}
            </span>
            {activeStory.skmSectionNumber && (
              <>
                <span style={{ color: "var(--lj-muted)" }}>·</span>
                <span>{activeStory.skmSectionNumber}</span>
              </>
            )}
            {!isBookMode && (
              <>
                <span style={{ color: "var(--lj-muted)" }}>·</span>
                <span style={{ color: "var(--lj-muted)" }}>
                  {activeStory.genres.join(" / ")} · {mcqs.length} MCQs
                </span>
              </>
            )}
          </div>
          <h2
            className="font-[var(--font-jp)] text-2xl sm:text-3xl font-bold leading-snug"
            style={{ color: "var(--lj-text)" }}
          >
            {renderClickableJpText(activeStory.titleJp)}
          </h2>
          {!isBookMode && (
            <p
              className="text-sm sm:text-base font-medium"
              style={{ color: "var(--lj-muted)" }}
            >
              {activeStory.titleEn}
            </p>
          )}
        </header>

        {/* Single Breathable Reading Canvas */}
        <section
          aria-label="Reading Passage"
          className="rounded-2xl border overflow-hidden"
          style={{
            borderColor:
              !isBookMode && isRead
                ? "rgba(16, 185, 129, 0.45)"
                : "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
            color: "var(--lj-text)",
          }}
        >
          {/* Slim Control Bar */}
          {!isBookMode && (
            <div
              className="flex flex-wrap items-center justify-between gap-2.5 border-b px-5 py-3 sm:px-8"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--lj-inset)",
              }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleFullPassage}
                  className={`lj-tab-btn whitespace-nowrap ${isPlayingPassage ? "lj-tab-btn--active" : ""}`}
                >
                  {isPlayingPassage ? (
                    <Square className="h-3.5 w-3.5" />
                  ) : (
                    <SpeakerGlyph className="h-3.5 w-3.5" />
                  )}
                  <span>{isPlayingPassage ? "Stop" : "Listen"}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleFurigana}
                  className={`lj-tab-btn whitespace-nowrap ${showFurigana ? "lj-tab-btn--active" : ""}`}
                >
                  <span className="font-[var(--font-jp)] font-bold">あ</span>
                  <span>{showFurigana ? "Furigana On" : "Furigana Off"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`lj-tab-btn whitespace-nowrap ${showTranslation ? "lj-tab-btn--active" : ""}`}
                >
                  {showTranslation ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span>{showTranslation ? "Hide Meaning" : "Translation"}</span>
                </button>
              </div>

              {/* Reader Text Size Stepper */}
              <div
                className="inline-flex items-center rounded-xl border p-0.5"
                style={{
                  borderColor: "var(--lj-border)",
                  background: "var(--lj-surface)",
                }}
                role="group"
                aria-label="Reading text size"
              >
                {(
                  [
                    ["compact", "A-"],
                    ["comfortable", "A"],
                    ["large", "A+"],
                  ] as Array<[ReaderTextSize, string]>
                ).map(([sizeId, label]) => (
                  <button
                    key={sizeId}
                    type="button"
                    onClick={() => handleChangeReaderSize(sizeId)}
                    className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition-colors"
                    style={
                      readerSize === sizeId
                        ? {
                            background: "var(--lj-accent)",
                            color: "#ffffff",
                          }
                        : {
                            color: "var(--lj-muted)",
                          }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Open Paper Reading Surface */}
          <div className="px-5 py-6 sm:px-9 sm:py-8 space-y-6">
            {isBookMode ? (
              activeStory.strategyTip?.jp && (
                <div
                  className="rounded-xl border px-4 py-3 font-[var(--font-jp)] text-sm font-medium leading-loose"
                  style={{
                    borderColor: "var(--lj-border)",
                    background: "var(--lj-inset)",
                    color: "var(--lj-text)",
                  }}
                >
                  {renderClickableJpText(activeStory.strategyTip.jp)}
                </div>
              )
            ) : (
              activeStory.strategyTip && (
                <div
                  className="rounded-xl px-4 py-3 text-xs leading-relaxed space-y-1"
                  style={{
                    background: "rgba(99, 102, 241, 0.08)",
                    color: "var(--lj-text)",
                  }}
                >
                  <div
                    className="font-bold text-[11px]"
                    style={{ color: "var(--lj-accent)" }}
                  >
                    Reading Tip
                  </div>
                  {activeStory.strategyTip.jp && (
                    <div className="font-[var(--font-jp)] font-semibold">
                      {renderClickableJpText(activeStory.strategyTip.jp)}
                    </div>
                  )}
                  <div>{activeStory.strategyTip.en}</div>
                  {activeStory.strategyTip.urRo && (
                    <div style={{ color: "var(--lj-muted)" }}>
                      {activeStory.strategyTip.urRo}
                    </div>
                  )}
                </div>
              )
            )}

            {readerSections.map((section, pIdx) => {
              const paraSentences = section.sentences;
              return (
                <div key={pIdx} className="space-y-4">
                  {section.heading &&
                    section.heading !== activeStory.titleEn && (
                      <div
                        className="border-b pb-1.5 font-[var(--font-jp)] text-xs font-bold tracking-wide"
                        style={{
                          borderColor: "var(--lj-border)",
                          color: "var(--lj-accent)",
                        }}
                      >
                        {renderClickableJpText(section.heading)}
                      </div>
                    )}

                  {paraSentences.length > 0 && (isBookMode || !showTranslation) && (
                    <p
                      className={`font-[var(--font-jp)] font-medium ${readerTextClass}`}
                      style={{ color: "var(--lj-text)" }}
                    >
                      {paraSentences.map((sentence, sIdx) =>
                        renderClickableSentence(sentence, sIdx)
                      )}
                    </p>
                  )}

                  {!isBookMode && paraSentences.length > 0 && showTranslation && (
                    <div className="space-y-4">
                      {paraSentences.map((sentence, sIdx) => (
                        <div key={sIdx} className="space-y-1.5">
                          <p
                            className={`font-[var(--font-jp)] font-medium ${readerTextClass}`}
                            style={{ color: "var(--lj-text)" }}
                          >
                            {renderClickableSentence(sentence, sIdx)}
                          </p>
                          <div
                            className="border-l pl-3.5 space-y-0.5 text-sm"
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
                            {(explanationLang === "all" ||
                              explanationLang === "en") && (
                              <div
                                className="font-medium leading-relaxed"
                                style={{ color: "var(--lj-text)" }}
                              >
                                {sentence.en}
                              </div>
                            )}
                            {(explanationLang === "all" ||
                              explanationLang === "ur") &&
                              sentence.ur && (
                                <div
                                  dir="rtl"
                                  lang="ur"
                                  className="leading-relaxed"
                                  style={{
                                    color: "var(--lj-accent)",
                                    fontFamily: "'Noto Naskh Arabic', sans-serif",
                                  }}
                                >
                                  {sentence.ur}
                                </div>
                              )}
                            {(explanationLang === "all" ||
                              explanationLang === "sd") &&
                              sentence.sd && (
                                <div
                                  dir="rtl"
                                  lang="sd"
                                  className="leading-relaxed"
                                  style={{
                                    color: "var(--lj-muted)",
                                    fontFamily: "'Noto Naskh Arabic', sans-serif",
                                  }}
                                >
                                  {sentence.sd}
                                </div>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.structuredTable && (
                    <div
                      className="overflow-x-auto rounded-xl border"
                      style={{
                        borderColor: "var(--lj-border)",
                        background: "var(--lj-surface)",
                      }}
                    >
                      {section.structuredTable.title && (
                        <div
                          className="border-b px-3.5 py-2 font-[var(--font-jp)] text-xs font-bold"
                          style={{
                            borderColor: "var(--lj-border)",
                            color: "var(--lj-accent)",
                          }}
                        >
                          {renderClickableJpText(section.structuredTable.title)}
                        </div>
                      )}
                      <table className="w-full border-collapse text-left text-xs sm:text-sm">
                        {section.structuredTable.headers &&
                          section.structuredTable.headers.length > 0 && (
                            <thead>
                              <tr
                                style={{
                                  background: "var(--lj-inset)",
                                  borderBottom: "1px solid var(--lj-border)",
                                }}
                              >
                                {section.structuredTable.headers.map(
                                  (hCell, hIdx) => (
                                    <th
                                      key={hIdx}
                                      className="px-3.5 py-2 font-[var(--font-jp)] font-bold whitespace-nowrap"
                                      style={{ color: "var(--lj-accent)" }}
                                    >
                                      {renderClickableJpText(hCell)}
                                    </th>
                                  )
                                )}
                              </tr>
                            </thead>
                          )}
                        <tbody>
                          {section.structuredTable.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              style={{
                                borderTop:
                                  rIdx > 0 ||
                                  (section.structuredTable?.headers?.length ??
                                    0) > 0
                                    ? "1px solid var(--lj-border)"
                                    : undefined,
                              }}
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="px-3.5 py-2.5 font-[var(--font-jp)] align-top leading-relaxed"
                                  style={{ color: "var(--lj-text)" }}
                                >
                                  {renderClickableJpText(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}

            {!isBookMode && (
              <div
                className="pt-2 text-[11px]"
                style={{ color: "var(--lj-muted)" }}
              >
                Tip: Tap any word in the passage to view meaning and save it to My Dictionary.
              </div>
            )}
          </div>
        </section>

        {/* Clean Comprehension Questions */}
        {isBookMode ? (
          <section
            aria-label="問題"
            className="rounded-2xl border p-5 sm:p-8"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            <div
              className="mb-5 border-b pb-3"
              style={{ borderColor: "var(--lj-border)" }}
            >
              <h3
                className="font-[var(--font-jp)] text-sm font-bold tracking-wider"
                style={{ color: "var(--lj-accent)" }}
              >
                問題
              </h3>
            </div>

            <div className="divide-y" style={{ borderColor: "var(--lj-border)" }}>
              {mcqs.map((q, qIdx) => (
                <div
                  key={q.id}
                  className={qIdx > 0 ? "pt-6 mt-6" : ""}
                  style={{ borderColor: "var(--lj-border)" }}
                >
                  <h4
                    className="font-[var(--font-jp)] text-base font-bold leading-relaxed sm:text-[1.08rem]"
                    style={{ color: "var(--lj-text)" }}
                  >
                    <span
                      className="mr-2 font-[var(--font-mono)] text-sm tabular-nums"
                      style={{ color: "var(--lj-accent)" }}
                    >
                      {qIdx + 1}.
                    </span>
                    {renderClickableJpText(q.question)}
                  </h4>

                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className="flex min-h-[46px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium"
                        style={{
                          borderColor: "var(--lj-border)",
                          background: "var(--lj-inset)",
                          color: "var(--lj-text)",
                        }}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums"
                          style={{
                            color: "var(--lj-muted)",
                            background: "var(--lj-surface)",
                          }}
                        >
                          {optIdx + 1}
                        </span>
                        <span className="flex-1 font-[var(--font-jp)] leading-relaxed">
                          {renderClickableJpText(opt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
        <section
          aria-label="Comprehension Questions"
          className="rounded-2xl border p-5 sm:p-8"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div
            className="mb-5 flex flex-wrap items-center justify-between gap-2.5 border-b pb-3.5"
            style={{ borderColor: "var(--lj-border)" }}
          >
            <div>
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-accent)" }}
              >
                Comprehension Check · 問題 ({mcqs.length})
              </h3>
              <p
                className="mt-0.5 text-xs"
                style={{ color: "var(--lj-muted)" }}
              >
                {isSubmitted
                  ? `Score: ${correctCount} / ${mcqs.length}`
                  : "Choose an option and check your understanding."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowQuestionEn((v) => !v)}
                className={`lj-tab-btn whitespace-nowrap ${showQuestionEn ? "lj-tab-btn--active" : ""}`}
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{showQuestionEn ? "Hide Hints" : "Question Hint"}</span>
              </button>

              {(answeredCount > 0 || isSubmitted) && (
                <button
                  type="button"
                  onClick={handleResetStoryQuiz}
                  className="lj-tab-btn whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--lj-border)" }}>
            {mcqs.map((q, qIdx) => {
              const chosenAnswer = quizAnswers[q.id];
              const isSelectedAny = typeof chosenAnswer === "number";
              const isQuestionCorrect =
                isSubmitted && isSelectedAny && chosenAnswer === q.answerIndex;

              return (
                <div
                  key={q.id}
                  className={qIdx > 0 ? "pt-6 mt-6" : ""}
                  style={{ borderColor: "var(--lj-border)" }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4
                        className="font-[var(--font-jp)] text-base font-bold leading-relaxed sm:text-[1.08rem]"
                        style={{ color: "var(--lj-text)" }}
                      >
                        <span
                          className="mr-2 font-[var(--font-mono)] text-sm tabular-nums"
                          style={{ color: "var(--lj-accent)" }}
                        >
                          Q{qIdx + 1}.
                        </span>
                        {renderClickableJpText(q.question)}
                      </h4>
                      {showQuestionEn && q.questionEn && (
                        <p
                          className="mt-1 text-xs font-medium"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          {q.questionEn}
                        </p>
                      )}
                    </div>

                    {isSubmitted && (
                      <span
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-bold"
                        style={{
                          color: isQuestionCorrect ? "#059669" : "#E11D48",
                        }}
                      >
                        {isQuestionCorrect ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isQuestionCorrect
                            ? "Correct"
                            : isSelectedAny
                            ? "Incorrect"
                            : "Not Answered"}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = chosenAnswer === optIdx;
                      const isRightOption = optIdx === q.answerIndex;
                      let borderCol = "var(--lj-border)";
                      let bgCol = "var(--lj-inset)";

                      if (!isSubmitted && isChosen) {
                        borderCol = "var(--lj-accent)";
                        bgCol = "rgba(99, 102, 241, 0.12)";
                      } else if (isSubmitted) {
                        if (isRightOption) {
                          borderCol = "#10B981";
                          bgCol = "rgba(16, 185, 129, 0.14)";
                        } else if (isChosen) {
                          borderCol = "#F43F5E";
                          bgCol = "rgba(244, 63, 94, 0.14)";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() =>
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [q.id]: optIdx,
                            }))
                          }
                          className="flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-default"
                          style={{
                            borderColor: borderCol,
                            background: bgCol,
                            color: "var(--lj-text)",
                          }}
                        >
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums"
                            style={{
                              color:
                                isSubmitted && isRightOption
                                  ? "#059669"
                                  : isSubmitted && isChosen
                                  ? "#E11D48"
                                  : !isSubmitted && isChosen
                                  ? "var(--lj-accent)"
                                  : "var(--lj-muted)",
                              background: "var(--lj-surface)",
                            }}
                          >
                            {OPTION_LETTERS[optIdx] || optIdx + 1}
                          </span>
                          <span className="flex-1 font-[var(--font-jp)] leading-relaxed">
                            <RubyText text={opt} showFurigana={showFurigana} />
                          </span>
                          {isSubmitted && isRightOption && (
                            <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                          )}
                          {isSubmitted && isChosen && !isRightOption && (
                            <X className="h-4 w-4 shrink-0 text-rose-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isSubmitted && (
                    <div
                      className="mt-3 border-l pl-3.5 text-xs leading-relaxed"
                      style={{
                        borderColor: "var(--lj-border)",
                        color: "var(--lj-text)",
                      }}
                    >
                      <div>
                        <strong style={{ color: "var(--lj-accent)" }}>
                          Explanation:
                        </strong>{" "}
                        {q.explanationRomaji}
                      </div>
                      {q.explanationEn && (
                        <div
                          className="mt-1"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          {q.explanationEn}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
            style={{ borderColor: "var(--lj-border)" }}
          >
            {!isSubmitted ? (
              <>
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--lj-muted)" }}
                >
                  {answeredCount}/{mcqs.length} selected
                </span>
                <button
                  type="button"
                  disabled={answeredCount === 0}
                  onClick={handleSubmitAnswers}
                  className="lj-cta-btn disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Check Answers ({answeredCount}/{mcqs.length})</span>
                </button>
              </>
            ) : (
              <>
                <span
                  className="text-sm font-bold tabular-nums"
                  style={{ color: "var(--lj-text)" }}
                >
                  Score: {correctCount} / {mcqs.length} Correct
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetStoryQuiz}
                    className="lj-tab-btn"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMarkCompleted(activeStory.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors"
                    style={
                      isRead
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
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isRead ? "Marked Read ✓" : "Mark as Read"}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
        )}

        {/* Clean Passage Vocabulary List */}
        {!isBookMode && (
        <section
          ref={dictSectionRef}
          aria-label="Passage Vocabulary"
          className="scroll-mt-4 rounded-2xl border p-5 sm:p-8"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div
            className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b pb-3.5"
            style={{ borderColor: "var(--lj-border)" }}
          >
            <div>
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--lj-accent)" }}
              >
                Key Words · 単語 ({dictEntries.length})
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {dictFilter.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const q = dictFilter.trim();
                    setTappedWordPopup({
                      token: {
                        surface: q,
                        rawJp: q,
                        reading: q,
                        romaji: kanaToRomaji(q),
                        isPunctuation: false,
                        entry: null,
                      },
                      anchorRect: { top: 0, left: 0, bottom: 0, width: 0 },
                    });
                  }}
                  className="lj-tab-btn whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Lookup Online</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const selected =
                    typeof window !== "undefined"
                      ? window.getSelection()?.toString().trim() || ""
                      : "";
                  openAddWordModal(selected || dictFilter.trim());
                }}
                className="lj-tab-btn whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Word</span>
              </button>
              <div
                className="relative flex w-full items-center sm:w-48 rounded-xl border px-3 py-1.5"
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
                  value={dictFilter}
                  onChange={(e) => setDictFilter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && dictFilter.trim() && visibleDict.length === 0) {
                      e.preventDefault();
                      const q = dictFilter.trim();
                      setTappedWordPopup({
                        token: {
                          surface: q,
                          rawJp: q,
                          reading: q,
                          romaji: kanaToRomaji(q),
                          isPunctuation: false,
                          entry: null,
                        },
                        anchorRect: { top: 0, left: 0, bottom: 0, width: 0 },
                      });
                    }
                  }}
                  placeholder="Filter or lookup word..."
                  aria-label="Filter passage dictionary"
                  className="w-full bg-transparent text-xs outline-none"
                  style={{ color: "var(--lj-text)" }}
                />
              </div>
            </div>
          </div>

          {visibleDict.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs" style={{ color: "var(--lj-muted)" }}>
                No key words match "{dictFilter}".
              </p>
              {dictFilter.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const q = dictFilter.trim();
                    setTappedWordPopup({
                      token: {
                        surface: q,
                        rawJp: q,
                        reading: q,
                        romaji: kanaToRomaji(q),
                        isPunctuation: false,
                        entry: null,
                      },
                      anchorRect: { top: 0, left: 0, bottom: 0, width: 0 },
                    });
                  }}
                  className="lj-tab-btn text-xs whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Look up「{dictFilter.trim()}」online</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleDict.map((entry, dIdx) => {
                const isWordSaved = personalWordSet.has(entry.word);
                return (
                <div
                  key={`${entry.word}-${dIdx}`}
                  className="flex items-start justify-between gap-2.5 rounded-xl border px-4 py-3 transition-colors"
                  style={{
                    borderColor: isWordSaved
                      ? "rgba(16, 185, 129, 0.55)"
                      : "var(--lj-border)",
                    background: "var(--lj-inset)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => openDictWordPage(entry.word)}
                    className="min-w-0 flex-1 cursor-pointer space-y-1 text-left"
                  >
                    <div
                      className="font-[var(--font-jp)] text-base font-bold"
                      style={{ color: "var(--lj-text)" }}
                    >
                      {entry.word}{" "}
                      <span
                        className="text-xs font-normal"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        ({entry.reading})
                      </span>
                    </div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: "var(--lj-text)" }}
                    >
                      {entry.meaning}
                      {showRomaji && entry.romaji ? (
                        <span
                          className="ml-1.5 italic"
                          style={{ color: "var(--lj-muted)" }}
                        >
                          · {entry.romaji}
                        </span>
                      ) : null}
                    </div>
                    {(explanationLang === "all" || explanationLang === "ur") &&
                      entry.urduMeaning && (
                        <div
                          dir="rtl"
                          lang="ur"
                          className="text-xs leading-relaxed"
                          style={{
                            color: "var(--lj-accent)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          {entry.urduMeaning}
                        </div>
                      )}
                    {(explanationLang === "all" || explanationLang === "sd") &&
                      entry.sindhiMeaning && (
                        <div
                          dir="rtl"
                          lang="sd"
                          className="text-xs leading-relaxed"
                          style={{
                            color: "var(--lj-muted)",
                            fontFamily: "'Noto Naskh Arabic', sans-serif",
                          }}
                        >
                          {entry.sindhiMeaning}
                        </div>
                      )}
                  </button>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(entry.word)}
                      aria-label={`Pronounce ${entry.word}`}
                      title="Listen"
                      className="cursor-pointer rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100"
                      style={{
                        background: "var(--lj-surface)",
                        color: "var(--lj-text)",
                      }}
                    >
                      <SpeakerGlyph className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        togglePersonalWord(entry, {
                          id: activeStory.id,
                          title: activeStory.titleEn,
                          sentence: findSentenceInActiveStory(entry.word),
                        })
                      }
                      aria-label={
                        isWordSaved
                          ? `Remove ${entry.word} from My Dictionary`
                          : `Add ${entry.word} to My Dictionary`
                      }
                      title={
                        isWordSaved
                          ? "Saved in My Dictionary"
                          : "Save to My Dictionary"
                      }
                      className="cursor-pointer rounded-lg border p-1.5 transition-colors"
                      style={
                        isWordSaved
                          ? {
                              borderColor: "#10B981",
                              background: "rgba(16, 185, 129, 0.16)",
                              color: "#059669",
                            }
                          : {
                              borderColor: "var(--lj-border)",
                              background: "var(--lj-surface)",
                              color: "var(--lj-accent)",
                            }
                      }
                    >
                      {isWordSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </section>
        )}

        {/* Bottom Chapter/Passage Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={!prevStory}
            onClick={() => {
              if (prevStory) openStory(prevStory.id);
            }}
            className="lj-tab-btn disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{isBookMode ? "Previous Chapter" : "Previous Passage"}</span>
          </button>

          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: "var(--lj-muted)" }}
          >
            {isBookMode ? "Chapter" : "Passage"} {rank} of {activeEntry.total}
          </span>

          <button
            type="button"
            onClick={() => {
              stopJapaneseSpeech();
              if (!isBookMode && !completedSet.has(activeStory.id)) {
                setMarkCompleted(activeStory.id, true);
              }
              if (nextStory) {
                openStory(nextStory.id);
              } else {
                closeStory();
              }
            }}
            className="lj-cta-btn"
          >
            <span>
              {isBookMode
                ? nextStory
                  ? "Next Chapter"
                  : "All Chapters"
                : nextStory
                ? "Finish & Next Passage"
                : "Finish & Mark Read"}
            </span>
            {nextStory && <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <DokkaiWordPopover
        token={tappedWordPopup?.token || null}
        anchorRect={tappedWordPopup?.anchorRect || null}
        showFurigana={showFurigana}
        showRomaji={showRomaji}
        explanationLang={explanationLang}
        simpleMeaningOnly={isBookMode}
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
        onClose={() => setTappedWordPopup(null)}
        onToggleSave={(entry) =>
          togglePersonalWord(entry, {
            id: activeStory.id,
            title: activeStory.titleEn,
            sentence:
              tappedWordPopup?.sentence ||
              findSentenceInActiveStory(entry.word),
          })
        }
        onOpenAddCustom={(word, reading) => {
          setTappedWordPopup(null);
          const existing = personalWordByText.get(word) || null;
          openAddWordModal(existing ? "" : word, existing, existing ? "" : reading);
        }}
        onOpenFullWord={(entry) => openDictWordPage(entry.word, entry)}
        onOpenKanji={(kanjiChar) => openKanjiDetailPage(kanjiChar)}
        onOnlineWordResolved={handleOnlineWordResolved}
      />
      {!isBookMode && renderAddWordModal({ id: activeStory.id, title: activeStory.titleEn })}
      </>
    );
  }

  // Personal Dictionary Word & Kanji Detail Pages (when browsing My Dictionary)
  if (!isBookMode && dokkaiTab === "dictionary" && (selectedKanjiChar || selectedDictWord)) {
    const selectedIdx = selectedDictWord
      ? personalDictEntries.findIndex((d) => d.word === selectedDictWord)
      : -1;
    const activeDictEntry =
      selectedIdx >= 0 ? personalDictEntries[selectedIdx] : null;
    const dictKanjiList: DokkaiKanjiInfo[] = [];
    const seenDictKanji = new Set<string>();
    for (const d of personalDictEntries) {
      for (const kd of d.kanjiDetails) {
        if (!seenDictKanji.has(kd.kanji)) {
          seenDictKanji.add(kd.kanji);
          dictKanjiList.push(kd);
        }
      }
    }
    const activeKanjiIdx = selectedKanjiChar
      ? dictKanjiList.findIndex((k) => k.kanji === selectedKanjiChar)
      : -1;
    const activeKanjiInfo: DokkaiKanjiInfo | null = selectedKanjiChar
      ? DOKKAI_KANJI_BANK[selectedKanjiChar] ||
        DOKKAI_EXTRA_KANJI_BANK[selectedKanjiChar] ||
        readCachedOnlineKanji(selectedKanjiChar) ||
        activeDictEntry?.kanjiDetails.find(
          (k) => k.kanji === selectedKanjiChar
        ) ||
        (activeKanjiIdx >= 0 ? dictKanjiList[activeKanjiIdx] : null) || {
          kanji: selectedKanjiChar,
          jlpt: "N3",
          onyomi: "—",
          kunyomi: "—",
          englishMeaning: "—",
          urduMeaning: "",
          sindhiMeaning: "",
          wordCount: 0,
        }
      : null;

    if (selectedKanjiChar && activeKanjiInfo) {
      return (
        <>
          {renderKanjiDetailView(
            activeKanjiInfo,
            activeKanjiIdx,
            dictKanjiList,
            personalDictEntries,
            activeDictEntry,
            "Saved in My Dictionary",
            "Back to Dictionary"
          )}
          {renderAddWordModal()}
        </>
      );
    }

    if (activeDictEntry) {
      const savedMeta = personalWordByText.get(activeDictEntry.word);
      return (
        <>
          {renderWordDetailView(
            activeDictEntry,
            selectedIdx,
            personalDictEntries,
            "Back to Dictionary",
            savedMeta?.sourceStoryId && savedMeta?.sourceStoryTitle
              ? { id: savedMeta.sourceStoryId, title: savedMeta.sourceStoryTitle }
              : undefined
          )}
          {renderAddWordModal()}
        </>
      );
    }
  }

  const pctRead = stats.ALL
    ? Math.round((stats.MARKED / stats.ALL) * 100)
    : 0;

  return (
    <>
    <div className="lj-container space-y-5">
      {/* Top Studio Bar */}
      {!isBookMode && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 sm:px-5"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            boxShadow: "var(--neu-raised-sm)",
          }}
        >
          <div className="lj-tab-row">
            <button
              type="button"
              onClick={() => setDokkaiTab("passages")}
              className={`lj-tab-btn whitespace-nowrap ${dokkaiTab === "passages" ? "lj-tab-btn--active" : ""}`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Passages ({stats.ALL})</span>
            </button>
            <button
              type="button"
              onClick={() => setDokkaiTab("dictionary")}
              className={`lj-tab-btn whitespace-nowrap ${dokkaiTab === "dictionary" ? "lj-tab-btn--active" : ""}`}
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>My Dictionary ({personalDict.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openAddWordModal()}
            className="lj-cta-btn"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Word to Dictionary</span>
          </button>
        </div>
      )}

      {!isBookMode && dokkaiTab === "dictionary" ? (
        <DokkaiDictionaryView
          words={enrichedPersonalDict}
          showFurigana={showFurigana}
          showRomaji={showRomaji}
          explanationLang={explanationLang}
          onOpenAddModal={(prefill) => openAddWordModal(prefill || "")}
          onEditWord={(entry) => openAddWordModal("", entry)}
          onToggleRemembered={handleToggleRememberedWord}
          onDeleteWord={handleDeletePersonalWord}
          onOpenWordDetail={(entry) => openDictWordPage(entry.word)}
          onOpenSourceStory={(storyId) => openStory(storyId)}
          onQuickAddBuiltIn={(entry) => togglePersonalWord(entry)}
          onOpenImportModal={() => setBulkImportOpen(true)}
        />
      ) : isBookMode ? (
        <>
          {/* Clean Textbook Header & Unit Navigation */}
          <div
            className="rounded-2xl border p-5 sm:p-6 space-y-4"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--neu-surface-grad)",
              boxShadow: "var(--neu-raised-sm)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div
                  className="text-[11px] font-bold uppercase tracking-widest"
                  style={{ color: "var(--lj-accent)" }}
                >
                  書籍 · JLPT N4 · 全{stats.ALL}課
                </div>
                <h2
                  className="font-[var(--font-jp)] text-xl sm:text-2xl font-bold"
                  style={{ color: "var(--lj-text)" }}
                >
                  新完全マスター 読解 日本語能力試験 N4
                </h2>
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
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters, units..."
                  aria-label="Search book chapters"
                  className="w-full bg-transparent text-xs outline-none"
                  style={{ color: "var(--lj-text)" }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {SKM_UNIT_TABS.map(([subId, subLabel]) => (
                <button
                  key={subId}
                  type="button"
                  onClick={() => setSkmSubFilter(subId)}
                  className={`lj-tab-btn text-[11px] ${skmSubFilter === subId ? "lj-tab-btn--active" : ""}`}
                >
                  {subLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Clean Textbook Chapter List */}
          {filteredStories.length === 0 ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm"
              style={{
                borderColor: "var(--lj-border)",
                background: "var(--neu-surface-grad)",
                color: "var(--lj-muted)",
              }}
            >
              No chapters match this filter. Try clearing the search or choosing another unit.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredStories.map(({ story, rank }) => {
                const cleanJp = stripFuriganaBrackets(story.titleJp);

                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => openStory(story.id)}
                    className="flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-4 sm:p-5 text-left transition-transform hover:-translate-y-0.5"
                    style={{
                      borderColor: "var(--lj-border)",
                      background: "var(--neu-surface-grad)",
                      boxShadow: "var(--neu-raised-sm)",
                    }}
                  >
                    <div
                      className="font-[var(--font-mono)] text-xs font-bold tabular-nums"
                      style={{ color: "var(--lj-accent)" }}
                    >
                      Ch. {String(rank).padStart(2, "0")} ·{" "}
                      {story.skmSectionNumber ||
                        story.skmUnitLabel ||
                        "SKM N4"}
                    </div>

                    <div>
                      <h3
                        className="font-[var(--font-jp)] text-base sm:text-lg font-bold leading-snug"
                        style={{ color: "var(--lj-text)" }}
                      >
                        {cleanJp}
                      </h3>
                      <div
                        className="mt-0.5 text-xs font-medium"
                        style={{ color: "var(--lj-muted)" }}
                      >
                        {story.titleEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
      <>
      {/* JFT Topic Filter & Read-Progress Toolbar */}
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
                ["DAILY", `Daily Life (${stats.DAILY})`],
                ["WORK_FOOD", `Work & Food (${stats.WORK_FOOD})`],
                ["TRAVEL", `Transport & Travel (${stats.TRAVEL})`],
                ["SCHOOL_LIFE", `School & Hobbies (${stats.SCHOOL_LIFE})`],
                ["CULTURE", `Culture (${stats.CULTURE})`],
                ["UNREAD", `Unread (${stats.UNREAD})`],
                ["MARKED", `Understood ✓ (${stats.MARKED})`],
                ["SAVED", `Saved ★ (${stats.SAVED})`],
              ] as Array<[TopicFilter, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTopicFilter(id);
                  setVisibleLimit(PAGE_BATCH_SIZE);
                }}
                className={`lj-tab-btn ${topicFilter === id ? "lj-tab-btn--active" : ""}`}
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
              placeholder="Search JFT stories..."
              aria-label="Search Dokkai passages"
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
              Showing {shownStories.length} of {filteredStories.length} reading passages
            </span>
            <span className="tabular-nums">
              {stats.MARKED} / {stats.ALL} Read & Understood ({pctRead}%)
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
          All Topics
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

      {/* Passage Cards Grid */}
      {shownStories.length === 0 ? (
        <div
          className="rounded-2xl border p-8 text-center text-sm"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--neu-surface-grad)",
            color: "var(--lj-muted)",
          }}
        >
          No passages match this filter. Try clearing the search or choosing another topic.
        </div>
      ) : (
        <>
          <div className="ns-c2k-grid">
            {shownStories.map(({ story, rank }) => {
              const isRead = completedSet.has(story.id);
              const isSaved = savedSet.has(story.id);
              const mcqCount = story.mcqs?.length || 1;
              const cleanJp = stripFuriganaBrackets(story.titleJp);

              return (
                <article
                  key={story.id}
                  className={`ns-story-card lj-cv-card ${isRead ? "memorized" : ""}`}
                  style={
                    isRead
                      ? {
                          borderColor: "#10B981",
                          boxShadow:
                            "0 0 0 1px rgba(16, 185, 129, 0.35), 0 10px 26px -10px rgba(16, 185, 129, 0.28)",
                        }
                      : undefined
                  }
                >
                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span
                        className="font-[var(--font-mono)] text-xs font-bold tabular-nums"
                        style={{ color: isRead ? "#059669" : "var(--lj-muted)" }}
                      >
                        #{String(rank).padStart(3, "0")} · {story.genres[0] || "JFT"}
                        {isRead ? " · ✓ Read" : ""}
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
                          aria-label={isSaved ? "Unsave passage" : "Save passage"}
                          title={isSaved ? "Saved" : "Save passage"}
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
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                          style={{
                            background: isRead
                              ? "rgba(5, 150, 105, 0.92)"
                              : "rgba(0, 0, 0, 0.72)",
                          }}
                        >
                          {isRead ? "✓ Understood" : "JFT A2 · N4"}
                        </span>
                        <span className="rounded-md bg-black/72 px-2 py-0.5 text-[10px] font-semibold text-white/90 tabular-nums">
                          Passage · {mcqCount} MCQs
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
                      <span>
                        {isRead
                          ? "Understood ✓ · Review"
                          : "Read Passage & MCQs"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMarkCompleted(story.id)}
                      aria-label={
                        isRead
                          ? "Untick read highlight"
                          : "Tick to highlight as read and understood"
                      }
                      title={
                        isRead
                          ? "Highlighted as Read & Understood"
                          : "Tick to highlight as Read"
                      }
                      className={`ns-tick-btn ${isRead ? "checked" : ""}`}
                      style={
                        isRead
                          ? {
                              background: "#10B981",
                              borderColor: "#059669",
                              color: "#FFFFFF",
                            }
                          : undefined
                      }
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
      </>
      )}
    </div>
    {renderAddWordModal()}
    <BulkImportWordsModal
      open={bulkImportOpen}
      onClose={() => setBulkImportOpen(false)}
      onImportWords={handleBulkImportWords}
      sourceTitle={isBookMode ? "Book Dictionary" : "Dokkai Dictionary"}
    />
    </>
  );
}
