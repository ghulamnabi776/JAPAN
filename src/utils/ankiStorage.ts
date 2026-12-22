import {
  BUILTIN_ANKI_DECKS,
  DICTIONARY_DECK_ID,
  getBuiltInCardsByDeck,
} from "../data/ankiDecks";
import { BUILTIN_NOTE_TYPES } from "../data/ankiNoteTypes";
import type {
  AnkiBackupSnapshot,
  AnkiCard,
  AnkiCardProgress,
  AnkiDailyStats,
  AnkiDeckMeta,
  AnkiDeckPreset,
  AnkiDeckStats,
  AnkiFlag,
  AnkiNote,
  AnkiNoteType,
  AnkiRating,
  AnkiSettings,
  AnkiStore,
  AnkiUndoEntry,
} from "../types/anki";
import {
  buildCardsForNote,
  extractClozeOrdinals,
  filterCardsByAnkiQuery,
  parseAnkiPlainTextImport,
} from "./ankiTemplateEngine";
import {
  loadAnkiStoreFromIdb,
  saveAnkiStoreToIdb,
} from "./ankiStoreIdb";
import {
  CHOUKAI_PERSONAL_DICT_KEY,
  DOKKAI_PERSONAL_DICT_KEY,
  loadPersonalDict,
} from "./dokkaiStorage";
import { enrichAnkiCardBack } from "./ankiWordEnricher";

export const ANKI_STORAGE_KEY = "nihongo_anki_srs_v1";
export const ANKI_STORAGE_IDB_ONLY_KEY = "nihongo_anki_srs_idb_only_v1";

const LEGACY_REMOVED_DECK_IDS = new Set([
  "core-2000",
  "jlpt-kanji",
  "jlpt-n4",
  "jlpt-n4-grammar",
  "jlpt-n5-grammar",
  "n4-vocab",
  "my-dokkai-words",
]);

const ONE_MINUTE_MS = 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_PRESET_FSRS: AnkiDeckPreset = {
  id: "preset-default",
  name: "Default",
  newPerDay: 20,
  reviewsPerDay: 200,
  newCardsIgnoreReviewLimit: false,
  limitsStartFromTop: false,
  learningStepsMin: [1, 10],
  relearningStepsMin: [10],
  graduatingIntervalDays: 1,
  easyIntervalDays: 4,
  minimumIntervalDays: 1,
  leechThreshold: 8,
  leechAction: "tag",
  scheduler: "fsrs",
  fsrsDesiredRetention: 0.9,
  maximumIntervalDays: 36500,
  intervalModifier: 1.0,
  easyBonus: 1.3,
  hardIntervalMultiplier: 1.2,
  buryNewSiblings: true,
  buryReviewSiblings: false,
  buryInterdayLearningSiblings: false,
  displayOrder: "added",
  newReviewPriority: "after",
  interdayLearningOrder: "mix",
  dontPlayAudioAutomatically: false,
  skipQuestionWhenReplayingAnswer: false,
  maxAnswerSeconds: 60,
  showAnswerTimer: true,
  autoAdvanceQuestionSeconds: 0,
  autoAdvanceAnswerSeconds: 0,
};

export const DEFAULT_PRESET_SM2: AnkiDeckPreset = {
  id: "preset-sm2",
  name: "Classic SM-2",
  newPerDay: 20,
  reviewsPerDay: 200,
  newCardsIgnoreReviewLimit: false,
  limitsStartFromTop: false,
  learningStepsMin: [1, 10],
  relearningStepsMin: [10],
  graduatingIntervalDays: 1,
  easyIntervalDays: 4,
  minimumIntervalDays: 1,
  leechThreshold: 8,
  leechAction: "tag",
  scheduler: "sm2",
  fsrsDesiredRetention: 0.9,
  maximumIntervalDays: 36500,
  intervalModifier: 1.0,
  easyBonus: 1.3,
  hardIntervalMultiplier: 1.2,
  buryNewSiblings: true,
  buryReviewSiblings: false,
  buryInterdayLearningSiblings: false,
  displayOrder: "added",
  newReviewPriority: "after",
  interdayLearningOrder: "mix",
  dontPlayAudioAutomatically: false,
  skipQuestionWhenReplayingAnswer: false,
  maxAnswerSeconds: 60,
  showAnswerTimer: true,
  autoAdvanceQuestionSeconds: 0,
  autoAdvanceAnswerSeconds: 0,
};

export const ANKI_FLAG_META: Record<
  AnkiFlag,
  { name: string; color: string; bg: string }
> = {
  0: { name: "No Flag", color: "#9AA0A6", bg: "transparent" },
  1: { name: "Red", color: "#EF4444", bg: "rgba(239,68,68,0.18)" },
  2: { name: "Orange", color: "#F97316", bg: "rgba(249,115,22,0.18)" },
  3: { name: "Green", color: "#22C55E", bg: "rgba(34,197,94,0.18)" },
  4: { name: "Blue", color: "#3B82F6", bg: "rgba(59,130,246,0.18)" },
  5: { name: "Pink", color: "#EC4899", bg: "rgba(236,72,153,0.18)" },
  6: { name: "Turquoise", color: "#14B8A6", bg: "rgba(20,184,166,0.18)" },
  7: { name: "Purple", color: "#A855F7", bg: "rgba(168,85,247,0.18)" },
};

export function getTodayDateKey(
  now: number = Date.now(),
  dayStartHour: number = 4
): string {
  // Real Anki shifts day rollover by "Next day starts at X hours past midnight" (default 4 AM)
  const shifted = new Date(now - dayStartHour * 3600 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, "0");
  const day = String(shifted.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getNextAnkiDayTimestamp(
  now: number = Date.now(),
  days: number = 1,
  dayStartHour: number = 4
): number {
  const shifted = new Date(now - dayStartHour * 3600 * 1000);
  const startOfTodayShifted = new Date(
    shifted.getFullYear(),
    shifted.getMonth(),
    shifted.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  const startOfCurrentAnkiDay = startOfTodayShifted + dayStartHour * 3600 * 1000;
  return startOfCurrentAnkiDay + Math.max(1, Math.round(days)) * ONE_DAY_MS;
}

function computeStepDueAt(
  now: number,
  minutes: number,
  dayStartHour: number = 4
): number {
  if (minutes >= 1440) {
    return getNextAnkiDayTimestamp(now, minutes / 1440, dayStartHour);
  }
  return now + minutes * ONE_MINUTE_MS;
}

export function createEmptyDailyStats(
  now: number = Date.now(),
  dayStartHour: number = 4
): AnkiDailyStats {
  return {
    dateKey: getTodayDateKey(now, dayStartHour),
    studiedCount: 0,
    totalStudyMs: 0,
    correctCount: 0,
    newStudiedByDeck: {},
    reviewStudiedByDeck: {},
  };
}

export const DEFAULT_ANKI_SETTINGS: AnkiSettings = {
  newPerDayDefault: 20,
  reviewsPerDayDefault: 200,
  showReadingHintOnFront: false,
  showRomaji: true,
  autoPlayAudio: true,
  tapCardToReveal: true,
  themeMode: "black",
  showRemainingCount: true,
  showAnswerTimer: true,
  swipeGestures: true,
  whiteboardEnabled: false,
  keepScreenAwake: false,
  autoAdvanceSeconds: 0,
  dayStartHour: 4,
  ankiWebEmail: "",
  autoSync: true,
  syncMedia: true,
  fontSizeScale: 1,
};

export function createDefaultAnkiStore(now: number = Date.now()): AnkiStore {
  return {
    version: 2,
    activeDeckId: DICTIONARY_DECK_ID,
    customDecks: [],
    deletedBuiltInDeckIds: [],
    deckOverrides: {},
    presets: [{ ...DEFAULT_PRESET_FSRS }, { ...DEFAULT_PRESET_SM2 }],
    noteTypes: BUILTIN_NOTE_TYPES.map((m) => ({
      ...m,
      fields: [...m.fields],
      templates: m.templates.map((t) => ({ ...t })),
    })),
    customNotes: [],
    customCards: [],
    cardOverridesById: {},
    mediaLibrary: [],
    progressByCardId: {},
    dailyStats: createEmptyDailyStats(now, DEFAULT_ANKI_SETTINGS.dayStartHour),
    historyByDate: {},
    extraNewAllowedByDeck: {},
    todayNewLimitByDeck: {},
    todayReviewLimitByDeck: {},
    studyAheadByDeck: {},
    settings: { ...DEFAULT_ANKI_SETTINGS },
    backups: [],
    lastSyncedAt: null,
    pinnedDeckIds: [],
  };
}

export function ensureTodayStats(
  store: AnkiStore,
  now: number = Date.now()
): AnkiStore {
  const dayStart = store.settings?.dayStartHour ?? 4;
  const today = getTodayDateKey(now, dayStart);
  if (store.dailyStats?.dateKey === today) {
    return store;
  }

  // Record previous day in history & unbury yesterday's buried cards
  const nextHistory = { ...(store.historyByDate || {}) };
  if (store.dailyStats?.dateKey && store.dailyStats.studiedCount > 0) {
    nextHistory[store.dailyStats.dateKey] = {
      studied: store.dailyStats.studiedCount,
      minutes: Math.round((store.dailyStats.totalStudyMs / 60000) * 10) / 10,
    };
  }

  const nextProgress = { ...store.progressByCardId };
  for (const [cid, p] of Object.entries(nextProgress)) {
    if (p.state === "buried" && p.buriedUntilDateKey !== today) {
      nextProgress[cid] = {
        ...p,
        state:
          p.intervalDays > 0
            ? "review"
            : p.reps > 0
              ? "learning"
              : "new",
        buriedUntilDateKey: undefined,
      };
    }
  }

  return {
    ...store,
    progressByCardId: nextProgress,
    historyByDate: nextHistory,
    dailyStats: createEmptyDailyStats(now, dayStart),
    extraNewAllowedByDeck: {},
    todayNewLimitByDeck: {},
    todayReviewLimitByDeck: {},
    studyAheadByDeck: {},
  };
}

export function normalizeAnkiStore(
  parsed: Partial<AnkiStore>,
  now: number = Date.now()
): AnkiStore {
  const base = createDefaultAnkiStore(now);

  const presets =
    Array.isArray(parsed.presets) && parsed.presets.length > 0
      ? parsed.presets
      : base.presets;

  const savedNoteTypes =
    Array.isArray(parsed.noteTypes) && parsed.noteTypes.length > 0
      ? parsed.noteTypes
      : base.noteTypes;
  const savedTypeIds = new Set(savedNoteTypes.map((m) => m.id));
  const core2000Default = BUILTIN_NOTE_TYPES.find(
    (m) => m.id === "model-core2000"
  );
  const upgradedSavedTypes = savedNoteTypes.map((m) => {
    if (
      m.id === "model-core2000" &&
      core2000Default &&
      m.templates[0]?.qfmt.startsWith("{{#Vocabulary-Furigana}}")
    ) {
      return {
        ...m,
        templates: core2000Default.templates.map((t) => ({ ...t })),
        css: core2000Default.css,
      };
    }
    return m;
  });
  const missingBuiltInTypes = BUILTIN_NOTE_TYPES.filter(
    (m) => !savedTypeIds.has(m.id)
  ).map((m) => ({
    ...m,
    fields: [...m.fields],
    templates: m.templates.map((t) => ({ ...t })),
  }));
  const noteTypes = [...missingBuiltInTypes, ...upgradedSavedTypes];

  const rawCustomDecks = Array.isArray(parsed.customDecks)
    ? parsed.customDecks
    : [];
  const customDecks = rawCustomDecks.filter(
    (d) => !LEGACY_REMOVED_DECK_IDS.has(d.id)
  );

  const rawCustomNotes = Array.isArray(parsed.customNotes)
    ? parsed.customNotes
    : [];
  const customNotes = rawCustomNotes.map((n) =>
    n.deckId === "my-dokkai-words" ? { ...n, deckId: DICTIONARY_DECK_ID } : n
  );

  const rawCustomCards = Array.isArray(parsed.customCards)
    ? parsed.customCards
    : [];
  const customCards = rawCustomCards.map((c) =>
    c.deckId === "my-dokkai-words" ? { ...c, deckId: DICTIONARY_DECK_ID } : c
  );

  const rawDeletedBuiltIn = Array.isArray(parsed.deletedBuiltInDeckIds)
    ? parsed.deletedBuiltInDeckIds
    : [];
  const deletedBuiltInDeckIds = rawDeletedBuiltIn.filter(
    (id) => !LEGACY_REMOVED_DECK_IDS.has(id) && id !== DICTIONARY_DECK_ID
  );

  const rawDeckOverrides = { ...(parsed.deckOverrides || {}) };
  if (rawDeckOverrides["my-dokkai-words"] && !rawDeckOverrides[DICTIONARY_DECK_ID]) {
    rawDeckOverrides[DICTIONARY_DECK_ID] = rawDeckOverrides["my-dokkai-words"];
  }
  for (const legacyId of LEGACY_REMOVED_DECK_IDS) {
    delete rawDeckOverrides[legacyId];
  }

  const migrateDeckNumberMap = (
    input: Record<string, number> | undefined
  ): Record<string, number> => {
    const out = { ...(input || {}) };
    if (
      typeof out["my-dokkai-words"] === "number" &&
      typeof out[DICTIONARY_DECK_ID] !== "number"
    ) {
      out[DICTIONARY_DECK_ID] = out["my-dokkai-words"];
    }
    for (const legacyId of LEGACY_REMOVED_DECK_IDS) {
      delete out[legacyId];
    }
    return out;
  };

  const migrateDeckBooleanMap = (
    input: Record<string, boolean> | undefined
  ): Record<string, boolean> => {
    const out = { ...(input || {}) };
    if (out["my-dokkai-words"] && out[DICTIONARY_DECK_ID] === undefined) {
      out[DICTIONARY_DECK_ID] = out["my-dokkai-words"];
    }
    for (const legacyId of LEGACY_REMOVED_DECK_IDS) {
      delete out[legacyId];
    }
    return out;
  };

  const rawDailyStats =
    parsed.dailyStats ||
    createEmptyDailyStats(now, DEFAULT_ANKI_SETTINGS.dayStartHour);
  const dailyStats: AnkiDailyStats = {
    ...rawDailyStats,
    newStudiedByDeck: migrateDeckNumberMap(rawDailyStats.newStudiedByDeck),
    reviewStudiedByDeck: migrateDeckNumberMap(rawDailyStats.reviewStudiedByDeck),
  };

  const pinnedDeckIds = Array.from(
    new Set(
      (Array.isArray(parsed.pinnedDeckIds) ? parsed.pinnedDeckIds : [])
        .map((id) => (id === "my-dokkai-words" ? DICTIONARY_DECK_ID : id))
        .filter((id) => !LEGACY_REMOVED_DECK_IDS.has(id))
    )
  );

  const validDeckIds = new Set([
    ...BUILTIN_ANKI_DECKS.filter(
      (d) => !deletedBuiltInDeckIds.includes(d.id)
    ).map((d) => d.id),
    ...customDecks.map((d) => d.id),
  ]);
  const requestedActive = parsed.activeDeckId;
  const resolvedActiveDeckId =
    requestedActive &&
    !LEGACY_REMOVED_DECK_IDS.has(requestedActive) &&
    validDeckIds.has(requestedActive)
      ? requestedActive
      : validDeckIds.has(DICTIONARY_DECK_ID)
        ? DICTIONARY_DECK_ID
        : customDecks[0]?.id || DICTIONARY_DECK_ID;

  const merged: AnkiStore = {
    ...base,
    ...parsed,
    version: 2,
    activeDeckId: resolvedActiveDeckId,
    customDecks,
    deletedBuiltInDeckIds,
    deckOverrides: rawDeckOverrides,
    presets,
    noteTypes,
    customNotes,
    customCards,
    cardOverridesById: parsed.cardOverridesById || {},
    mediaLibrary: Array.isArray(parsed.mediaLibrary) ? parsed.mediaLibrary : [],
    progressByCardId: parsed.progressByCardId || {},
    historyByDate: parsed.historyByDate || {},
    extraNewAllowedByDeck: migrateDeckNumberMap(parsed.extraNewAllowedByDeck),
    todayNewLimitByDeck: migrateDeckNumberMap(parsed.todayNewLimitByDeck),
    todayReviewLimitByDeck: migrateDeckNumberMap(parsed.todayReviewLimitByDeck),
    studyAheadByDeck: migrateDeckBooleanMap(parsed.studyAheadByDeck),
    backups: Array.isArray(parsed.backups) ? parsed.backups : [],
    pinnedDeckIds,
    settings: {
      ...DEFAULT_ANKI_SETTINGS,
      ...(parsed.settings || {}),
    },
    dailyStats,
  };
  return ensureTodayStats(merged, now);
}

export function loadAnkiStore(now: number = Date.now()): AnkiStore {
  try {
    const raw = localStorage.getItem(ANKI_STORAGE_KEY);
    if (!raw) return createDefaultAnkiStore(now);
    const parsed = JSON.parse(raw) as Partial<AnkiStore>;
    return normalizeAnkiStore(parsed, now);
  } catch {
    return createDefaultAnkiStore(now);
  }
}

export function saveAnkiStore(store: AnkiStore): void {
  try {
    localStorage.setItem(ANKI_STORAGE_KEY, JSON.stringify(store));
    localStorage.removeItem(ANKI_STORAGE_IDB_ONLY_KEY);
  } catch {
    // If localStorage is near quota (e.g. from large .apkg imports), drop backups first
    try {
      const trimmed: AnkiStore = {
        ...store,
        backups: [],
      };
      localStorage.setItem(ANKI_STORAGE_KEY, JSON.stringify(trimmed));
      localStorage.removeItem(ANKI_STORAGE_IDB_ONLY_KEY);
    } catch {
      // Collection exceeds ~5MB localStorage limit; rely on IndexedDB as primary store
      try {
        localStorage.removeItem(ANKI_STORAGE_KEY);
        localStorage.setItem(ANKI_STORAGE_IDB_ONLY_KEY, "1");
      } catch {
        // Ignore unrecoverable storage quota errors
      }
    }
  }
}

export function getDefaultProgress(): AnkiCardProgress {
  return {
    state: "new",
    stepIndex: 0,
    intervalDays: 0,
    ease: 2.5,
    stability: 1,
    difficulty: 5.0,
    reps: 0,
    lapses: 0,
    dueAt: 0,
    flag: 0,
    marked: false,
  };
}

export function getCardProgress(
  store: AnkiStore,
  cardId: string
): AnkiCardProgress {
  return store.progressByCardId[cardId] || getDefaultProgress();
}

export function getDeckPreset(
  store: AnkiStore,
  deck: AnkiDeckMeta
): AnkiDeckPreset {
  const pid =
    store.deckOverrides[deck.id]?.presetId ||
    deck.presetId ||
    "preset-default";
  const found =
    store.presets.find((p) => p.id === pid) ||
    store.presets[0] ||
    DEFAULT_PRESET_FSRS;
  return {
    ...DEFAULT_PRESET_FSRS,
    ...found,
  };
}

export function getResolvedDecks(store: AnkiStore): AnkiDeckMeta[] {
  const deleted = new Set(store.deletedBuiltInDeckIds || []);
  const resolveDeck = (deck: AnkiDeckMeta): AnkiDeckMeta => {
    const ov = store.deckOverrides[deck.id];
    const presetId = ov?.presetId || deck.presetId || "preset-default";
    const presetObj =
      store.presets.find((p) => p.id === presetId) ||
      store.presets[0] ||
      DEFAULT_PRESET_FSRS;
    return {
      ...deck,
      name: ov?.name || deck.name,
      description:
        typeof ov?.description === "string" ? ov.description : deck.description,
      newPerDay:
        typeof ov?.newPerDay === "number" ? ov.newPerDay : presetObj.newPerDay,
      reviewsPerDay:
        typeof ov?.reviewsPerDay === "number"
          ? ov.reviewsPerDay
          : presetObj.reviewsPerDay,
      presetId,
    };
  };

  const mergedBuiltIns = BUILTIN_ANKI_DECKS.filter(
    (d) => !deleted.has(d.id)
  ).map(resolveDeck);

  const mergedCustom = store.customDecks.map(resolveDeck);

  return [...mergedBuiltIns, ...mergedCustom];
}

export function getDirectDeckCards(store: AnkiStore, deckId: string): AnkiCard[] {
  const deck = getResolvedDecks(store).find((d) => d.id === deckId);
  if (deck?.isFiltered && Array.isArray(deck.filteredCardIds)) {
    const allById = new Map<string, AnkiCard>();
    for (const c of getAllNonFilteredCards(store)) {
      allById.set(c.id, c);
    }
    return deck.filteredCardIds
      .map((id) => allById.get(id))
      .filter((c): c is AnkiCard => Boolean(c));
  }
  const builtIn = getBuiltInCardsByDeck(deckId);
  const custom = store.customCards.filter((c) => c.deckId === deckId);
  const combined = custom.length > 0 ? [...custom, ...builtIn] : builtIn;
  return combined.map((c) => {
    const cardOverride = store.cardOverridesById?.[c.id];
    const tagOverride = store.progressByCardId[c.id]?.tags;
    let resolved = cardOverride ? { ...c, ...cardOverride } : c;
    if (tagOverride) {
      resolved = { ...resolved, tags: tagOverride };
    }
    return resolved;
  });
}

export function getAllNonFilteredCards(store: AnkiStore): AnkiCard[] {
  const decks = getResolvedDecks(store).filter((d) => !d.isFiltered);
  return decks.flatMap((d) => {
    const builtIn = getBuiltInCardsByDeck(d.id);
    const custom = store.customCards.filter((c) => c.deckId === d.id);
    const combined = custom.length > 0 ? [...custom, ...builtIn] : builtIn;
    return combined.map((c) => {
      const cardOverride = store.cardOverridesById?.[c.id];
      const tagOverride = store.progressByCardId[c.id]?.tags;
      let resolved = cardOverride ? { ...c, ...cardOverride } : c;
      if (tagOverride) {
        resolved = { ...resolved, tags: tagOverride };
      }
      return resolved;
    });
  });
}

export function getDeckCards(store: AnkiStore, deckId: string): AnkiCard[] {
  const allDecks = getResolvedDecks(store);
  const target = allDecks.find((d) => d.id === deckId);
  if (!target) return [];
  if (target.isFiltered) return getDirectDeckCards(store, deckId);

  // Anki parent deck includes cards of all sub-decks matching "Parent::*"
  const prefix = `${target.name}::`;
  const matchingDecks = allDecks.filter(
    (d) => !d.isFiltered && (d.id === deckId || d.name.startsWith(prefix))
  );
  if (matchingDecks.length <= 1) {
    return getDirectDeckCards(store, deckId);
  }
  return matchingDecks.flatMap((d) => getDirectDeckCards(store, d.id));
}

export function getAllDeckCards(store: AnkiStore): AnkiCard[] {
  return getAllNonFilteredCards(store);
}

export interface DeckTreeRow {
  deck: AnkiDeckMeta;
  displayName: string;
  depth: number;
  hasChildren: boolean;
  isCollapsed: boolean;
  stats: AnkiDeckStats;
}

export function buildDeckTreeRows(
  decks: AnkiDeckMeta[],
  store: AnkiStore,
  now: number = Date.now()
): DeckTreeRow[] {
  const sorted = [...decks].sort((a, b) => {
    // Filtered decks appear cleanly with custom/other decks in alpha or preserve order
    if (a.isFiltered !== b.isFiltered) return a.isFiltered ? 1 : -1;
    const partsA = a.name.split("::");
    const partsB = b.name.split("::");
    const len = Math.min(partsA.length, partsB.length);
    for (let i = 0; i < len; i += 1) {
      if (partsA[i] !== partsB[i]) {
        // Keep built-in top-level order intact unless names belong to same tree
        if (i === 0) {
          const idxA = BUILTIN_ANKI_DECKS.findIndex((b) => b.name === partsA[0]);
          const idxB = BUILTIN_ANKI_DECKS.findIndex((b) => b.name === partsB[0]);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        }
        return partsA[i].localeCompare(partsB[i]);
      }
    }
    return partsA.length - partsB.length;
  });

  const allNames = new Set(sorted.map((d) => d.name));
  const collapsedAncestors = new Set<string>();
  const rows: DeckTreeRow[] = [];

  for (const deck of sorted) {
    const parts = deck.name.split("::");
    const depth = parts.length - 1;
    const displayName = parts[parts.length - 1];

    // Check if any ancestor deck is collapsed
    let hiddenByParent = false;
    for (let i = 1; i < parts.length; i += 1) {
      const ancestorName = parts.slice(0, i).join("::");
      if (collapsedAncestors.has(ancestorName)) {
        hiddenByParent = true;
        break;
      }
    }
    if (hiddenByParent) continue;

    const hasChildren = Array.from(allNames).some((n) =>
      n.startsWith(`${deck.name}::`)
    );
    const isCollapsed = Boolean(store.deckOverrides[deck.id]?.collapsed);
    if (isCollapsed) {
      collapsedAncestors.add(deck.name);
    }

    const cards = getDeckCards(store, deck.id);
    const stats = computeDeckStats(deck, cards, store, now);

    rows.push({
      deck,
      displayName,
      depth,
      hasChildren,
      isCollapsed,
      stats,
    });
  }

  return rows;
}

function getRemainingDailyAllowances(
  deck: AnkiDeckMeta,
  rawDueReview: number,
  store: AnkiStore
): { newLimitRemaining: number; reviewLimitRemaining: number } {
  const stats = ensureTodayStats(store);
  const preset = getDeckPreset(stats, deck);

  const effectiveNewLimit =
    typeof stats.todayNewLimitByDeck?.[deck.id] === "number"
      ? stats.todayNewLimitByDeck[deck.id]
      : deck.newPerDay;
  const effectiveReviewLimit =
    typeof stats.todayReviewLimitByDeck?.[deck.id] === "number"
      ? stats.todayReviewLimitByDeck[deck.id]
      : deck.reviewsPerDay;

  const extraNew = stats.extraNewAllowedByDeck[deck.id] || 0;
  const newDoneToday = stats.dailyStats.newStudiedByDeck[deck.id] || 0;
  const reviewDoneToday = stats.dailyStats.reviewStudiedByDeck[deck.id] || 0;

  let reviewLimitRemaining = Math.max(0, effectiveReviewLimit - reviewDoneToday);
  let newLimitRemaining = Math.max(0, effectiveNewLimit + extraNew - newDoneToday);

  if (!preset.newCardsIgnoreReviewLimit) {
    const reviewLoad = Math.min(rawDueReview, reviewLimitRemaining);
    const remainingBudgetAfterReviews = Math.max(
      0,
      effectiveReviewLimit - reviewDoneToday - reviewLoad
    );
    newLimitRemaining = Math.min(newLimitRemaining, remainingBudgetAfterReviews);
  }

  // Limits start from top: cap child decks by ancestor remaining limits
  if (preset.limitsStartFromTop && deck.name.includes("::")) {
    const allDecks = getResolvedDecks(stats);
    const parts = deck.name.split("::");
    for (let i = 1; i < parts.length; i += 1) {
      const parentName = parts.slice(0, i).join("::");
      const parent = allDecks.find((d) => d.name === parentName);
      if (!parent) continue;
      const pNewLimit =
        typeof stats.todayNewLimitByDeck?.[parent.id] === "number"
          ? stats.todayNewLimitByDeck[parent.id]
          : parent.newPerDay;
      const pRevLimit =
        typeof stats.todayReviewLimitByDeck?.[parent.id] === "number"
          ? stats.todayReviewLimitByDeck[parent.id]
          : parent.reviewsPerDay;
      const pExtra = stats.extraNewAllowedByDeck[parent.id] || 0;
      const pNewDone = stats.dailyStats.newStudiedByDeck[parent.id] || 0;
      const pRevDone = stats.dailyStats.reviewStudiedByDeck[parent.id] || 0;
      newLimitRemaining = Math.min(
        newLimitRemaining,
        Math.max(0, pNewLimit + pExtra - pNewDone)
      );
      reviewLimitRemaining = Math.min(
        reviewLimitRemaining,
        Math.max(0, pRevLimit - pRevDone)
      );
    }
  }

  return { newLimitRemaining, reviewLimitRemaining };
}

export function computeDeckStats(
  deck: AnkiDeckMeta,
  cards: AnkiCard[],
  store: AnkiStore,
  now: number = Date.now()
): AnkiDeckStats {
  const stats = ensureTodayStats(store, now);
  const todayKey = stats.dailyStats.dateKey;
  let totalNew = 0;
  let dueLearning = 0;
  let rawDueReview = 0;

  for (let i = 0; i < cards.length; i += 1) {
    const p = stats.progressByCardId[cards[i].id];
    if (!p) {
      totalNew += 1;
      continue;
    }
    if (p.state === "suspended") continue;
    if (p.state === "buried" && p.buriedUntilDateKey === todayKey) continue;

    if (p.state === "new" || p.state === "buried") {
      totalNew += 1;
    } else if (p.state === "learning" || p.state === "relearning") {
      dueLearning += 1;
    } else if (p.state === "review" && p.dueAt <= now) {
      rawDueReview += 1;
    }
  }

  const { newLimitRemaining, reviewLimitRemaining } =
    getRemainingDailyAllowances(deck, rawDueReview, stats);

  const dueNew = deck.isFiltered
    ? totalNew
    : Math.min(totalNew, newLimitRemaining);
  const dueReview = deck.isFiltered
    ? rawDueReview
    : Math.min(rawDueReview, reviewLimitRemaining);

  return {
    dueNew,
    dueLearning,
    dueReview,
    totalNew,
    totalCards: cards.length,
  };
}

export function pickNextStudyCard(
  deck: AnkiDeckMeta,
  cards: AnkiCard[],
  store: AnkiStore,
  now: number = Date.now()
): { card: AnkiCard; queue: "new" | "learning" | "review" } | null {
  const stats = ensureTodayStats(store, now);
  const todayKey = stats.dailyStats.dateKey;
  const preset = getDeckPreset(stats, deck);

  const learnAheadCutoff = now + 20 * ONE_MINUTE_MS;
  const intradayLearningDue: Array<{ card: AnkiCard; dueAt: number }> = [];
  const interdayLearningDue: Array<{ card: AnkiCard; dueAt: number }> = [];
  const learningSoon: Array<{ card: AnkiCard; dueAt: number }> = [];
  const reviewDue: Array<{ card: AnkiCard; dueAt: number }> = [];
  const reviewAhead: Array<{ card: AnkiCard; dueAt: number }> = [];
  const newCards: AnkiCard[] = [];

  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i];
    const p = stats.progressByCardId[card.id];
    if (!p || p.state === "new") {
      newCards.push(card);
      continue;
    }
    if (p.state === "suspended") continue;
    if (p.state === "buried" && p.buriedUntilDateKey === todayKey) continue;

    if (p.state === "learning" || p.state === "relearning") {
      if (p.dueAt <= now) {
        const isInterday =
          p.lastReviewedAt && p.dueAt - p.lastReviewedAt >= ONE_DAY_MS;
        if (isInterday) {
          interdayLearningDue.push({ card, dueAt: p.dueAt });
        } else {
          intradayLearningDue.push({ card, dueAt: p.dueAt });
        }
      } else {
        learningSoon.push({ card, dueAt: p.dueAt });
      }
    } else if (p.state === "review") {
      if (p.dueAt <= now) {
        reviewDue.push({ card, dueAt: p.dueAt });
      } else {
        reviewAhead.push({ card, dueAt: p.dueAt });
      }
    }
  }

  if (intradayLearningDue.length > 0) {
    intradayLearningDue.sort((a, b) => a.dueAt - b.dueAt);
    return { card: intradayLearningDue[0].card, queue: "learning" };
  }

  const { newLimitRemaining, reviewLimitRemaining } =
    getRemainingDailyAllowances(deck, reviewDue.length, stats);
  const canReviewMore =
    deck.isFiltered ||
    reviewLimitRemaining > 0 ||
    Boolean(stats.studyAheadByDeck[deck.id]);
  const canNewMore = deck.isFiltered || newLimitRemaining > 0;

  if (interdayLearningDue.length > 0) {
    interdayLearningDue.sort((a, b) => a.dueAt - b.dueAt);
    const interdayOrder = preset.interdayLearningOrder || "mix";
    if (interdayOrder === "before" || !(reviewDue.length > 0 && canReviewMore)) {
      return { card: interdayLearningDue[0].card, queue: "learning" };
    }
    if (interdayOrder === "mix") {
      const totalDone =
        (stats.dailyStats.newStudiedByDeck[deck.id] || 0) +
        (stats.dailyStats.reviewStudiedByDeck[deck.id] || 0);
      if (totalDone % 2 === 0) {
        return { card: interdayLearningDue[0].card, queue: "learning" };
      }
    }
  }

  const pickNew = (): { card: AnkiCard; queue: "new" } => {
    if (preset.displayOrder === "random") {
      const idx = Math.floor(Math.random() * Math.min(newCards.length, 30));
      return { card: newCards[idx], queue: "new" };
    }
    return { card: newCards[0], queue: "new" };
  };

  const pickReview = (): { card: AnkiCard; queue: "review" } => {
    reviewDue.sort((a, b) => a.dueAt - b.dueAt);
    return { card: reviewDue[0].card, queue: "review" };
  };

  const hasReviews = reviewDue.length > 0 && canReviewMore;
  const hasNew = newCards.length > 0 && canNewMore;

  if (hasReviews && hasNew) {
    const priority = preset.newReviewPriority || "after";
    if (priority === "before") return pickNew();
    if (priority === "mix") {
      const totalDone =
        (stats.dailyStats.newStudiedByDeck[deck.id] || 0) +
        (stats.dailyStats.reviewStudiedByDeck[deck.id] || 0);
      return totalDone % 3 === 1 ? pickNew() : pickReview();
    }
    return pickReview();
  }

  if (hasReviews) return pickReview();
  if (interdayLearningDue.length > 0) {
    return { card: interdayLearningDue[0].card, queue: "learning" };
  }
  if (hasNew) return pickNew();

  const learnAheadEligible = learningSoon.filter(
    (item) => item.dueAt <= learnAheadCutoff || Boolean(stats.studyAheadByDeck[deck.id])
  );
  if (learnAheadEligible.length > 0) {
    learnAheadEligible.sort((a, b) => a.dueAt - b.dueAt);
    return { card: learnAheadEligible[0].card, queue: "learning" };
  }

  if (stats.studyAheadByDeck[deck.id]) {
    if (reviewAhead.length > 0) {
      reviewAhead.sort((a, b) => a.dueAt - b.dueAt);
      return { card: reviewAhead[0].card, queue: "review" };
    }
    if (newCards.length > 0) {
      return { card: newCards[0], queue: "new" };
    }
  }

  return null;
}

export function formatIntervalLabel(days: number, minutes?: number): string {
  if (typeof minutes === "number" && minutes < 1440) {
    if (minutes < 1) return "<1m";
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const hrs = Math.round((minutes / 60) * 10) / 10;
    return `${hrs}h`;
  }
  const effectiveDays =
    typeof minutes === "number" && minutes >= 1440 ? minutes / 1440 : days;
  if (effectiveDays < 1) return "1d";
  if (effectiveDays < 30) return `${Math.round(effectiveDays)}d`;
  if (effectiveDays < 365) {
    const months = Math.round((effectiveDays / 30) * 10) / 10;
    return `${months}mo`;
  }
  const years = Math.round((effectiveDays / 365) * 10) / 10;
  return `${years}y`;
}

// ============================================================================
// FSRS-5 + SM-2 Dual Scheduler Implementation
// ============================================================================
const FSRS_DECAY = -0.5;
const FSRS_FACTOR = 19 / 81;

function fsrsNextIntervalDays(stability: number, desiredRetention: number): number {
  const r = Math.max(0.7, Math.min(0.97, desiredRetention || 0.9));
  const raw = (stability / FSRS_FACTOR) * (Math.pow(r, 1 / FSRS_DECAY) - 1);
  return Math.max(1, Math.round(raw));
}

function fsrsStabilityForInterval(days: number, desiredRetention: number): number {
  const r = Math.max(0.7, Math.min(0.97, desiredRetention || 0.9));
  const denom = Math.pow(r, 1 / FSRS_DECAY) - 1;
  return denom > 0 ? (days * FSRS_FACTOR) / denom : days;
}

function fsrsShortTermStability(s: number, grade: 1 | 2 | 3 | 4): number {
  // FSRS-5 short-term same-day stability formula: S' = S * exp(w17 * (grade - 3 + w18))
  const w17 = 0.542;
  const w18 = 0.091;
  return Math.max(0.2, s * Math.exp(w17 * (grade - 3 + w18)));
}

function computeHardStepMinutes(steps: number[], stepIndex: number): number {
  if (steps.length === 0) return 10;
  if (stepIndex <= 0) {
    if (steps.length === 1) {
      return Math.max(
        steps[0] + 1,
        Math.min(steps[0] + 1440, Math.round(steps[0] * 1.5))
      );
    }
    return Math.max(1, Math.round((steps[0] + steps[1]) / 2));
  }
  return steps[Math.min(stepIndex, steps.length - 1)] || 10;
}

function scheduleCardFSRS(
  prev: AnkiCardProgress,
  rating: AnkiRating,
  preset: AnkiDeckPreset,
  now: number,
  dayStartHour: number = 4
): { next: AnkiCardProgress; label: string } {
  const learnSteps =
    preset.learningStepsMin.length > 0 ? preset.learningStepsMin : [1, 10];
  const relearnSteps =
    preset.relearningStepsMin.length > 0 ? preset.relearningStepsMin : [10];

  const ratingGrade: 1 | 2 | 3 | 4 =
    rating === "again" ? 1 : rating === "hard" ? 2 : rating === "good" ? 3 : 4;
  const retention = preset.fsrsDesiredRetention || 0.9;
  const maxDays = Math.max(1, preset.maximumIntervalDays || 36500);
  const minLapseDays = Math.max(1, preset.minimumIntervalDays || 1);

  if (prev.state === "new" || prev.state === "learning" || prev.state === "relearning") {
    const isRelearning = prev.state === "relearning";
    const isNew = prev.state === "new";
    const steps = isRelearning ? relearnSteps : learnSteps;
    const currentStep = isNew ? 0 : Math.min(prev.stepIndex || 0, steps.length - 1);

    const retentionRatio =
      fsrsStabilityForInterval(1, retention) / fsrsStabilityForInterval(1, 0.9);

    const nextMemoryState = (grade: 1 | 2 | 3 | 4): { s: number; d: number } => {
      const targetGrad = Math.max(1, preset.graduatingIntervalDays || 1);
      const targetEasy = Math.max(targetGrad + 1, preset.easyIntervalDays || 4);
      if (isNew) {
        const s0ByGrade: Record<1 | 2 | 3 | 4, number> = {
          1: 0.4,
          2: Math.max(0.6, targetGrad * 0.8),
          3: targetGrad,
          4: targetEasy,
        };
        return {
          s: s0ByGrade[grade],
          d: Math.max(1, Math.min(10, 5.5 - (grade - 3) * 0.8)),
        };
      }
      const prevS = Math.max(0.2, prev.stability || targetGrad);
      const prevD = Math.max(1, Math.min(10, prev.difficulty || 5.5));
      return {
        s: fsrsShortTermStability(prevS, grade),
        d: Math.max(1, Math.min(10, prevD - 0.55 * (grade - 3))),
      };
    };

    const computeGoodGradDays = (): { s: number; d: number; days: number } => {
      const mem = nextMemoryState(3);
      const baseDays = isRelearning
        ? Math.max(minLapseDays, prev.intervalDays || minLapseDays)
        : Math.max(1, preset.graduatingIntervalDays || 1);
      const scaledBase = Math.max(1, Math.round(baseDays * retentionRatio));
      const days = Math.min(
        maxDays,
        Math.max(isRelearning ? minLapseDays : 1, scaledBase)
      );
      return {
        s: Math.max(0.5, fsrsStabilityForInterval(days, retention)),
        d: mem.d,
        days,
      };
    };

    if (rating === "again") {
      const mins = steps[0] || 1;
      const mem = nextMemoryState(1);
      return {
        next: {
          ...prev,
          state: isRelearning ? "relearning" : "learning",
          stepIndex: 0,
          stability: mem.s,
          difficulty: mem.d,
          reps: prev.reps + 1,
          lapses: isNew ? prev.lapses : prev.lapses + 1,
          dueAt: computeStepDueAt(now, mins, dayStartHour),
          lastReviewedAt: now,
        },
        label: formatIntervalLabel(0, mins),
      };
    }

    if (rating === "hard") {
      const hardMins = computeHardStepMinutes(steps, currentStep);
      const mem = nextMemoryState(2);
      return {
        next: {
          ...prev,
          state: isRelearning ? "relearning" : "learning",
          stepIndex: currentStep,
          stability: mem.s,
          difficulty: mem.d,
          reps: prev.reps + 1,
          dueAt: computeStepDueAt(now, hardMins, dayStartHour),
          lastReviewedAt: now,
        },
        label: formatIntervalLabel(0, hardMins),
      };
    }

    if (rating === "good") {
      const nextStep = currentStep + 1;
      if (nextStep < steps.length) {
        const mins = steps[nextStep];
        const mem = nextMemoryState(3);
        return {
          next: {
            ...prev,
            state: isRelearning ? "relearning" : "learning",
            stepIndex: nextStep,
            stability: mem.s,
            difficulty: mem.d,
            reps: prev.reps + 1,
            dueAt: computeStepDueAt(now, mins, dayStartHour),
            lastReviewedAt: now,
          },
          label: formatIntervalLabel(0, mins),
        };
      }
      const grad = computeGoodGradDays();
      return {
        next: {
          ...prev,
          state: "review",
          stepIndex: 0,
          intervalDays: grad.days,
          stability: grad.s,
          difficulty: grad.d,
          reps: prev.reps + 1,
          dueAt: getNextAnkiDayTimestamp(now, grad.days, dayStartHour),
          lastReviewedAt: now,
        },
        label: formatIntervalLabel(grad.days),
      };
    }

    // Easy: honors Easy interval (4d default) on New/Learning and stays strictly > Good on Relearning
    const goodGrad = computeGoodGradDays();
    const easyMem = nextMemoryState(4);
    const targetEasyBase = isRelearning
      ? Math.max(goodGrad.days + 1, Math.round(goodGrad.days * 1.6))
      : isNew || (prev.stability ?? 1) >= Math.max(1, preset.graduatingIntervalDays || 1)
        ? Math.max(goodGrad.days + 1, Math.round((preset.easyIntervalDays || 4) * retentionRatio))
        : Math.max(goodGrad.days + 1, Math.round((preset.easyIntervalDays || 4) * 0.75 * retentionRatio));
    const easyDays = Math.min(maxDays, Math.max(goodGrad.days + 1, targetEasyBase));
    return {
      next: {
        ...prev,
        state: "review",
        stepIndex: 0,
        intervalDays: easyDays,
        stability: Math.max(easyMem.s, fsrsStabilityForInterval(easyDays, retention)),
        difficulty: easyMem.d,
        reps: prev.reps + 1,
        dueAt: getNextAnkiDayTimestamp(now, easyDays, dayStartHour),
        lastReviewedAt: now,
      },
      label: formatIntervalLabel(easyDays),
    };
  }

  // Review state in FSRS-5
  const elapsedDays = prev.lastReviewedAt
    ? Math.max(0, (now - prev.lastReviewedAt) / ONE_DAY_MS)
    : Math.max(1, prev.intervalDays || 1);
  const s = Math.max(0.5, prev.stability || prev.intervalDays || 1);
  const d = Math.max(1, Math.min(10, prev.difficulty || 5));

  if (rating === "again") {
    const mins = relearnSteps[0] || 10;
    const nextD = Math.min(10, d + 0.85);
    const nextS = Math.max(0.4, s * 0.35);
    const lapsedDays = Math.max(
      minLapseDays,
      Math.min(prev.intervalDays || minLapseDays, Math.round(nextS))
    );
    return {
      next: {
        ...prev,
        state: "relearning",
        stepIndex: 0,
        intervalDays: lapsedDays,
        stability: nextS,
        difficulty: nextD,
        reps: prev.reps + 1,
        lapses: prev.lapses + 1,
        dueAt: computeStepDueAt(now, mins, dayStartHour),
        lastReviewedAt: now,
      },
      label: formatIntervalLabel(0, mins),
    };
  }

  const computeReviewOutcome = (grade: 2 | 3 | 4): { rawDays: number; nextS: number; nextD: number } => {
    const nextD = Math.max(1, Math.min(10, d - 0.5 * (grade - 3)));
    if (elapsedDays < 1) {
      const nextS = fsrsShortTermStability(s, grade);
      return {
        rawDays: fsrsNextIntervalDays(nextS, retention),
        nextS,
        nextD,
      };
    }
    const retrievability = Math.pow(1 + (FSRS_FACTOR * elapsedDays) / s, FSRS_DECAY);
    const mult =
      grade === 2
        ? 0.28
        : grade === 4
          ? 2.6 * Math.max(1, (preset.easyBonus || 1.3) / 1.3)
          : 1.0;
    const gain =
      Math.exp(0.75) *
      (11 - nextD) *
      Math.pow(s, -0.18) *
      (Math.exp(0.8 * (1 - retrievability)) - 1) *
      mult;
    const nextS = Math.max(0.5, s * (1 + gain));
    return {
      rawDays: fsrsNextIntervalDays(nextS, retention),
      nextS,
      nextD,
    };
  };

  const hardOut = computeReviewOutcome(2);
  const goodOut = computeReviewOutcome(3);
  const easyOut = computeReviewOutcome(4);

  const curInterval = Math.max(1, prev.intervalDays || 1);
  const hardDays = Math.min(
    maxDays,
    Math.max(elapsedDays >= 1 && curInterval >= 2 ? curInterval : 1, hardOut.rawDays)
  );
  const goodDays = Math.min(
    maxDays,
    Math.max(hardDays < maxDays ? hardDays + 1 : maxDays, goodOut.rawDays)
  );
  const easyDays = Math.min(
    maxDays,
    Math.max(goodDays < maxDays ? goodDays + 1 : maxDays, easyOut.rawDays)
  );

  const chosen =
    ratingGrade === 2
      ? { days: hardDays, out: hardOut }
      : ratingGrade === 3
        ? { days: goodDays, out: goodOut }
        : { days: easyDays, out: easyOut };

  return {
    next: {
      ...prev,
      state: "review",
      stepIndex: 0,
      intervalDays: chosen.days,
      stability: Math.max(
        chosen.out.nextS,
        fsrsStabilityForInterval(chosen.days, retention)
      ),
      difficulty: chosen.out.nextD,
      reps: prev.reps + 1,
      dueAt: getNextAnkiDayTimestamp(now, chosen.days, dayStartHour),
      lastReviewedAt: now,
    },
    label: formatIntervalLabel(chosen.days),
  };
}

function scheduleCardSM2(
  prev: AnkiCardProgress,
  rating: AnkiRating,
  preset: AnkiDeckPreset,
  now: number,
  dayStartHour: number = 4
): { next: AnkiCardProgress; label: string } {
  const ease = prev.ease || 2.5;
  const learnSteps =
    preset.learningStepsMin.length > 0 ? preset.learningStepsMin : [1, 10];
  const relearnSteps =
    preset.relearningStepsMin.length > 0 ? preset.relearningStepsMin : [10];
  const maxDays = Math.max(1, preset.maximumIntervalDays || 36500);
  const minLapseDays = Math.max(1, preset.minimumIntervalDays || 1);

  if (prev.state === "new" || prev.state === "learning" || prev.state === "relearning") {
    const isRelearning = prev.state === "relearning";
    const isNew = prev.state === "new";
    const steps = isRelearning ? relearnSteps : learnSteps;
    const currentStep = isNew ? 0 : Math.min(prev.stepIndex || 0, steps.length - 1);

    if (rating === "again") {
      const mins = steps[0] || 1;
      return {
        next: {
          ...prev,
          state: isRelearning ? "relearning" : "learning",
          stepIndex: 0,
          ease: Math.max(1.3, ease - 0.15),
          reps: prev.reps + 1,
          lapses: isNew ? prev.lapses : prev.lapses + 1,
          dueAt: computeStepDueAt(now, mins, dayStartHour),
          lastReviewedAt: now,
        },
        label: formatIntervalLabel(0, mins),
      };
    }

    if (rating === "hard") {
      const hardMins = computeHardStepMinutes(steps, currentStep);
      return {
        next: {
          ...prev,
          state: isRelearning ? "relearning" : "learning",
          stepIndex: currentStep,
          ease: Math.max(1.3, ease - 0.05),
          reps: prev.reps + 1,
          dueAt: computeStepDueAt(now, hardMins, dayStartHour),
          lastReviewedAt: now,
        },
        label: formatIntervalLabel(0, hardMins),
      };
    }

    const gradDays = Math.min(
      maxDays,
      isRelearning
        ? Math.max(minLapseDays, prev.intervalDays || minLapseDays)
        : Math.max(1, preset.graduatingIntervalDays || 1)
    );

    if (rating === "good") {
      const nextStep = currentStep + 1;
      if (nextStep < steps.length) {
        const mins = steps[nextStep];
        return {
          next: {
            ...prev,
            state: isRelearning ? "relearning" : "learning",
            stepIndex: nextStep,
            ease,
            reps: prev.reps + 1,
            dueAt: computeStepDueAt(now, mins, dayStartHour),
            lastReviewedAt: now,
          },
          label: formatIntervalLabel(0, mins),
        };
      }
      return {
        next: {
          ...prev,
          state: "review",
          stepIndex: 0,
          intervalDays: gradDays,
          ease,
          reps: prev.reps + 1,
          dueAt: getNextAnkiDayTimestamp(now, gradDays, dayStartHour),
          lastReviewedAt: now,
        },
        label: formatIntervalLabel(gradDays),
      };
    }

    const easyDays = Math.min(
      maxDays,
      Math.max(gradDays + 1, preset.easyIntervalDays || 4)
    );
    return {
      next: {
        ...prev,
        state: "review",
        stepIndex: 0,
        intervalDays: easyDays,
        ease: Math.min(3.2, ease + 0.15),
        reps: prev.reps + 1,
        dueAt: getNextAnkiDayTimestamp(now, easyDays, dayStartHour),
        lastReviewedAt: now,
      },
      label: formatIntervalLabel(easyDays),
    };
  }

  // Review state SM-2 (authentic Anki interval spacing)
  const curInterval = Math.max(1, prev.intervalDays || 1);
  const intervalMod = preset.intervalModifier || 1.0;
  const hardMult = preset.hardIntervalMultiplier || 1.2;
  const easyBonus = preset.easyBonus || 1.3;

  if (rating === "again") {
    const mins = relearnSteps[0] || 10;
    return {
      next: {
        ...prev,
        state: "relearning",
        stepIndex: 0,
        intervalDays: Math.max(minLapseDays, Math.round(curInterval * 0.5)),
        ease: Math.max(1.3, ease - 0.2),
        reps: prev.reps + 1,
        lapses: prev.lapses + 1,
        dueAt: computeStepDueAt(now, mins, dayStartHour),
        lastReviewedAt: now,
      },
      label: formatIntervalLabel(0, mins),
    };
  }

  const hardDays = Math.min(
    maxDays,
    Math.max(1, Math.round(curInterval * hardMult * intervalMod))
  );
  const goodDays = Math.min(
    maxDays,
    Math.max(
      hardDays < maxDays ? hardDays + 1 : maxDays,
      Math.round(curInterval * ease * intervalMod)
    )
  );
  const nextEaseEasy = Math.min(3.4, ease + 0.15);
  const easyDays = Math.min(
    maxDays,
    Math.max(
      goodDays < maxDays ? goodDays + 1 : maxDays,
      Math.round(curInterval * nextEaseEasy * easyBonus * intervalMod)
    )
  );

  if (rating === "hard") {
    return {
      next: {
        ...prev,
        state: "review",
        stepIndex: 0,
        intervalDays: hardDays,
        ease: Math.max(1.3, ease - 0.15),
        reps: prev.reps + 1,
        dueAt: getNextAnkiDayTimestamp(now, hardDays, dayStartHour),
        lastReviewedAt: now,
      },
      label: formatIntervalLabel(hardDays),
    };
  }

  if (rating === "good") {
    return {
      next: {
        ...prev,
        state: "review",
        stepIndex: 0,
        intervalDays: goodDays,
        ease,
        reps: prev.reps + 1,
        dueAt: getNextAnkiDayTimestamp(now, goodDays, dayStartHour),
        lastReviewedAt: now,
      },
      label: formatIntervalLabel(goodDays),
    };
  }

  return {
    next: {
      ...prev,
      state: "review",
      stepIndex: 0,
      intervalDays: easyDays,
      ease: nextEaseEasy,
      reps: prev.reps + 1,
      dueAt: getNextAnkiDayTimestamp(now, easyDays, dayStartHour),
      lastReviewedAt: now,
    },
    label: formatIntervalLabel(easyDays),
  };
}

function scheduleCard(
  prev: AnkiCardProgress,
  rating: AnkiRating,
  preset: AnkiDeckPreset,
  now: number,
  dayStartHour: number = 4
): { next: AnkiCardProgress; label: string } {
  if (preset.scheduler === "sm2") {
    return scheduleCardSM2(prev, rating, preset, now, dayStartHour);
  }
  return scheduleCardFSRS(prev, rating, preset, now, dayStartHour);
}

export function previewNextIntervals(
  progress: AnkiCardProgress,
  preset: AnkiDeckPreset = DEFAULT_PRESET_FSRS,
  now: number = Date.now(),
  dayStartHour: number = 4
): Record<AnkiRating, string> {
  return {
    again: scheduleCard(progress, "again", preset, now, dayStartHour).label,
    hard: scheduleCard(progress, "hard", preset, now, dayStartHour).label,
    good: scheduleCard(progress, "good", preset, now, dayStartHour).label,
    easy: scheduleCard(progress, "easy", preset, now, dayStartHour).label,
  };
}

export function applyCardReview(
  store: AnkiStore,
  card: AnkiCard,
  rating: AnkiRating,
  elapsedMs: number,
  now: number = Date.now(),
  studyDeck?: AnkiDeckMeta
): { nextStore: AnkiStore; undoEntry: AnkiUndoEntry } {
  const syncedStore = ensureTodayStats(store, now);
  const resolvedDeck =
    studyDeck ||
    getResolvedDecks(syncedStore).find((d) => d.id === card.deckId) ||
    BUILTIN_ANKI_DECKS[0];
  const preset = getDeckPreset(syncedStore, resolvedDeck);
  const dayStartHour = syncedStore.settings?.dayStartHour ?? 4;
  const existing = syncedStore.progressByCardId[card.id] || null;
  const baseProgress = existing || getDefaultProgress();

  const wasNewToday = baseProgress.state === "new";
  const wasReviewToday = baseProgress.state === "review";

  const { next } = scheduleCard(baseProgress, rating, preset, now, dayStartHour);
  const maxSec = preset.maxAnswerSeconds || 60;
  const clampedElapsed = Math.max(500, Math.min(elapsedMs, maxSec * 1000));

  const undoEntry: AnkiUndoEntry = {
    cardId: card.id,
    deckId: card.deckId,
    prevProgress: existing ? { ...existing } : null,
    wasNewToday,
    wasReviewToday,
    prevStudiedCount: syncedStore.dailyStats.studiedCount,
    prevStudyMs: syncedStore.dailyStats.totalStudyMs,
    prevCorrectCount: syncedStore.dailyStats.correctCount,
  };

  let finalNext = next;
  // Leech detection on lapses
  const leechThresh = preset.leechThreshold ?? 8;
  if (
    rating === "again" &&
    wasReviewToday &&
    leechThresh > 0 &&
    finalNext.lapses >= leechThresh
  ) {
    const existingTags = finalNext.tags || card.tags || [];
    const nextTags = existingTags.includes("leech")
      ? existingTags
      : [...existingTags, "leech"];
    finalNext = {
      ...finalNext,
      tags: nextTags,
      state:
        preset.leechAction === "suspend" ? "suspended" : finalNext.state,
    };
  }

  const nextProgressMap: Record<string, AnkiCardProgress> = {
    ...syncedStore.progressByCardId,
    [card.id]: finalNext,
  };

  // Sibling Burying (real Anki feature: cards sharing same noteId get buried until tomorrow)
  if (card.noteId) {
    const todayKey = syncedStore.dailyStats.dateKey;
    const siblingCards = syncedStore.customCards.filter(
      (c) => c.noteId === card.noteId && c.id !== card.id
    );
    for (const sib of siblingCards) {
      const sibProg = nextProgressMap[sib.id] || getDefaultProgress();
      const shouldBury =
        (sibProg.state === "new" && preset.buryNewSiblings) ||
        (sibProg.state === "review" && preset.buryReviewSiblings) ||
        ((sibProg.state === "learning" || sibProg.state === "relearning") &&
          Boolean(preset.buryInterdayLearningSiblings));
      if (shouldBury) {
        nextProgressMap[sib.id] = {
          ...sibProg,
          state: "buried",
          buriedUntilDateKey: todayKey,
        };
      }
    }
  }

  const deckKey = studyDeck?.id || card.deckId;
  const nextNewByDeck = { ...syncedStore.dailyStats.newStudiedByDeck };
  if (wasNewToday) {
    nextNewByDeck[deckKey] = (nextNewByDeck[deckKey] || 0) + 1;
  }

  const nextReviewByDeck = { ...syncedStore.dailyStats.reviewStudiedByDeck };
  if (wasReviewToday) {
    nextReviewByDeck[deckKey] = (nextReviewByDeck[deckKey] || 0) + 1;
  }

  const nextStore: AnkiStore = {
    ...syncedStore,
    progressByCardId: nextProgressMap,
    dailyStats: {
      ...syncedStore.dailyStats,
      studiedCount: syncedStore.dailyStats.studiedCount + 1,
      totalStudyMs: syncedStore.dailyStats.totalStudyMs + clampedElapsed,
      correctCount:
        syncedStore.dailyStats.correctCount + (rating === "again" ? 0 : 1),
      newStudiedByDeck: nextNewByDeck,
      reviewStudiedByDeck: nextReviewByDeck,
    },
  };

  return { nextStore, undoEntry };
}

export function revertLastReview(
  store: AnkiStore,
  undo: AnkiUndoEntry
): AnkiStore {
  const nextProgress = { ...store.progressByCardId };
  if (undo.prevProgress === null) {
    delete nextProgress[undo.cardId];
  } else {
    nextProgress[undo.cardId] = undo.prevProgress;
  }

  const nextNewByDeck = { ...store.dailyStats.newStudiedByDeck };
  if (undo.wasNewToday && nextNewByDeck[undo.deckId]) {
    nextNewByDeck[undo.deckId] = Math.max(0, nextNewByDeck[undo.deckId] - 1);
  }

  const nextReviewByDeck = { ...store.dailyStats.reviewStudiedByDeck };
  if (undo.wasReviewToday && nextReviewByDeck[undo.deckId]) {
    nextReviewByDeck[undo.deckId] = Math.max(
      0,
      nextReviewByDeck[undo.deckId] - 1
    );
  }

  return {
    ...store,
    progressByCardId: nextProgress,
    dailyStats: {
      ...store.dailyStats,
      studiedCount: undo.prevStudiedCount,
      totalStudyMs: undo.prevStudyMs,
      correctCount: undo.prevCorrectCount,
      newStudiedByDeck: nextNewByDeck,
      reviewStudiedByDeck: nextReviewByDeck,
    },
  };
}

// ============================================================================
// Note Creation & Multi-Card Template Generation
// ============================================================================
export function addNoteAndGenerateCards(
  store: AnkiStore,
  params: {
    noteTypeId: string;
    deckId: string;
    fields: Record<string, string>;
    tags: string[];
    mediaIds?: string[];
  }
): { nextStore: AnkiStore; note: AnkiNote; generatedCards: AnkiCard[] } {
  const now = Date.now();
  const noteType =
    store.noteTypes.find((m) => m.id === params.noteTypeId) ||
    store.noteTypes[0];
  const deckName =
    getResolvedDecks(store).find((d) => d.id === params.deckId)?.name ||
    "Default";

  const note: AnkiNote = {
    id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
    noteTypeId: noteType.id,
    deckId: params.deckId,
    fields: { ...params.fields },
    tags: params.tags.filter(Boolean),
    mediaIds: params.mediaIds || [],
    createdAt: now,
    updatedAt: now,
  };

  const generatedCards = buildCardsForNote(note, noteType, deckName);

  return {
    nextStore: {
      ...store,
      customNotes: [note, ...store.customNotes],
      customCards: [...generatedCards, ...store.customCards],
    },
    note,
    generatedCards,
  };
}

export function updateNoteAndRegenerateCards(
  store: AnkiStore,
  noteId: string,
  patch: {
    deckId?: string;
    fields: Record<string, string>;
    tags: string[];
    mediaIds?: string[];
  }
): AnkiStore {
  const existingNote = store.customNotes.find((n) => n.id === noteId);
  if (!existingNote) return store;

  const updatedNote: AnkiNote = {
    ...existingNote,
    deckId: patch.deckId || existingNote.deckId,
    fields: { ...patch.fields },
    tags: patch.tags,
    mediaIds: patch.mediaIds ?? existingNote.mediaIds,
    updatedAt: Date.now(),
  };

  const noteType =
    store.noteTypes.find((m) => m.id === updatedNote.noteTypeId) ||
    store.noteTypes[0];
  const deckName =
    getResolvedDecks(store).find((d) => d.id === updatedNote.deckId)?.name ||
    "Default";

  const newCards = buildCardsForNote(updatedNote, noteType, deckName);
  const remainingCards = store.customCards.filter((c) => c.noteId !== noteId);

  return {
    ...store,
    customNotes: store.customNotes.map((n) =>
      n.id === noteId ? updatedNote : n
    ),
    customCards: [...newCards, ...remainingCards],
  };
}

export function buildEditableFieldsForCard(
  card: AnkiCard,
  noteType: AnkiNoteType
): Record<string, string> {
  if (card.fields) {
    const out: Record<string, string> = {};
    for (const f of noteType.fields) {
      out[f] = card.fields[f] ?? "";
    }
    return out;
  }

  if (noteType.id === "model-core2000") {
    const coreIdxMatch = card.id.match(/core2000-(\d+)/);
    const coreIdx = coreIdxMatch ? coreIdxMatch[1] : "";
    const hasKanji = card.front && card.reading && card.front !== card.reading;
    const furigana = hasKanji ? `${card.front}[${card.reading}]` : card.front;
    return {
      "Optimized-Voc-Index": coreIdx,
      "Vocabulary-Kanji": card.front || "",
      "Vocabulary-Furigana": furigana || "",
      "Vocabulary-Kana": card.reading || card.front || "",
      "Vocabulary-English": card.meaning || "",
      "Vocabulary-Audio": "",
      "Vocabulary-Pos": card.pos || "",
      Caution: "",
      Expression: card.exampleJp || "",
      Reading: card.exampleJp || "",
      "Sentence-Kana": card.reading || "",
      "Sentence-English": card.exampleEn || "",
      "Sentence-Clozed": "",
      "Sentence-Audio": "",
      Notes: [card.urduMeaning, card.sindhiMeaning].filter(Boolean).join(" · "),
      "Core-Index": coreIdx,
      "Optimized-Sent-Index": coreIdx,
      Frequency: coreIdx,
    };
  }

  return {
    Front: card.front || "",
    Reading: card.reading || "",
    Back: card.meaning || "",
    Urdu: card.urduMeaning || "",
    Sindhi: card.sindhiMeaning || "",
    Example: card.exampleJp || "",
    ExampleTranslation: card.exampleEn || "",
  };
}

export function updateBuiltInCardFromFields(
  store: AnkiStore,
  card: AnkiCard,
  patch: {
    noteTypeId: string;
    deckId: string;
    fields: Record<string, string>;
    tags: string[];
    mediaIds: string[];
  }
): AnkiStore {
  const f = patch.fields;
  const front =
    f["Vocabulary-Kanji"] ||
    f.Front ||
    f.Text ||
    Object.values(f).find((v) => v.trim()) ||
    card.front;
  const reading =
    f["Vocabulary-Kana"] ||
    f.Reading ||
    card.reading;
  const meaning =
    f["Vocabulary-English"] ||
    f.Back ||
    card.meaning;
  const pos = f["Vocabulary-Pos"] ?? card.pos;
  const exampleJp = f.Expression || f.Example || card.exampleJp;
  const exampleEn =
    f["Sentence-English"] || f.ExampleTranslation || card.exampleEn;

  const existingProg = store.progressByCardId[card.id];
  const nextProgress = existingProg
    ? {
        ...store.progressByCardId,
        [card.id]: { ...existingProg, tags: patch.tags },
      }
    : store.progressByCardId;

  return {
    ...store,
    progressByCardId: nextProgress,
    cardOverridesById: {
      ...(store.cardOverridesById || {}),
      [card.id]: {
        ...(store.cardOverridesById?.[card.id] || {}),
        noteTypeId: patch.noteTypeId,
        deckId: patch.deckId || card.deckId,
        front,
        reading,
        meaning,
        pos,
        exampleJp,
        exampleEn,
        urduMeaning: f.Urdu ?? card.urduMeaning,
        sindhiMeaning: f.Sindhi ?? card.sindhiMeaning,
        fields: { ...f },
        tags: [...patch.tags],
        mediaIds: [...patch.mediaIds],
      },
    },
  };
}

// ============================================================================
// Filtered Decks, Maintenance, Backups & Dokkai Dictionary Sync
// ============================================================================
export function buildFilteredDeckCards(
  store: AnkiStore,
  query: string,
  limit: number
): string[] {
  const all = getAllNonFilteredCards(store);
  const deckById: Record<string, AnkiDeckMeta> = {};
  for (const d of getResolvedDecks(store)) {
    deckById[d.id] = d;
  }
  const matched = filterCardsByAnkiQuery(
    all,
    query,
    (id) => getCardProgress(store, id),
    deckById
  );
  return matched.slice(0, Math.max(1, limit)).map((c) => c.id);
}

export function runCheckDatabase(store: AnkiStore): {
  nextStore: AnkiStore;
  summary: string;
} {
  const allIds = new Set(getAllNonFilteredCards(store).map((c) => c.id));
  const cleanedProgress: Record<string, AnkiCardProgress> = {};
  let removedOrphans = 0;

  for (const [cid, prog] of Object.entries(store.progressByCardId)) {
    if (allIds.has(cid)) {
      cleanedProgress[cid] = prog;
    } else {
      removedOrphans += 1;
    }
  }

  return {
    nextStore: {
      ...store,
      progressByCardId: cleanedProgress,
    },
    summary: `Database verified (${allIds.size} cards intact, ${removedOrphans} orphaned records cleaned).`,
  };
}

export function runEmptyCardsCleanup(store: AnkiStore): {
  nextStore: AnkiStore;
  removedCount: number;
} {
  let removedCount = 0;
  const filtered = store.customCards.filter((card) => {
    if (!card.front.trim()) {
      removedCount += 1;
      return false;
    }
    if (card.clozeOrdinal && card.fields?.Text) {
      const ords = extractClozeOrdinals(card.fields.Text);
      if (!ords.includes(card.clozeOrdinal)) {
        removedCount += 1;
        return false;
      }
    }
    return true;
  });

  return {
    nextStore: {
      ...store,
      customCards: filtered,
    },
    removedCount,
  };
}

export function createBackupSnapshot(
  store: AnkiStore,
  label: string = "Manual Backup"
): AnkiStore {
  const now = Date.now();
  const payload = JSON.stringify({
    version: store.version,
    customDecks: store.customDecks,
    deletedBuiltInDeckIds: store.deletedBuiltInDeckIds,
    deckOverrides: store.deckOverrides,
    presets: store.presets,
    noteTypes: store.noteTypes,
    customNotes: store.customNotes,
    customCards: store.customCards,
    cardOverridesById: store.cardOverridesById || {},
    progressByCardId: store.progressByCardId,
    dailyStats: store.dailyStats,
    historyByDate: store.historyByDate,
    settings: store.settings,
  });

  const snap: AnkiBackupSnapshot = {
    id: `bak-${now}`,
    createdAt: now,
    label,
    cardCount: getAllNonFilteredCards(store).length,
    payloadJson: payload,
  };

  return {
    ...store,
    backups: [snap, ...(store.backups || [])].slice(0, 5),
  };
}

export function restoreBackupSnapshot(
  store: AnkiStore,
  snap: AnkiBackupSnapshot
): AnkiStore {
  try {
    const parsed = JSON.parse(snap.payloadJson) as Partial<AnkiStore>;
    return {
      ...store,
      ...parsed,
      backups: store.backups,
      lastSyncedAt: Date.now(),
    };
  } catch {
    return store;
  }
}

function findMatchingDictionaryCardIndex(
  cards: AnkiCard[],
  word: string,
  reading: string,
  syncId: string
): number {
  const byId = cards.findIndex((c) => c.id === syncId);
  if (byId !== -1) return byId;

  const normWord = word.trim();
  const normReading = (reading || "").trim();
  return cards.findIndex((c) => {
    if (c.deckId !== DICTIONARY_DECK_ID && c.deckId !== "my-dokkai-words") {
      return false;
    }
    if (c.front.trim() !== normWord) return false;
    const cardReading = (c.reading || "").trim();
    if (!normReading || !cardReading) return true;
    return (
      cardReading === normReading ||
      cardReading === normWord ||
      normReading === normWord
    );
  });
}

export function getPendingDokkaiWordCount(store: AnkiStore): number {
  const dokkaiWords = [
    ...loadPersonalDict(DOKKAI_PERSONAL_DICT_KEY),
    ...loadPersonalDict(CHOUKAI_PERSONAL_DICT_KEY),
  ];
  if (dokkaiWords.length === 0) return 0;

  let pending = 0;
  const seenWords = new Set<string>();
  for (const w of dokkaiWords) {
    const key = `${w.word.trim()}__${(w.reading || w.word).trim()}`;
    if (seenWords.has(key)) continue;
    seenWords.add(key);
    const idx = findMatchingDictionaryCardIndex(
      store.customCards,
      w.word,
      w.reading,
      `dokkai-sync-${w.id}`
    );
    if (idx === -1) pending += 1;
  }
  return pending;
}

export function syncPersonalDictionariesIntoAnki(store: AnkiStore): {
  nextStore: AnkiStore;
  importedCount: number;
  changed: boolean;
} {
  const dokkaiItems = loadPersonalDict(DOKKAI_PERSONAL_DICT_KEY).map((w) => ({
    word: w,
    source: "dokkai" as const,
  }));
  const choukaiItems = loadPersonalDict(CHOUKAI_PERSONAL_DICT_KEY).map((w) => ({
    word: w,
    source: "choukai" as const,
  }));
  const combinedItems = [...dokkaiItems, ...choukaiItems];
  const now = Date.now();

  let changed = false;
  const nextCustomDecks = store.customDecks.filter(
    (d) => d.id !== "my-dokkai-words"
  );
  if (nextCustomDecks.length !== store.customDecks.length) {
    changed = true;
  }

  const nextCustomCards: AnkiCard[] = store.customCards.map((c) => {
    if (c.deckId === "my-dokkai-words") {
      changed = true;
      return { ...c, deckId: DICTIONARY_DECK_ID };
    }
    return c;
  });

  const newCards: AnkiCard[] = [];
  for (const { word: w, source } of combinedItems) {
    const cleanWord = w.word.trim();
    if (!cleanWord) continue;
    const syncId = `dokkai-sync-${w.id}`;
    const existingIdx = findMatchingDictionaryCardIndex(
      nextCustomCards,
      cleanWord,
      w.reading,
      syncId
    );
    const pendingIdx = findMatchingDictionaryCardIndex(
      newCards,
      cleanWord,
      w.reading,
      syncId
    );

    if (existingIdx !== -1) {
      const existing = nextCustomCards[existingIdx];
      const nextReading = w.reading || existing.reading || cleanWord;
      const nextMeaning = w.meaning || existing.meaning;
      const legacyNoteWasInExampleEn =
        Boolean(w.note) &&
        !existing.exampleJp &&
        existing.exampleEn === w.note;
      const enriched = enrichAnkiCardBack({
        ...existing,
        front: cleanWord,
        reading: nextReading,
        romaji: w.romaji || existing.romaji,
        meaning: nextMeaning,
        meaningUrRo: w.meaningUrRo || existing.meaningUrRo,
        urduMeaning: w.urduMeaning || existing.urduMeaning,
        sindhiMeaning: w.sindhiMeaning || existing.sindhiMeaning,
        exampleJp: w.exampleJp || existing.exampleJp,
        exampleJpFurigana: existing.exampleJpFurigana,
        exampleRomaji: w.exampleRomaji || existing.exampleRomaji,
        exampleEn:
          w.exampleEn ||
          (legacyNoteWasInExampleEn ? undefined : existing.exampleEn),
      });
      const resolvedReading = enriched.reading || nextReading;
      const nextRomaji = enriched.romaji;
      const nextMeaningUrRo = enriched.meaningUrRo;
      const nextUrdu = enriched.urduMeaning;
      const nextSindhi = enriched.sindhiMeaning;
      const nextNote = w.note || existing.note || undefined;
      const nextPos = enriched.pos || existing.pos;
      const nextExampleJp = enriched.exampleJp;
      const nextExampleJpFurigana = enriched.exampleJpFurigana;
      const nextExampleRomaji = enriched.exampleRomaji;
      const nextExampleEn = enriched.exampleEn;
      const existingTags = existing.tags || [];
      const nextTags = Array.from(
        new Set([...existingTags, source, "dictionary"])
      );
      const nextSentenceAudioTag = w.sentenceAudioName
        ? `[sound:${w.sentenceAudioName}]`
        : existing.fields?.["Sentence-Audio"] || "";
      const prevSentenceAudioTag = existing.fields?.["Sentence-Audio"] || "";
      const nextFields =
        nextSentenceAudioTag !== prevSentenceAudioTag ||
        (w.sentenceAudioName && !existing.fields)
          ? {
              ...(existing.fields || {
                "Vocabulary-Kanji": cleanWord,
                "Vocabulary-Kana": resolvedReading,
                "Vocabulary-English": nextMeaning,
                Expression: nextExampleJp || "",
                "Sentence-English": nextExampleEn || "",
              }),
              "Sentence-Audio": nextSentenceAudioTag,
            }
          : existing.fields;

      if (
        existing.deckId !== DICTIONARY_DECK_ID ||
        existing.reading !== resolvedReading ||
        existing.romaji !== nextRomaji ||
        existing.meaning !== nextMeaning ||
        existing.meaningUrRo !== nextMeaningUrRo ||
        existing.urduMeaning !== nextUrdu ||
        existing.sindhiMeaning !== nextSindhi ||
        existing.note !== nextNote ||
        existing.pos !== nextPos ||
        existing.exampleJp !== nextExampleJp ||
        existing.exampleJpFurigana !== nextExampleJpFurigana ||
        existing.exampleRomaji !== nextExampleRomaji ||
        existing.exampleEn !== nextExampleEn ||
        nextSentenceAudioTag !== prevSentenceAudioTag ||
        nextTags.length !== existingTags.length
      ) {
        nextCustomCards[existingIdx] = {
          ...existing,
          deckId: DICTIONARY_DECK_ID,
          reading: resolvedReading,
          romaji: nextRomaji,
          meaning: nextMeaning,
          meaningUrRo: nextMeaningUrRo,
          urduMeaning: nextUrdu,
          sindhiMeaning: nextSindhi,
          note: nextNote,
          pos: nextPos,
          exampleJp: nextExampleJp,
          exampleJpFurigana: nextExampleJpFurigana,
          exampleRomaji: nextExampleRomaji,
          exampleEn: nextExampleEn,
          fields: nextFields,
          tags: nextTags,
        };
        changed = true;
      }
      continue;
    }

    if (pendingIdx !== -1) continue;

    const draftCard: AnkiCard = {
      id: syncId,
      deckId: DICTIONARY_DECK_ID,
      front: cleanWord,
      reading: w.reading || cleanWord,
      romaji: w.romaji || undefined,
      meaning: w.meaning,
      meaningUrRo: w.meaningUrRo || undefined,
      urduMeaning: w.urduMeaning || undefined,
      sindhiMeaning: w.sindhiMeaning || undefined,
      note: w.note || undefined,
      exampleJp: w.exampleJp || undefined,
      exampleRomaji: w.exampleRomaji || undefined,
      exampleEn: w.exampleEn || undefined,
      pos: undefined,
      tags: [source, "dictionary"],
      isCustom: true,
      createdAt: w.addedAt || now,
    };
    const enriched = enrichAnkiCardBack(draftCard);
    const sentenceAudioFields: Record<string, string> | undefined = w.sentenceAudioName
      ? {
          "Vocabulary-Kanji": cleanWord,
          "Vocabulary-Kana": enriched.reading || draftCard.reading || cleanWord,
          "Vocabulary-English": draftCard.meaning,
          Expression: enriched.exampleJp || "",
          "Sentence-English": enriched.exampleEn || "",
          "Sentence-Audio": `[sound:${w.sentenceAudioName}]`,
        }
      : undefined;
    newCards.push({
      ...draftCard,
      reading: enriched.reading || draftCard.reading,
      romaji: enriched.romaji,
      meaningUrRo: enriched.meaningUrRo,
      urduMeaning: enriched.urduMeaning,
      sindhiMeaning: enriched.sindhiMeaning,
      pos: enriched.pos,
      exampleJp: enriched.exampleJp,
      exampleJpFurigana: enriched.exampleJpFurigana,
      exampleRomaji: enriched.exampleRomaji,
      exampleEn: enriched.exampleEn,
      ...(sentenceAudioFields ? { fields: sentenceAudioFields } : {}),
    });
    changed = true;
  }

  const nextDeletedBuiltIn =
    combinedItems.length > 0
      ? store.deletedBuiltInDeckIds.filter((id) => id !== DICTIONARY_DECK_ID)
      : store.deletedBuiltInDeckIds;
  if (nextDeletedBuiltIn.length !== store.deletedBuiltInDeckIds.length) {
    changed = true;
  }

  const nextActiveDeckId =
    store.activeDeckId === "my-dokkai-words" ||
    LEGACY_REMOVED_DECK_IDS.has(store.activeDeckId)
      ? DICTIONARY_DECK_ID
      : store.activeDeckId;
  if (nextActiveDeckId !== store.activeDeckId) {
    changed = true;
  }

  if (!changed && newCards.length === 0) {
    return {
      nextStore: store,
      importedCount: 0,
      changed: false,
    };
  }

  return {
    nextStore: {
      ...store,
      activeDeckId: nextActiveDeckId,
      customDecks: nextCustomDecks,
      deletedBuiltInDeckIds: nextDeletedBuiltIn,
      customCards: [...newCards, ...nextCustomCards],
      lastSyncedAt: now,
    },
    importedCount: newCards.length,
    changed: true,
  };
}

let pendingPersistSync: Promise<AnkiStore> | null = null;

export async function syncPersonalDictionariesToPersistedAnki(): Promise<AnkiStore> {
  const run = async (): Promise<AnkiStore> => {
    const now = Date.now();
    let baseStore: AnkiStore;
    try {
      const idbRaw = await loadAnkiStoreFromIdb();
      baseStore = idbRaw ? normalizeAnkiStore(idbRaw, now) : loadAnkiStore(now);
    } catch {
      baseStore = loadAnkiStore(now);
    }
    const { nextStore, changed } = syncPersonalDictionariesIntoAnki(baseStore);
    if (!changed) return baseStore;
    saveAnkiStore(nextStore);
    await saveAnkiStoreToIdb(nextStore);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("nihongo-anki-store-updated", { detail: nextStore })
      );
    }
    return nextStore;
  };

  pendingPersistSync = (
    pendingPersistSync || Promise.resolve(createDefaultAnkiStore())
  ).then(run, run);
  return pendingPersistSync;
}

export function importAnkiPlainTextIntoStore(
  store: AnkiStore,
  rawText: string,
  fallbackDeckName: string = "Imported Deck"
): {
  nextStore: AnkiStore;
  importedNotes: number;
  importedCards: number;
  deckNames: string[];
} {
  const parsed = parseAnkiPlainTextImport(rawText, fallbackDeckName);
  if (parsed.notes.length === 0) {
    return {
      nextStore: store,
      importedNotes: 0,
      importedCards: 0,
      deckNames: [],
    };
  }

  const now = Date.now();
  const existingDecks = getResolvedDecks(store);
  const deckByName = new Map<string, AnkiDeckMeta>();
  for (const d of existingDecks) {
    deckByName.set(d.name.toLowerCase(), d);
  }

  const addedDecks: AnkiDeckMeta[] = [];
  const ensureDeck = (name: string): AnkiDeckMeta => {
    const clean = name.trim() || fallbackDeckName;
    const key = clean.toLowerCase();
    const existing = deckByName.get(key);
    if (existing) return existing;

    const created: AnkiDeckMeta = {
      id: `imp-deck-${now}-${addedDecks.length + 1}`,
      name: clean,
      description: "Imported via Anki Plain Text / TSV / CSV importer.",
      newPerDay: store.settings.newPerDayDefault,
      reviewsPerDay: store.settings.reviewsPerDayDefault,
      presetId: "preset-default",
      isCustom: true,
    };
    addedDecks.push(created);
    deckByName.set(key, created);
    return created;
  };

  const addedNotes: AnkiNote[] = [];
  const addedCards: AnkiCard[] = [];

  const basicModel =
    store.noteTypes.find((m) => m.kind === "basic") || store.noteTypes[0];
  const reversedModel =
    store.noteTypes.find((m) => m.kind === "basic-reversed") || basicModel;
  const clozeModel =
    store.noteTypes.find((m) => m.kind === "cloze") || basicModel;
  const jpModel =
    store.noteTypes.find((m) => m.kind === "japanese") || basicModel;

  parsed.notes.forEach((row, idx) => {
    const deck = ensureDeck(row.deckName);
    const hint = row.noteTypeHint.toLowerCase();
    let model = basicModel;
    if (hint.includes("cloze")) model = clozeModel;
    else if (hint.includes("revers")) model = reversedModel;
    else if (hint.includes("japan") || row.fields.length >= 3) model = jpModel;

    const fields: Record<string, string> = {};
    if (model.kind === "cloze") {
      fields.Text = row.fields[0] || "";
      fields["Back Extra"] = row.fields[1] || "";
    } else if (model.kind === "japanese") {
      fields.Front = row.fields[0] || "";
      if (row.fields.length === 2) {
        fields.Back = row.fields[1] || "";
      } else {
        fields.Reading = row.fields[1] || "";
        fields.Back = row.fields[2] || "";
        if (row.fields[3]) fields.Urdu = row.fields[3];
        if (row.fields[4]) fields.Example = row.fields[4];
      }
    } else {
      fields.Front = row.fields[0] || "";
      fields.Back = row.fields.slice(1).join("\n") || "";
    }

    const note: AnkiNote = {
      id: `imp-note-${now}-${idx}`,
      noteTypeId: model.id,
      deckId: deck.id,
      fields,
      tags: row.tags,
      createdAt: now + idx,
      updatedAt: now + idx,
    };

    const cards = buildCardsForNote(note, model, deck.name);
    addedNotes.push(note);
    addedCards.push(...cards);
  });

  return {
    nextStore: {
      ...store,
      customDecks: [...store.customDecks, ...addedDecks],
      customNotes: [...addedNotes, ...store.customNotes],
      customCards: [...addedCards, ...store.customCards],
    },
    importedNotes: addedNotes.length,
    importedCards: addedCards.length,
    deckNames: Array.from(new Set(addedDecks.map((d) => d.name))),
  };
}

export function importJsonFlashcardsIntoStore(
  store: AnkiStore,
  rawJsonText: string,
  fallbackDeckName: string = "Imported JSON Deck"
): {
  nextStore: AnkiStore;
  importedCards: number;
  deckName: string;
  wasCollectionBackup: boolean;
} {
  const parsed = JSON.parse(rawJsonText) as unknown;

  // 1. Check if it's a full AnkiDroid Studio collection backup JSON
  if (
    parsed &&
    typeof parsed === "object" &&
    !Array.isArray(parsed) &&
    ("progressByCardId" in parsed || "customCards" in parsed || "presets" in parsed)
  ) {
    const snap: AnkiBackupSnapshot = {
      id: `imp-${Date.now()}`,
      createdAt: Date.now(),
      label: fallbackDeckName,
      cardCount: 0,
      payloadJson: rawJsonText,
    };
    const nextStore = restoreBackupSnapshot(store, snap);
    return {
      nextStore,
      importedCards: nextStore.customCards.length,
      deckName: fallbackDeckName,
      wasCollectionBackup: true,
    };
  }

  // 2. Otherwise support JSON flashcard arrays or { name/deckName, cards/notes } objects
  const obj =
    parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  const rowsRaw = Array.isArray(parsed)
    ? parsed
    : obj && Array.isArray(obj.cards)
      ? obj.cards
      : obj && Array.isArray(obj.notes)
        ? obj.notes
        : [];

  if (rowsRaw.length === 0) {
    return {
      nextStore: store,
      importedCards: 0,
      deckName: fallbackDeckName,
      wasCollectionBackup: false,
    };
  }

  const deckName =
    (obj &&
      typeof (obj.deckName || obj.name || obj.title) === "string" &&
      String(obj.deckName || obj.name || obj.title).trim()) ||
    fallbackDeckName;

  const tsvLines = rowsRaw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      const front = String(
        r.front ?? r.Front ?? r.question ?? r.Question ?? r.word ?? r.term ?? ""
      ).trim();
      const reading = String(r.reading ?? r.Reading ?? r.kana ?? "").trim();
      const back = String(
        r.back ?? r.Back ?? r.meaning ?? r.Meaning ?? r.answer ?? r.Answer ?? r.definition ?? ""
      ).trim();
      if (!front && !back) return null;
      return reading ? `${front}\t${reading}\t${back}` : `${front}\t${back}`;
    })
    .filter((x): x is string => Boolean(x));

  if (tsvLines.length === 0) {
    return {
      nextStore: store,
      importedCards: 0,
      deckName,
      wasCollectionBackup: false,
    };
  }

  const res = importAnkiPlainTextIntoStore(store, tsvLines.join("\n"), deckName);
  return {
    nextStore: res.nextStore,
    importedCards: res.importedCards,
    deckName: res.deckNames[0] || deckName,
    wasCollectionBackup: false,
  };
}


