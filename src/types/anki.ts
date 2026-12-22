export type AnkiCardState =
  | "new"
  | "learning"
  | "review"
  | "relearning"
  | "suspended"
  | "buried";

export type AnkiRating = "again" | "hard" | "good" | "easy";

export type AnkiFlag = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type AnkiSchedulerType = "fsrs" | "sm2";

export type AnkiView =
  | "decks"
  | "deck-details"
  | "study"
  | "browser"
  | "stats"
  | "settings";

export interface AnkiCardTemplate {
  id: string;
  name: string;
  qfmt: string;
  afmt: string;
}

export type AnkiNoteModelKind =
  | "basic"
  | "basic-reversed"
  | "basic-type"
  | "cloze"
  | "japanese";

export interface AnkiNoteType {
  id: string;
  name: string;
  kind: AnkiNoteModelKind;
  fields: string[];
  templates: AnkiCardTemplate[];
  css: string;
  isBuiltIn?: boolean;
  customized?: boolean;
}

export interface AnkiNote {
  id: string;
  noteTypeId: string;
  deckId: string;
  fields: Record<string, string>;
  tags: string[];
  mediaIds?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface AnkiMediaItem {
  id: string;
  name: string;
  mimeType: string;
  kind: "image" | "audio";
  dataUrl: string;
  isIdbStored?: boolean;
  sizeBytes: number;
  createdAt: number;
}

export interface AnkiDeckPreset {
  id: string;
  name: string;
  newPerDay: number;
  reviewsPerDay: number;
  newCardsIgnoreReviewLimit?: boolean;
  limitsStartFromTop?: boolean;
  learningStepsMin: number[];
  relearningStepsMin: number[];
  graduatingIntervalDays: number;
  easyIntervalDays: number;
  minimumIntervalDays?: number;
  leechThreshold?: number;
  leechAction?: "tag" | "suspend";
  scheduler: AnkiSchedulerType;
  fsrsDesiredRetention: number;
  maximumIntervalDays?: number;
  intervalModifier?: number;
  easyBonus?: number;
  hardIntervalMultiplier?: number;
  buryNewSiblings: boolean;
  buryReviewSiblings: boolean;
  buryInterdayLearningSiblings?: boolean;
  displayOrder: "added" | "random" | "due";
  newReviewPriority?: "mix" | "after" | "before";
  interdayLearningOrder?: "mix" | "after" | "before";
  dontPlayAudioAutomatically?: boolean;
  skipQuestionWhenReplayingAnswer?: boolean;
  maxAnswerSeconds: number;
  showAnswerTimer: boolean;
  autoAdvanceQuestionSeconds?: number;
  autoAdvanceAnswerSeconds?: number;
}

export interface AnkiDeckMeta {
  id: string;
  name: string; // Supports sub-deck hierarchy via "::" (e.g. "JLPT::N4::Grammar")
  description: string;
  newPerDay: number;
  reviewsPerDay: number;
  presetId?: string;
  isFiltered?: boolean;
  filterQuery?: string;
  filterLimit?: number;
  filteredCardIds?: string[];
  isCustom?: boolean;
}

export interface AnkiCard {
  id: string;
  noteId?: string;
  noteTypeId?: string;
  templateId?: string;
  templateName?: string;
  clozeOrdinal?: number;
  deckId: string;
  front: string;
  reading?: string;
  romaji?: string;
  onyomi?: string;
  kunyomi?: string;
  meaning: string;
  meaningUrRo?: string;
  urduMeaning?: string;
  sindhiMeaning?: string;
  note?: string;
  formation?: string;
  exampleJp?: string;
  exampleJpFurigana?: string;
  exampleRomaji?: string;
  exampleEn?: string;
  pos?: string;
  jlpt?: string;
  tags?: string[];
  fields?: Record<string, string>;
  mediaIds?: string[];
  typeInAnswerField?: string;
  isCustom?: boolean;
  createdAt?: number;
}

export interface AnkiCardProgress {
  state: AnkiCardState;
  stepIndex: number;
  intervalDays: number;
  ease: number;
  stability: number; // FSRS S (days)
  difficulty: number; // FSRS D (1..10)
  reps: number;
  lapses: number;
  dueAt: number;
  lastReviewedAt?: number;
  buriedUntilDateKey?: string;
  flag?: AnkiFlag;
  marked?: boolean;
  tags?: string[];
}

export interface AnkiDeckStats {
  dueNew: number;
  dueLearning: number;
  dueReview: number;
  totalNew: number;
  totalCards: number;
}

export interface AnkiUndoEntry {
  cardId: string;
  deckId: string;
  prevProgress: AnkiCardProgress | null;
  wasNewToday: boolean;
  wasReviewToday: boolean;
  prevStudiedCount: number;
  prevStudyMs: number;
  prevCorrectCount: number;
}

export interface AnkiDailyStats {
  dateKey: string;
  studiedCount: number;
  totalStudyMs: number;
  correctCount: number;
  newStudiedByDeck: Record<string, number>;
  reviewStudiedByDeck: Record<string, number>;
}

export interface AnkiBackupSnapshot {
  id: string;
  createdAt: number;
  label: string;
  cardCount: number;
  payloadJson: string;
}

export interface AnkiSettings {
  newPerDayDefault: number;
  reviewsPerDayDefault: number;
  showReadingHintOnFront: boolean;
  showRomaji: boolean;
  autoPlayAudio: boolean;
  autoPlayAudioUserSet?: boolean;
  tapCardToReveal: boolean;
  // Full AnkiDroid-parity global settings
  themeMode: "black" | "dark" | "light";
  showRemainingCount: boolean;
  showAnswerTimer: boolean;
  swipeGestures: boolean;
  whiteboardEnabled: boolean;
  keepScreenAwake: boolean;
  autoAdvanceSeconds: number;
  dayStartHour: number;
  ankiWebEmail: string;
  autoSync: boolean;
  syncMedia: boolean;
  fontSizeScale: number;
  notifyWhen?: "never" | "pending" | "always";
  vibrateOnNotify?: boolean;
  blinkLight?: boolean;
  answerButtonSize?: "compact" | "normal" | "large";
  newStudyScreenEnabled?: boolean;
  bluetoothControls?: boolean;
  backupFrequencyHours?: number;
}

export interface AnkiStore {
  version: 2;
  activeDeckId: string;
  customDecks: AnkiDeckMeta[];
  deletedBuiltInDeckIds: string[];
  deckOverrides: Record<
    string,
    {
      name?: string;
      description?: string;
      newPerDay?: number;
      reviewsPerDay?: number;
      presetId?: string;
      collapsed?: boolean;
    }
  >;
  presets: AnkiDeckPreset[];
  noteTypes: AnkiNoteType[];
  customNotes: AnkiNote[];
  customCards: AnkiCard[];
  cardOverridesById?: Record<string, Partial<AnkiCard>>;
  mediaLibrary: AnkiMediaItem[];
  progressByCardId: Record<string, AnkiCardProgress>;
  dailyStats: AnkiDailyStats;
  historyByDate: Record<string, { studied: number; minutes: number }>;
  extraNewAllowedByDeck: Record<string, number>;
  todayNewLimitByDeck?: Record<string, number>;
  todayReviewLimitByDeck?: Record<string, number>;
  studyAheadByDeck: Record<string, boolean>;
  settings: AnkiSettings;
  backups: AnkiBackupSnapshot[];
  lastSyncedAt: number | null;
  pinnedDeckIds?: string[];
}
