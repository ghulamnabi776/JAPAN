import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eraser,
  FileSpreadsheet,
  Filter,
  Flag,
  Home,
  Info,
  List,
  MoreVertical,
  Package,
  Plus,
  Trash2,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  AnkiBackupSnapshot,
  AnkiCard,
  AnkiDeckMeta,
  AnkiDeckPreset,
  AnkiDeckStats,
  AnkiFlag,
  AnkiMediaItem,
  AnkiNote,
  AnkiNoteType,
  AnkiRating,
  AnkiSettings,
  AnkiStore,
  AnkiUndoEntry,
  AnkiView,
} from "../types/anki";
import type { ExplanationLang } from "../types/grammar";
import {
  clearAllIdbMedia,
  playAnkiSoundFileAndWait,
  stopAnkiAudioPlayback,
} from "../utils/ankiMediaIdb";
import {
  clearAnkiStoreFromIdb,
  loadAnkiStoreFromIdb,
  saveAnkiStoreToIdb,
} from "../utils/ankiStoreIdb";
import { BUILTIN_ANKI_DECKS, DICTIONARY_DECK_ID } from "../data/ankiDecks";
import {
  addNoteAndGenerateCards,
  ANKI_FLAG_META,
  ANKI_STORAGE_IDB_ONLY_KEY,
  applyCardReview,
  buildDeckTreeRows,
  buildEditableFieldsForCard,
  buildFilteredDeckCards,
  computeDeckStats,
  createBackupSnapshot,
  createDefaultAnkiStore,
  DEFAULT_ANKI_SETTINGS,
  DEFAULT_PRESET_FSRS,
  ensureTodayStats,
  getAllDeckCards,
  getCardProgress,
  getDeckCards,
  getDeckPreset,
  getPendingDokkaiWordCount,
  getResolvedDecks,
  getTodayDateKey,
  importAnkiPlainTextIntoStore,
  importJsonFlashcardsIntoStore,
  loadAnkiStore,
  normalizeAnkiStore,
  pickNextStudyCard,
  previewNextIntervals,
  restoreBackupSnapshot,
  revertLastReview,
  runCheckDatabase,
  runEmptyCardsCleanup,
  saveAnkiStore,
  syncPersonalDictionariesIntoAnki,
  updateBuiltInCardFromFields,
  updateNoteAndRegenerateCards,
} from "../utils/ankiStorage";
import {
  diffTypedAnswer,
  renderClozeText,
  renderMustacheTemplate,
  stripHtmlToText,
} from "../utils/ankiTemplateEngine";
import { exportDeckAsApkg, importApkgIntoStore } from "../utils/apkgEngine";
import {
  buildHeadwordRubySegments,
  buildSentenceRubySegments,
  enrichAnkiCardBack,
} from "../utils/ankiWordEnricher";
import { speakJapanese, stopJapaneseSpeech } from "../utils/speech";
import { AnkiCardBrowser } from "./anki/AnkiCardBrowser";
import { AnkiDeckOptionsModal } from "./anki/AnkiDeckOptionsModal";
import {
  AnkiHtmlRenderer,
  extractSoundFilenames,
  scopeAnkiCss,
} from "./anki/AnkiHtmlRenderer";
import { AnkiNoteEditorModal } from "./anki/AnkiNoteEditorModal";
import { AnkiNoteTypeManagerModal } from "./anki/AnkiNoteTypeManagerModal";
import { AnkiRichText } from "./anki/AnkiRichText";
import { AnkiSettingsScreen } from "./anki/AnkiSettingsScreen";
import { AnkiStatsScreen } from "./anki/AnkiStatsScreen";

interface AnkiStudioProps {
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
  speechRate: number;
  onBackToTango: () => void;
  onBackHome: () => void;
}

function AnkiMenuIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
    </svg>
  );
}

function AnkiSyncIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
    </svg>
  );
}

function AnkiDecksIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z" />
    </svg>
  );
}

function AnkiCardBrowserIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="5" width="14" height="10" rx="2" />
      <path d="M7 18h12a2 2 0 0 0 2-2V9" />
    </svg>
  );
}

function AnkiStatsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="13" width="3.5" height="7" rx="0.5" />
      <rect x="10.25" y="4" width="3.5" height="16" rx="0.5" />
      <rect x="16.5" y="9" width="3.5" height="11" rx="0.5" />
    </svg>
  );
}

function AnkiGearIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
    </svg>
  );
}

function AnkiHelpIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
    </svg>
  );
}

function AnkiSupportIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm7.46 7.12-2.78 1.15a4.982 4.982 0 0 0-2.95-2.94l1.15-2.78c2.1.8 3.77 2.47 4.58 4.57zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zM9.13 4.54l1.17 2.78a4.996 4.996 0 0 0-2.97 2.97L4.54 9.13a7.984 7.984 0 0 1 4.59-4.59zM4.54 14.87l2.78-1.15a4.97 4.97 0 0 0 2.96 2.96l-1.15 2.78a7.984 7.984 0 0 1-4.59-4.59zm10.34 4.59-1.15-2.78a4.996 4.996 0 0 0 2.97-2.97l2.78 1.15a8.02 8.02 0 0 1-4.6 4.6z" />
    </svg>
  );
}

function AnkiUndoIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z" />
    </svg>
  );
}

function AnkiSolidWrenchIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z" />
    </svg>
  );
}

function AnkiCustomStudyIcon({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z" />
    </svg>
  );
}

function AnkiFlagIcon({
  className = "h-5 w-5",
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {filled ? (
        <path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z" />
      ) : (
        <path d="M14 6l-1-2H5v17h2v-7h5l1 2h7V6h-6zm4 8h-4l-1-2H7V6h5l1 2h5v6z" />
      )}
    </svg>
  );
}

function AnkiRedoIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z" />
    </svg>
  );
}

function AnkiWhiteboardMenuIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 14.5c2-4.5 4.2-7.2 5.4-6.7 1.3.5-.6 4.7-2 7.3-.9 1.6 1 2 2.4.6l7.5-7.6a1.6 1.6 0 0 1 2.2 2.3l-7.2 7.3" />
      <path d="M15.5 18.5h4" />
    </svg>
  );
}

function AnkiEditPencilIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

function AnkiTagLabelIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z" />
    </svg>
  );
}

function AnkiBuryCardIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="7" y="4" width="12" height="12" rx="1.6" strokeDasharray="2.4 2" />
      <path d="M4 8v10a2 2 0 0 0 2 2h10" />
    </svg>
  );
}

function AnkiSuspendCircleIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9 16h2V8H9v8zm3-14C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-4h2V8h-2v8z" />
    </svg>
  );
}

function AnkiDeleteTrashIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

function AnkiStarMenuIcon({
  className = "h-5 w-5",
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {filled ? (
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      ) : (
        <path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z" />
      )}
    </svg>
  );
}

function AnkiRescheduleIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z" />
    </svg>
  );
}

function AnkiReplayMediaIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
    </svg>
  );
}

function AnkiMicIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
    </svg>
  );
}

function getCardIndexNumber(pos?: string): string | null {
  if (!pos) return null;
  const match = pos.match(/#(\d+)/);
  return match ? match[1] : null;
}

function getCardPosLabel(formation?: string, pos?: string): string | null {
  if (formation && formation.trim()) return formation.trim();
  if (!pos) return null;
  if (/^Core #\d+$/i.test(pos.trim())) return null;
  return pos.replace(/\s*·?\s*#\d+$/, "").trim() || null;
}

function isJapaneseCardText(text: string): boolean {
  return /[\u3040-\u30ff\u4e00-\u9faf]/.test(text);
}

function AnkiBlueStarHeaderArt() {
  return (
    <div className="relative h-[156px] w-full shrink-0 overflow-hidden bg-[#000000] select-none">
      <svg
        viewBox="0 0 300 160"
        preserveAspectRatio="xMinYMin slice"
        aria-hidden="true"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="ankiStarGrad" x1="15%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#127AE0" />
            <stop offset="52%" stopColor="#3B9EF5" />
            <stop offset="100%" stopColor="#8BD1FF" />
          </linearGradient>
        </defs>
        <rect width="300" height="160" fill="#000000" />
        <path
          d="M-36,-32 L134,-28 C126,10 116,40 114,56 C112,72 126,84 148,104 C168,122 186,144 202,174 L-36,174 Z"
          fill="url(#ankiStarGrad)"
          stroke="#2E3136"
          strokeWidth="36"
          strokeLinejoin="round"
          paintOrder="stroke fill"
        />
      </svg>
    </div>
  );
}

export function AnkiStudio({
  showFurigana,
  showRomaji,
  explanationLang,
  speechRate,
  onBackToTango,
  onBackHome,
}: AnkiStudioProps) {
  const [store, setStore] = useState<AnkiStore>(
    () => syncPersonalDictionariesIntoAnki(loadAnkiStore()).nextStore
  );
  const [view, setView] = useState<AnkiView>("decks");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);

  // Study State
  const [studyDeckId, setStudyDeckId] = useState<string>(store.activeDeckId);
  const [detailsDeckId, setDetailsDeckId] = useState<string>(
    store.activeDeckId
  );
  const [answerShown, setAnswerShown] = useState(false);
  const [typedInput, setTypedInput] = useState("");
  const [showFrontReading, setShowFrontReading] = useState(
    Boolean(store.settings.showReadingHintOnFront)
  );
  const [undoStack, setUndoStack] = useState<AnkiUndoEntry[]>([]);
  const [redoStack, setRedoStack] = useState<
    Array<{
      undoEntry: AnkiUndoEntry;
      postProgress: AnkiStore["progressByCardId"][string] | null;
      postDailyStats: AnkiStore["dailyStats"];
    }>
  >([]);
  const [answerSecondsElapsed, setAnswerSecondsElapsed] = useState(0);
  const cardShownAtRef = useRef<number>(Date.now());

  // Reviewer Menus & Whiteboard
  const [reviewerMenuOpen, setReviewerMenuOpen] = useState(false);
  const [rescheduleSubmenuOpen, setRescheduleSubmenuOpen] = useState(false);
  const [rescheduleModalCard, setRescheduleModalCard] =
    useState<AnkiCard | null>(null);
  const [rescheduleDaysInput, setRescheduleDaysInput] = useState("1");
  const [editTagsModalCard, setEditTagsModalCard] = useState<AnkiCard | null>(
    null
  );
  const [editTagsInput, setEditTagsInput] = useState("");
  const [flagMenuOpen, setFlagMenuOpen] = useState(false);
  const [cardInfoOpen, setCardInfoOpen] = useState(false);
  const [whiteboardActive, setWhiteboardActive] = useState(
    store.settings.whiteboardEnabled
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  // Deck Context Actions
  const [deckContextTarget, setDeckContextTarget] =
    useState<AnkiDeckMeta | null>(null);
  const [renameDeckModalTarget, setRenameDeckModalTarget] =
    useState<AnkiDeckMeta | null>(null);
  const [renameDeckInput, setRenameDeckInput] = useState("");
  const [editDescModalTarget, setEditDescModalTarget] =
    useState<AnkiDeckMeta | null>(null);
  const [editDescInput, setEditDescInput] = useState("");

  // Note Editor / Browser / Modals
  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [noteEditorDeckId, setNoteEditorDeckId] = useState(store.activeDeckId);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [templateEditorNoteTypeId, setTemplateEditorNoteTypeId] = useState<
    string | null
  >(null);
  const [noteTypeManagerOpen, setNoteTypeManagerOpen] = useState(false);
  const [exportDeckTarget, setExportDeckTarget] = useState<AnkiDeckMeta | null>(
    null
  );
  const [browserInitialDeck, setBrowserInitialDeck] = useState("all");

  const [fabMenuOpen, setFabMenuOpen] = useState(false);
  const [createDeckModalOpen, setCreateDeckModalOpen] = useState(false);
  const [filteredDeckModalOpen, setFilteredDeckModalOpen] = useState(false);
  const [deckOptionsTargetId, setDeckOptionsTargetId] = useState<string | null>(
    null
  );
  const [customStudyModalOpen, setCustomStudyModalOpen] = useState(false);
  const [deckInfoModalOpen, setDeckInfoModalOpen] = useState(false);
  const [sharedPacksModalOpen, setSharedPacksModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // New Deck / Filtered Deck Form State
  const [newDeckName, setNewDeckName] = useState("");
  const [filteredName, setFilteredName] = useState("Custom Study Session");
  const [filteredQuery, setFilteredQuery] = useState("is:due");
  const [filteredLimit, setFilteredLimit] = useState(40);

  // Sync & Toast & Import
  const [isSyncing, setIsSyncing] = useState(false);
  const [isImportingApkg, setIsImportingApkg] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pasteImportOpen, setPasteImportOpen] = useState(false);
  const [pasteImportDeckName, setPasteImportDeckName] = useState("My Sample Deck");
  const [pasteImportText, setPasteImportText] = useState("");
  const [clockTick, setClockTick] = useState<number>(() => Date.now());
  const toastTimerRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const swipeStartXRef = useRef<number | null>(null);
  const apkgOrTextInputRef = useRef<HTMLInputElement | null>(null);
  const hydratedFromIdbRef = useRef(false);
  const userTouchedBeforeHydrateRef = useRef(false);
  const skipNextMutationFlagRef = useRef(false);
  const systemSyncMutationRef = useRef(false);
  const isFirstPersistEffectRef = useRef(true);
  const storeRef = useRef(store);
  storeRef.current = store;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      stopJapaneseSpeech();
      stopAnkiAudioPlayback();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (longPressTimerRef.current)
        window.clearTimeout(longPressTimerRef.current);
    };
  }, []);

  // Hydrate full collection & SRS progress from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    const hadIdbOnlyFlag = (() => {
      try {
        return localStorage.getItem(ANKI_STORAGE_IDB_ONLY_KEY) === "1";
      } catch {
        return false;
      }
    })();

    void loadAnkiStoreFromIdb()
      .then((idbRaw) => {
        if (cancelled || hydratedFromIdbRef.current) return;
        hydratedFromIdbRef.current = true;

        if (!idbRaw) {
          if (!hadIdbOnlyFlag) {
            saveAnkiStore(storeRef.current);
            void saveAnkiStoreToIdb(storeRef.current).catch(() => {});
          }
          return;
        }
        if (userTouchedBeforeHydrateRef.current) {
          saveAnkiStore(storeRef.current);
          void saveAnkiStoreToIdb(storeRef.current).catch(() => {});
          return;
        }
        const now = Date.now();
        const normalized = normalizeAnkiStore(idbRaw, now);
        const { nextStore } = syncPersonalDictionariesIntoAnki(normalized);
        skipNextMutationFlagRef.current = true;
        setStore(nextStore);
        setClockTick(now);
        setStudyDeckId(nextStore.activeDeckId);
        setDetailsDeckId(nextStore.activeDeckId);
        saveAnkiStore(nextStore);
        void saveAnkiStoreToIdb(nextStore).catch(() => {});
      })
      .catch(() => {
        if (!cancelled) {
          hydratedFromIdbRef.current = true;
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist every collection, deck, and SRS progress change to both localStorage and IndexedDB
  useEffect(() => {
    if (isFirstPersistEffectRef.current) {
      isFirstPersistEffectRef.current = false;
      // Do NOT overwrite localStorage or IndexedDB before IDB hydration finishes
      if (!hydratedFromIdbRef.current) {
        return;
      }
    }

    if (skipNextMutationFlagRef.current) {
      skipNextMutationFlagRef.current = false;
      return;
    }

    if (systemSyncMutationRef.current) {
      systemSyncMutationRef.current = false;
      if (!hydratedFromIdbRef.current) {
        return;
      }
    } else if (!hydratedFromIdbRef.current) {
      userTouchedBeforeHydrateRef.current = true;
    }

    saveAnkiStore(store);
    void saveAnkiStoreToIdb(store).catch(() => {});
  }, [store]);

  // Automatic daily SRS rollover + auto-sync Dokkai & Choukai dictionary words + backup restore listener
  useEffect(() => {
    const syncAndCheckRollover = (includeDictSync: boolean) => {
      const now = Date.now();
      setClockTick(now);
      let didRollover = false;
      setStore((prev) => {
        let next = prev;
        const todayKey = getTodayDateKey(now, prev.settings.dayStartHour ?? 4);
        if (prev.dailyStats?.dateKey !== todayKey) {
          didRollover = true;
          next = ensureTodayStats(prev, now);
        }
        if (includeDictSync) {
          const synced = syncPersonalDictionariesIntoAnki(next);
          if (synced.changed) next = synced.nextStore;
        }
        if (next !== prev) {
          systemSyncMutationRef.current = true;
        }
        return next;
      });
      queueMicrotask(() => {
        if (didRollover) showToast("Daily SRS review queue refreshed");
      });
    };

    const intervalId = window.setInterval(
      () => syncAndCheckRollover(false),
      30000
    );
    const onFocus = () => syncAndCheckRollover(true);
    const onVisibility = () => {
      if (document.visibilityState === "visible") syncAndCheckRollover(true);
    };
    const onDictUpdated = () => {
      setStore((prev) => {
        const synced = syncPersonalDictionariesIntoAnki(prev);
        if (synced.changed) {
          systemSyncMutationRef.current = true;
          return synced.nextStore;
        }
        return prev;
      });
    };
    const onExternalStoreUpdated = (ev: Event) => {
      const customEv = ev as CustomEvent<AnkiStore | undefined>;
      const detail = customEv.detail;
      if (!detail || typeof detail !== "object" || !("dailyStats" in detail)) {
        return;
      }
      const normalized = normalizeAnkiStore(detail, Date.now());
      skipNextMutationFlagRef.current = true;
      setStore(normalized);
    };
    const onWebProgressRestored = () => {
      void loadAnkiStoreFromIdb()
        .then((idbRaw) => {
          const now = Date.now();
          const base = idbRaw
            ? normalizeAnkiStore(idbRaw, now)
            : loadAnkiStore(now);
          const { nextStore } = syncPersonalDictionariesIntoAnki(base);
          skipNextMutationFlagRef.current = true;
          setStore(nextStore);
          setStudyDeckId(nextStore.activeDeckId);
          setDetailsDeckId(nextStore.activeDeckId);
        })
        .catch(() => {
          // Ignore IDB restore read failures
        });
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("nihongo-personal-dict-updated", onDictUpdated);
    window.addEventListener("nihongo-anki-store-updated", onExternalStoreUpdated);
    window.addEventListener("nihongo-web-progress-restored", onWebProgressRestored);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("nihongo-personal-dict-updated", onDictUpdated);
      window.removeEventListener("nihongo-anki-store-updated", onExternalStoreUpdated);
      window.removeEventListener("nihongo-web-progress-restored", onWebProgressRestored);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [showToast]);

  const decks = useMemo(() => getResolvedDecks(store), [store]);

  const deckStatsMap = useMemo(() => {
    const map: Record<string, AnkiDeckStats> = {};
    for (const d of decks) {
      const cards = getDeckCards(store, d.id);
      map[d.id] = computeDeckStats(d, cards, store, clockTick);
    }
    return map;
  }, [decks, store, clockTick]);

  const deckTreeRows = useMemo(
    () => buildDeckTreeRows(decks, store, clockTick),
    [decks, store, clockTick]
  );

  const allCollectionCards = useMemo(() => getAllDeckCards(store), [store]);

  const totalDueCount = useMemo(() => {
    return decks
      .filter((d) => !d.name.includes("::") && !d.isFiltered)
      .reduce((sum, d) => {
        const s = deckStatsMap[d.id];
        return s ? sum + s.dueNew + s.dueLearning + s.dueReview : sum;
      }, 0);
  }, [decks, deckStatsMap]);

  const pendingSyncCount = useMemo(
    () => getPendingDokkaiWordCount(store),
    [store]
  );

  const detailsDeck = useMemo(
    () =>
      decks.find((d) => d.id === detailsDeckId) ||
      decks[0] ||
      BUILTIN_ANKI_DECKS[0],
    [decks, detailsDeckId]
  );
  const detailsStats = deckStatsMap[detailsDeck.id] || {
    dueNew: 0,
    dueLearning: 0,
    dueReview: 0,
    totalNew: 0,
    totalCards: 0,
  };

  const studyDeck = useMemo(
    () =>
      decks.find((d) => d.id === studyDeckId) ||
      decks[0] ||
      BUILTIN_ANKI_DECKS[0],
    [decks, studyDeckId]
  );
  const studyPreset = useMemo(
    () => (studyDeck ? getDeckPreset(store, studyDeck) : DEFAULT_PRESET_FSRS),
    [store, studyDeck]
  );
  const studyCards = useMemo(
    () => (studyDeck ? getDeckCards(store, studyDeck.id) : []),
    [store, studyDeck]
  );
  const studyStats = (studyDeck && deckStatsMap[studyDeck.id]) || {
    dueNew: 0,
    dueLearning: 0,
    dueReview: 0,
    totalNew: 0,
    totalCards: 0,
  };

  const nextStudyPick = useMemo(() => {
    if (view !== "study" || !studyDeck) return null;
    return pickNextStudyCard(studyDeck, studyCards, store, clockTick);
  }, [view, studyDeck, studyCards, store, clockTick]);

  const currentCard = nextStudyPick?.card || null;
  const currentQueue = nextStudyPick?.queue || null;

  const currentCardProgress = useMemo(() => {
    if (!currentCard) return null;
    return getCardProgress(store, currentCard.id);
  }, [currentCard, store]);

  const intervalPreviews = useMemo(() => {
    if (!currentCardProgress) return null;
    return previewNextIntervals(
      currentCardProgress,
      studyPreset,
      clockTick,
      store.settings.dayStartHour ?? 4
    );
  }, [
    currentCardProgress,
    studyPreset,
    clockTick,
    store.settings.dayStartHour,
    answerShown,
  ]);

  const attachedCardMedia = useMemo(() => {
    if (!currentCard?.mediaIds?.length) return [];
    const set = new Set(currentCard.mediaIds);
    return store.mediaLibrary.filter((m) => set.has(m.id));
  }, [currentCard?.mediaIds, store.mediaLibrary]);

  const cardNoteType = useMemo(() => {
    if (!currentCard) return null;
    if (currentCard.noteTypeId) {
      return (
        store.noteTypes.find((m) => m.id === currentCard.noteTypeId) || null
      );
    }
    if (
      currentCard.deckId === "core-2000" ||
      currentCard.id.startsWith("core2000-")
    ) {
      return store.noteTypes.find((m) => m.id === "model-core2000") || null;
    }
    return store.noteTypes.find((m) => m.id === "model-japanese") || null;
  }, [currentCard, store.noteTypes]);

  const cardTemplate = useMemo(() => {
    if (!cardNoteType) return null;
    if (currentCard?.templateId) {
      return (
        cardNoteType.templates.find((t) => t.id === currentCard.templateId) ||
        cardNoteType.templates[0] ||
        null
      );
    }
    return cardNoteType.templates[0] || null;
  }, [cardNoteType, currentCard?.templateId]);

  const noteCountByType = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of store.customNotes) {
      counts[n.noteTypeId] = (counts[n.noteTypeId] || 0) + 1;
    }
    for (const c of allCollectionCards) {
      const tid =
        c.noteTypeId ||
        (c.deckId === "core-2000" || c.id.startsWith("core2000-")
          ? "model-core2000"
          : "model-japanese");
      if (!c.noteId) {
        counts[tid] = (counts[tid] || 0) + 1;
      }
    }
    return counts;
  }, [store.customNotes, allCollectionCards]);

  const audioSeqTokenRef = useRef(0);
  const audioSeqTimerRef = useRef<number | null>(null);

  const cancelScheduledCardAudio = useCallback(() => {
    audioSeqTokenRef.current += 1;
    if (audioSeqTimerRef.current !== null) {
      window.clearTimeout(audioSeqTimerRef.current);
      audioSeqTimerRef.current = null;
    }
    stopJapaneseSpeech();
    stopAnkiAudioPlayback();
  }, []);

  useEffect(() => {
    return () => {
      cancelScheduledCardAudio();
    };
  }, [cancelScheduledCardAudio]);

  const playCardAudio = useCallback(
    async (card: AnkiCard, preferBack = false) => {
      cancelScheduledCardAudio();
      const token = audioSeqTokenRef.current;
      const isCancelled = () => audioSeqTokenRef.current !== token;

      const waitPause = (ms: number) =>
        new Promise<void>((resolve) => {
          audioSeqTimerRef.current = window.setTimeout(() => {
            audioSeqTimerRef.current = null;
            resolve();
          }, ms);
        });

      const plainFront = stripHtmlToText(card.front).trim();
      const showJp = isJapaneseCardText(plainFront);
      const isDictDeck = card.deckId === DICTIONARY_DECK_ID;
      const enriched = showJp ? enrichAnkiCardBack(card) : null;
      const sentenceText = stripHtmlToText(
        card.exampleJp || enriched?.exampleJp || ""
      ).trim();
      const hasDifferentSentence = Boolean(
        sentenceText && sentenceText !== plainFront
      );

      const skipQ = preferBack && studyPreset.skipQuestionWhenReplayingAnswer;
      const wordFieldVal = card.fields?.["Vocabulary-Audio"] || "";
      const sentenceFieldVal = card.fields?.["Sentence-Audio"] || "";
      const fieldValues = Object.values(card.fields || {}).join(" ");

      const addUnique = (target: string[], names: string[]) => {
        for (const n of names) {
          if (!target.includes(n)) target.push(n);
        }
      };

      const wordSounds: string[] = [];
      addUnique(wordSounds, extractSoundFilenames(wordFieldVal));
      addUnique(wordSounds, extractSoundFilenames(card.front));

      const sentenceSounds: string[] = [];
      addUnique(sentenceSounds, extractSoundFilenames(sentenceFieldVal));
      addUnique(sentenceSounds, extractSoundFilenames(card.exampleJp || ""));

      const knownWordSet = new Set(wordSounds);
      const otherSounds: string[] = [];
      for (const src of [card.meaning, fieldValues]) {
        for (const name of extractSoundFilenames(src)) {
          if (!knownWordSet.has(name) && !sentenceSounds.includes(name)) {
            if (!otherSounds.includes(name)) otherSounds.push(name);
          }
        }
      }
      if (card.mediaIds?.length) {
        for (const m of store.mediaLibrary) {
          if (
            m.kind === "audio" &&
            card.mediaIds.includes(m.id) &&
            !knownWordSet.has(m.name) &&
            !sentenceSounds.includes(m.name) &&
            !otherSounds.includes(m.name)
          ) {
            otherSounds.push(m.name);
          }
        }
      }

      const playFirstAvailableFile = async (names: string[]) => {
        for (const fname of names) {
          if (isCancelled()) return false;
          const played = await playAnkiSoundFileAndWait(
            fname,
            store.mediaLibrary
          );
          if (played) return true;
        }
        return false;
      };

      const speakAndWait = (text: string) =>
        new Promise<void>((resolve) => {
          if (isCancelled() || !text) {
            resolve();
            return;
          }
          speakJapanese(text, speechRate, () => resolve());
        });

      const hasAnySoundTag =
        wordSounds.length > 0 ||
        sentenceSounds.length > 0 ||
        otherSounds.length > 0;

      if (hasAnySoundTag) {
        if (skipQ) {
          const played = await playFirstAvailableFile([
            ...sentenceSounds,
            ...otherSounds,
          ]);
          if (played) return;
        } else if (wordSounds.length === 0 && sentenceSounds.length > 0) {
          // Dictionary cards with native video sentence clip:
          // speak the headword first, pause briefly, then play the real video sentence audio!
          if (plainFront) {
            await speakAndWait(plainFront);
            if (isCancelled()) return;
            await waitPause(350);
            if (isCancelled()) return;
          }
          const playedSent = await playFirstAvailableFile(sentenceSounds);
          if (playedSent || plainFront) return;
        } else {
          const sequence: string[][] = [
            wordSounds,
            sentenceSounds.length > 0 ? sentenceSounds : otherSounds,
          ];
          let playedAny = false;
          for (const group of sequence) {
            if (group.length === 0 || isCancelled()) continue;
            if (playedAny) {
              await waitPause(320);
              if (isCancelled()) return;
            }
            const ok = await playFirstAvailableFile(group);
            if (ok) playedAny = true;
          }
          if (playedAny) return;
        }
      }

      // TTS Core 2000-style playback: Word sound first, then sentence sound
      if (skipQ && hasDifferentSentence) {
        await speakAndWait(sentenceText);
        return;
      }

      if (plainFront) {
        await speakAndWait(plainFront);
        if (isCancelled()) return;
      }

      if ((isDictDeck || showJp) && hasDifferentSentence) {
        await waitPause(420);
        if (isCancelled()) return;
        await speakAndWait(sentenceText);
      }
    },
    [
      cancelScheduledCardAudio,
      store.mediaLibrary,
      speechRate,
      studyPreset.skipQuestionWhenReplayingAnswer,
    ]
  );

  // Clear whiteboard helper
  const clearWhiteboard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const isAnswerRevealAudioCard = useCallback(
    (card: AnkiCard | null | undefined) => {
      if (!card) return false;
      if (
        card.deckId === "core-2000" ||
        card.deckId === DICTIONARY_DECK_ID ||
        card.id.startsWith("core2000-") ||
        card.noteTypeId === "model-core2000"
      ) {
        return true;
      }
      const deck = decks.find((d) => d.id === card.deckId);
      const dName = (deck?.name || "").toLowerCase();
      return dName.includes("core 2000") || dName.includes("core2000");
    },
    [decks]
  );

  const revealAnswer = useCallback(() => {
    setAnswerShown(true);
    if (
      currentCard &&
      !studyPreset.dontPlayAudioAutomatically &&
      isAnswerRevealAudioCard(currentCard)
    ) {
      // Play word sound first, then sentence sound (Core 2000 style) on Show Answer
      void playCardAudio(currentCard, false);
    }
  }, [
    currentCard,
    studyPreset.dontPlayAudioAutomatically,
    isAnswerRevealAudioCard,
    playCardAudio,
  ]);

  // Reset card reveal/timer when card changes
  useEffect(() => {
    setAnswerShown(false);
    setTypedInput("");
    setShowFrontReading(Boolean(store.settings.showReadingHintOnFront));
    setAnswerSecondsElapsed(0);
    cardShownAtRef.current = Date.now();
    clearWhiteboard();
    cancelScheduledCardAudio();
    const shouldAutoPlayFront =
      view === "study" &&
      Boolean(currentCard) &&
      !studyPreset.dontPlayAudioAutomatically &&
      !isAnswerRevealAudioCard(currentCard) &&
      Boolean(store.settings.autoPlayAudio);
    if (shouldAutoPlayFront && currentCard) {
      void playCardAudio(currentCard, false);
    }
    return () => {
      cancelScheduledCardAudio();
    };
  }, [
    view,
    currentCard?.id,
    store.settings.autoPlayAudio,
    studyPreset.dontPlayAudioAutomatically,
    store.settings.showReadingHintOnFront,
    isAnswerRevealAudioCard,
    clearWhiteboard,
    cancelScheduledCardAudio,
    playCardAudio,
  ]);

  // Live answer timer ticker
  useEffect(() => {
    if (view !== "study" || !currentCard || answerShown) return;
    const id = window.setInterval(() => {
      const sec = Math.floor((Date.now() - cardShownAtRef.current) / 1000);
      setAnswerSecondsElapsed(Math.min(sec, studyPreset.maxAnswerSeconds || 60));
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, currentCard?.id, answerShown, studyPreset.maxAnswerSeconds]);

  // Keep screen awake during study if enabled in Settings
  useEffect(() => {
    if (view !== "study" || !store.settings.keepScreenAwake) return;
    let sentinel: { release: () => Promise<void> } | null = null;
    let cancelled = false;
    const nav = navigator as Navigator & {
      wakeLock?: {
        request: (type: "screen") => Promise<{ release: () => Promise<void> }>;
      };
    };
    if (nav.wakeLock?.request) {
      nav.wakeLock
        .request("screen")
        .then((s) => {
          if (cancelled) {
            s.release().catch(() => {});
          } else {
            sentinel = s;
          }
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      sentinel?.release().catch(() => {});
    };
  }, [view, store.settings.keepScreenAwake]);

  // Escape closes drawers/menus
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setDrawerOpen(false);
        setOverflowOpen(false);
        setFabMenuOpen(false);
        setReviewerMenuOpen(false);
        setFlagMenuOpen(false);
        setDeckContextTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleStartDeck = useCallback((deckId: string) => {
    setStore((prev) => ({ ...prev, activeDeckId: deckId }));
    setStudyDeckId(deckId);
    setAnswerShown(false);
    setView("study");
  }, []);

  const handleOpenDeckDetails = useCallback((deckId: string) => {
    setStore((prev) => ({ ...prev, activeDeckId: deckId }));
    setDetailsDeckId(deckId);
    setView("deck-details");
  }, []);

  const handleRateCard = useCallback(
    (rating: AnkiRating) => {
      if (!currentCard) return;
      const elapsedMs = Date.now() - cardShownAtRef.current;
      const { nextStore, undoEntry } = applyCardReview(
        store,
        currentCard,
        rating,
        elapsedMs,
        Date.now(),
        studyDeck
      );
      setStore(nextStore);
      setUndoStack((prev) => [...prev.slice(-24), undoEntry]);
      setRedoStack([]);
      setAnswerShown(false);
      cancelScheduledCardAudio();
    },
    [currentCard, store, studyDeck, cancelScheduledCardAudio]
  );

  // Auto-advance timer when configured in Deck Options or Reviewing settings
  useEffect(() => {
    const qSecs = studyPreset.autoAdvanceQuestionSeconds ?? 0;
    const aSecs = studyPreset.autoAdvanceAnswerSeconds ?? 0;
    const secs = !answerShown
      ? qSecs > 0
        ? qSecs
        : store.settings.autoAdvanceSeconds || 0
      : aSecs > 0
        ? aSecs
        : store.settings.autoAdvanceSeconds || 0;
    if (
      view !== "study" ||
      secs <= 0 ||
      !currentCard ||
      drawerOpen ||
      noteEditorOpen ||
      reviewerMenuOpen ||
      deckOptionsTargetId !== null
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (!answerShown) {
        revealAnswer();
      } else {
        handleRateCard("good");
      }
    }, secs * 1000);
    return () => window.clearTimeout(timer);
  }, [
    view,
    store.settings.autoAdvanceSeconds,
    studyPreset.autoAdvanceQuestionSeconds,
    studyPreset.autoAdvanceAnswerSeconds,
    currentCard,
    answerShown,
    drawerOpen,
    noteEditorOpen,
    reviewerMenuOpen,
    deckOptionsTargetId,
    handleRateCard,
  ]);

  const handleUndoLast = useCallback(() => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    const postProgress = store.progressByCardId[last.cardId] || null;
    const postDailyStats = store.dailyStats;
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((r) => [
      ...r.slice(-24),
      {
        undoEntry: last,
        postProgress,
        postDailyStats,
      },
    ]);
    setStore((prev) => revertLastReview(prev, last));
    showToast("Undid last card review");
  }, [undoStack, store.progressByCardId, store.dailyStats, showToast]);

  const handleRedoLast = useCallback(() => {
    const lastRedo = redoStack[redoStack.length - 1];
    if (!lastRedo) return;
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev.slice(-24), lastRedo.undoEntry]);
    setStore((prev) => {
      const nextProgress = { ...prev.progressByCardId };
      if (lastRedo.postProgress) {
        nextProgress[lastRedo.undoEntry.cardId] = lastRedo.postProgress;
      } else {
        delete nextProgress[lastRedo.undoEntry.cardId];
      }
      return {
        ...prev,
        progressByCardId: nextProgress,
        dailyStats: lastRedo.postDailyStats,
      };
    });
    setReviewerMenuOpen(false);
    showToast("Redid card review");
  }, [redoStack, showToast]);

  // Reviewer keyboard shortcuts
  useEffect(() => {
    if (
      view !== "study" ||
      noteEditorOpen ||
      createDeckModalOpen ||
      filteredDeckModalOpen ||
      deckOptionsTargetId !== null ||
      customStudyModalOpen ||
      drawerOpen
    ) {
      return;
    }
    const onKey = (ev: KeyboardEvent) => {
      if (
        ev.target instanceof HTMLInputElement ||
        ev.target instanceof HTMLTextAreaElement
      ) {
        if (ev.key === "Enter" && !answerShown && currentCard?.typeInAnswerField) {
          ev.preventDefault();
          revealAnswer();
        }
        return;
      }
      if (!currentCard) return;
      if ((ev.key === " " || ev.key === "Enter") && !answerShown) {
        ev.preventDefault();
        revealAnswer();
        return;
      }
      if (answerShown) {
        if (ev.key === "1") handleRateCard("again");
        else if (ev.key === "2") handleRateCard("hard");
        else if (ev.key === "3" || ev.key === " ") {
          ev.preventDefault();
          handleRateCard("good");
        } else if (ev.key === "4") handleRateCard("easy");
      }
      if (ev.key.toLowerCase() === "r") {
        void playCardAudio(currentCard, answerShown);
      } else if (ev.key.toLowerCase() === "z" && undoStack.length > 0) {
        handleUndoLast();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    view,
    currentCard,
    answerShown,
    revealAnswer,
    handleRateCard,
    handleUndoLast,
    undoStack.length,
    playCardAudio,
    noteEditorOpen,
    createDeckModalOpen,
    filteredDeckModalOpen,
    deckOptionsTargetId,
    customStudyModalOpen,
    drawerOpen,
  ]);

  const handleSync = useCallback(() => {
    setIsSyncing(true);
    window.setTimeout(() => {
      setStore((prev) => {
        const { nextStore, importedCount } =
          syncPersonalDictionariesIntoAnki(prev);
        showToast(
          importedCount > 0
            ? `Added ${importedCount} word${importedCount === 1 ? "" : "s"} to Dictionary deck`
            : "Dictionary deck synced · Up to date"
        );
        return nextStore;
      });
      setIsSyncing(false);
    }, 360);
  }, [showToast]);

  const handleSetCardFlag = useCallback(
    (cardId: string, flag: AnkiFlag) => {
      setStore((prev) => {
        const cur = getCardProgress(prev, cardId);
        return {
          ...prev,
          progressByCardId: {
            ...prev.progressByCardId,
            [cardId]: { ...cur, flag },
          },
        };
      });
      setFlagMenuOpen(false);
      showToast(
        flag === 0 ? "Cleared flag" : `Set ${ANKI_FLAG_META[flag].name} flag`
      );
    },
    [showToast]
  );

  const handleToggleMarkCard = useCallback(
    (cardId: string) => {
      setStore((prev) => {
        const cur = getCardProgress(prev, cardId);
        const nextMarked = !cur.marked;
        showToast(nextMarked ? "Marked note ★" : "Unmarked note");
        return {
          ...prev,
          progressByCardId: {
            ...prev.progressByCardId,
            [cardId]: { ...cur, marked: nextMarked },
          },
        };
      });
    },
    [showToast]
  );

  const handleBuryScope = useCallback(
    (card: AnkiCard, scope: "card" | "note") => {
      const todayKey = store.dailyStats.dateKey;
      setStore((prev) => {
        const nextProgress = { ...prev.progressByCardId };
        const targetIds =
          scope === "note" && card.noteId
            ? prev.customCards
                .filter((c) => c.noteId === card.noteId)
                .map((c) => c.id)
            : [card.id];
        for (const id of targetIds) {
          const cur = getCardProgress(prev, id);
          nextProgress[id] = {
            ...cur,
            state: "buried",
            buriedUntilDateKey: todayKey,
          };
        }
        return { ...prev, progressByCardId: nextProgress };
      });
      setReviewerMenuOpen(false);
      showToast(
        scope === "note"
          ? "Buried note until tomorrow"
          : "Buried card until tomorrow"
      );
    },
    [store.dailyStats.dateKey, showToast]
  );

  const handleSuspendScope = useCallback(
    (card: AnkiCard, scope: "card" | "note") => {
      setStore((prev) => {
        const nextProgress = { ...prev.progressByCardId };
        const targetIds =
          scope === "note" && card.noteId
            ? prev.customCards
                .filter((c) => c.noteId === card.noteId)
                .map((c) => c.id)
            : [card.id];
        for (const id of targetIds) {
          const cur = getCardProgress(prev, id);
          nextProgress[id] = { ...cur, state: "suspended" };
        }
        return { ...prev, progressByCardId: nextProgress };
      });
      setReviewerMenuOpen(false);
      showToast(scope === "note" ? "Suspended note" : "Suspended card");
    },
    [showToast]
  );

  const handleDeleteNoteFromReviewer = useCallback(
    (card: AnkiCard) => {
      if (!card.isCustom) {
        handleSuspendScope(card, "card");
        return;
      }
      setStore((prev) => {
        const nextProgress = { ...prev.progressByCardId };
        if (card.noteId) {
          const toRemove = prev.customCards
            .filter((c) => c.noteId === card.noteId)
            .map((c) => c.id);
          for (const id of toRemove) delete nextProgress[id];
          return {
            ...prev,
            customNotes: prev.customNotes.filter((n) => n.id !== card.noteId),
            customCards: prev.customCards.filter(
              (c) => c.noteId !== card.noteId
            ),
            progressByCardId: nextProgress,
          };
        }
        delete nextProgress[card.id];
        return {
          ...prev,
          customCards: prev.customCards.filter((c) => c.id !== card.id),
          progressByCardId: nextProgress,
        };
      });
      setReviewerMenuOpen(false);
      showToast("Deleted custom note");
    },
    [handleSuspendScope, showToast]
  );

  const handleCreateDeckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newDeckName.trim();
    if (!clean) return;
    const id = `custom-deck-${Date.now()}`;
    const nextDeck: AnkiDeckMeta = {
      id,
      name: clean,
      description: "Custom flashcard deck created in AnkiDroid Studio.",
      newPerDay: store.settings.newPerDayDefault,
      reviewsPerDay: store.settings.reviewsPerDayDefault,
      presetId: "preset-default",
      isCustom: true,
    };
    setStore((prev) => ({
      ...prev,
      activeDeckId: id,
      customDecks: [...prev.customDecks, nextDeck],
    }));
    setNewDeckName("");
    setCreateDeckModalOpen(false);
    showToast(`Created deck "${clean}"`);
  };

  const handleCreateFilteredDeck = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = filteredName.trim() || "Filtered Study";
    const cardIds = buildFilteredDeckCards(store, filteredQuery, filteredLimit);
    if (cardIds.length === 0) {
      showToast("No cards match that filter query");
      return;
    }
    const id = `filtered-${Date.now()}`;
    const deck: AnkiDeckMeta = {
      id,
      name: clean,
      description: `Filtered deck matching: ${filteredQuery}`,
      newPerDay: cardIds.length,
      reviewsPerDay: cardIds.length,
      isFiltered: true,
      filterQuery: filteredQuery,
      filterLimit: filteredLimit,
      filteredCardIds: cardIds,
      isCustom: true,
    };
    setStore((prev) => ({
      ...prev,
      activeDeckId: id,
      customDecks: [...prev.customDecks, deck],
    }));
    setFilteredDeckModalOpen(false);
    showToast(`Built filtered deck (${cardIds.length} cards)`);
  };

  const handleDeleteDeck = (deck: AnkiDeckMeta) => {
    const subPrefix = `${deck.name}::`;
    setStore((prev) => {
      const removedIds = new Set<string>([deck.id]);
      for (const cd of prev.customDecks) {
        if (cd.name === deck.name || cd.name.startsWith(subPrefix)) {
          removedIds.add(cd.id);
        }
      }
      const nextPinned = (prev.pinnedDeckIds || []).filter(
        (id) => !removedIds.has(id)
      );
      if (deck.isCustom) {
        const nextCustomDecks = prev.customDecks.filter(
          (d) => !removedIds.has(d.id)
        );
        const fallbackId = nextCustomDecks[0]?.id || DICTIONARY_DECK_ID;
        return {
          ...prev,
          activeDeckId: removedIds.has(prev.activeDeckId)
            ? fallbackId
            : prev.activeDeckId,
          customDecks: nextCustomDecks,
          customCards: prev.customCards.filter((c) => !removedIds.has(c.deckId)),
          pinnedDeckIds: nextPinned,
        };
      }
      return {
        ...prev,
        activeDeckId: removedIds.has(prev.activeDeckId)
          ? prev.customDecks[0]?.id || DICTIONARY_DECK_ID
          : prev.activeDeckId,
        deletedBuiltInDeckIds: Array.from(
          new Set([...prev.deletedBuiltInDeckIds, ...removedIds])
        ),
        pinnedDeckIds: nextPinned,
      };
    });
    setDeckContextTarget(null);
    showToast(`Deleted "${deck.name}"`);
  };

  const handleImportApkgFile = async (file: File) => {
    setIsImportingApkg(true);
    try {
      const buf = await file.arrayBuffer();
      const res = await importApkgIntoStore(store, buf, file.name);
      setStore(res.nextStore);
      if (res.importedCards > 0 || res.importedDecks > 0) {
        showToast(
          `Imported ${res.importedDecks} deck(s), ${res.importedCards} card(s)${
            res.importedMedia > 0 ? `, ${res.importedMedia} media` : ""
          }`
        );
      } else {
        showToast("No cards found in .apkg package");
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to parse .apkg file";
      showToast(`Import error: ${msg}`);
    } finally {
      setIsImportingApkg(false);
    }
  };

  const handleExportDeckApkg = async (deck: AnkiDeckMeta) => {
    try {
      const { blob, filename, cardCount } = await exportDeckAsApkg(store, deck);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${cardCount} cards to .apkg`);
    } catch {
      showToast("Failed to export .apkg deck");
    }
  };

  const handleExportCollectionJson = () => {
    const snap = createBackupSnapshot(store, "Export");
    const blob = new Blob([snap.backups[0].payloadJson], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ankidroid_collection_${store.dailyStats.dateKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported collection backup (.json)");
  };

  const handleExportDeckTsv = (deck: AnkiDeckMeta) => {
    const cards = getDeckCards(store, deck.id);
    const lines = cards.map((c) =>
      [
        c.front.replace(/\t|\n/g, " "),
        (c.reading || "").replace(/\t|\n/g, " "),
        c.meaning.replace(/\t|\n/g, " "),
        (c.urduMeaning || "").replace(/\t|\n/g, " "),
      ].join("\t")
    );
    const blob = new Blob([lines.join("\n")], {
      type: "text/tab-separated-values;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${deck.name.replace(/[^a-z0-9_-]+/gi, "_")}.tsv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${cards.length} cards from ${deck.name}`);
  };

  const handleImportCollectionJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      try {
        const fallbackName =
          file.name.replace(/\.json$/i, "").trim() || "Imported JSON Deck";
        const jsonText = reader.result;
        setStore((prev) => {
          const res = importJsonFlashcardsIntoStore(
            prev,
            jsonText,
            fallbackName
          );
          if (res.wasCollectionBackup) {
            showToast("Imported collection backup successfully");
          } else if (res.importedCards > 0) {
            showToast(
              `Imported ${res.importedCards} card(s) into "${res.deckName}"`
            );
          } else {
            showToast("No valid cards found in JSON file");
          }
          return res.nextStore;
        });
      } catch {
        showToast("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  };

  const handleImportAnkiPlainText = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const fallbackName =
        file.name.replace(/\.(txt|tsv|csv)$/i, "") || "Imported Deck";
      setStore((prev) => {
        const res = importAnkiPlainTextIntoStore(
          prev,
          reader.result as string,
          fallbackName
        );
        showToast(
          res.importedCards > 0
            ? `Imported ${res.importedNotes} note(s) (${res.importedCards} card(s))`
            : "No valid Anki rows found in file"
        );
        return res.nextStore;
      });
    };
    reader.readAsText(file);
  };

  const handleBulkUpdateCards = useCallback(
    (
      cardIds: string[],
      action:
        | { type: "suspend"; suspend: boolean }
        | { type: "bury"; bury: boolean }
        | { type: "flag"; flag: AnkiFlag }
        | { type: "reset" }
        | { type: "reschedule"; days: number }
        | { type: "change-deck"; deckId: string }
        | { type: "add-tag"; tag: string }
        | { type: "remove-tag"; tag: string }
        | { type: "delete" }
    ) => {
      const idSet = new Set(cardIds);
      const now = Date.now();
      const todayKey = store.dailyStats.dateKey;

      setStore((prev) => {
        const nextProgress = { ...prev.progressByCardId };
        let nextCustomCards = [...prev.customCards];

        if (action.type === "suspend") {
          for (const id of cardIds) {
            const p = getCardProgress(prev, id);
            nextProgress[id] = {
              ...p,
              state: action.suspend
                ? "suspended"
                : p.reps > 0
                  ? "review"
                  : "new",
            };
          }
        } else if (action.type === "bury") {
          for (const id of cardIds) {
            const p = getCardProgress(prev, id);
            nextProgress[id] = {
              ...p,
              state: action.bury ? "buried" : p.reps > 0 ? "review" : "new",
              buriedUntilDateKey: action.bury ? todayKey : undefined,
            };
          }
        } else if (action.type === "flag") {
          for (const id of cardIds) {
            const p = getCardProgress(prev, id);
            nextProgress[id] = { ...p, flag: action.flag };
          }
        } else if (action.type === "reset") {
          for (const id of cardIds) delete nextProgress[id];
        } else if (action.type === "reschedule") {
          const dueAt = now + action.days * 24 * 60 * 60 * 1000;
          for (const id of cardIds) {
            const p = getCardProgress(prev, id);
            nextProgress[id] = {
              ...p,
              state: "review",
              intervalDays: Math.max(1, action.days),
              dueAt,
            };
          }
        } else if (action.type === "change-deck") {
          const customIds = new Set(nextCustomCards.map((c) => c.id));
          nextCustomCards = nextCustomCards.map((c) =>
            idSet.has(c.id) ? { ...c, deckId: action.deckId } : c
          );
          const nextOverrides = { ...(prev.cardOverridesById || {}) };
          for (const id of cardIds) {
            if (!customIds.has(id)) {
              nextOverrides[id] = {
                ...(nextOverrides[id] || {}),
                deckId: action.deckId,
              };
            }
          }
          return {
            ...prev,
            customCards: nextCustomCards,
            cardOverridesById: nextOverrides,
            progressByCardId: nextProgress,
          };
        } else if (action.type === "add-tag") {
          const customIds = new Set(nextCustomCards.map((c) => c.id));
          nextCustomCards = nextCustomCards.map((c) =>
            idSet.has(c.id)
              ? {
                  ...c,
                  tags: Array.from(new Set([...(c.tags || []), action.tag])),
                }
              : c
          );
          for (const id of cardIds) {
            if (customIds.has(id)) continue;
            const p = getCardProgress(prev, id);
            nextProgress[id] = {
              ...p,
              tags: Array.from(new Set([...(p.tags || []), action.tag])),
            };
          }
        } else if (action.type === "remove-tag") {
          const customIds = new Set(nextCustomCards.map((c) => c.id));
          nextCustomCards = nextCustomCards.map((c) =>
            idSet.has(c.id)
              ? {
                  ...c,
                  tags: (c.tags || []).filter((t) => t !== action.tag),
                }
              : c
          );
          for (const id of cardIds) {
            if (customIds.has(id)) continue;
            const p = getCardProgress(prev, id);
            nextProgress[id] = {
              ...p,
              tags: (p.tags || []).filter((t) => t !== action.tag),
            };
          }
        } else if (action.type === "delete") {
          nextCustomCards = nextCustomCards.filter((c) => !idSet.has(c.id));
          for (const id of cardIds) delete nextProgress[id];
        }

        return {
          ...prev,
          customCards: nextCustomCards,
          progressByCardId: nextProgress,
        };
      });
      showToast(`Updated ${cardIds.length} card(s)`);
    },
    [store.dailyStats.dateKey, showToast]
  );

  // Today's study footer metrics
  const studiedToday = store.dailyStats.studiedCount;
  const studiedMinutes = store.dailyStats.totalStudyMs / 60000;
  const secPerCard =
    studiedToday > 0 ? store.dailyStats.totalStudyMs / 1000 / studiedToday : 0;

  const showUrdu = explanationLang === "all" || explanationLang === "ur";
  const showSindhi = explanationLang === "all" || explanationLang === "sd";

  const rootBgClass =
    store.settings.themeMode === "dark" ? "bg-[#0E1117]" : "bg-[#000000]";

  const editingNote = useMemo(
    () =>
      editingNoteId
        ? store.customNotes.find((n) => n.id === editingNoteId) || null
        : null,
    [editingNoteId, store.customNotes]
  );

  const editingCard = useMemo(
    () =>
      editingCardId
        ? allCollectionCards.find((c) => c.id === editingCardId) || null
        : null,
    [editingCardId, allCollectionCards]
  );

  const deckOptionsTarget = useMemo(
    () => decks.find((d) => d.id === deckOptionsTargetId) || null,
    [decks, deckOptionsTargetId]
  );

  return (
    <div
      className={`min-h-screen w-full ${rootBgClass} text-[#F1F5F9] flex flex-col font-[var(--font-sans)] antialiased selection:bg-[#4FA3E3]/30`}
    >
      {/* Hidden global file picker for .apkg / .colpkg / .txt / .tsv / .csv / .json */}
      <input
        ref={apkgOrTextInputRef}
        type="file"
        accept=".apkg,.colpkg,.txt,.tsv,.csv,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const lower = file.name.toLowerCase();
          if (lower.endsWith(".apkg") || lower.endsWith(".colpkg")) {
            void handleImportApkgFile(file);
          } else if (lower.endsWith(".json")) {
            handleImportCollectionJson(file);
          } else {
            handleImportAnkiPlainText(file);
          }
        }}
      />

      {/* ====================================================================
          VIEW 1: HOME PAGE (DECKS SCREEN) — Exact match to Image 3
         ==================================================================== */}
      {view === "decks" && (
        <div className="flex-1 flex flex-col w-full">
          <header className={`sticky top-0 z-20 w-full ${rootBgClass}`}>
            <div className="flex h-[60px] w-full items-center justify-between pl-2 pr-1">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open AnkiDroid sidebar"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/[0.08] active:bg-white/[0.14] transition-colors cursor-pointer"
                >
                  <AnkiMenuIcon className="h-6 w-6" />
                </button>
                <div className="min-w-0">
                  <h1 className="text-[20px] font-normal leading-[1.15] tracking-[0.005em] text-white">
                    AnkiDroid
                  </h1>
                  <p className="text-[13px] font-normal text-[#E5E7EB] tabular-nums leading-[1.2] mt-0.5">
                    {isImportingApkg ? "Importing .apkg deck..." : `${totalDueCount} cards due`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 relative">
                <button
                  type="button"
                  onClick={handleSync}
                  aria-label="Sync decks & Dokkai words"
                  title="Sync AnkiWeb / Dokkai Dictionary"
                  className="relative flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] active:bg-white/[0.14] transition-colors cursor-pointer"
                >
                  <AnkiSyncIcon
                    className={`h-[22px] w-[22px] ${isSyncing ? "animate-spin text-[#4FA3E3]" : ""}`}
                  />
                  {pendingSyncCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2.5 h-2.5 w-2.5 rounded-full bg-[#E87A24] ring-2 ring-[#000000]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setOverflowOpen((v) => !v)}
                  aria-label="More options"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] active:bg-white/[0.14] transition-colors cursor-pointer"
                >
                  <MoreVertical className="h-[22px] w-[22px]" />
                </button>

                {overflowOpen && (
                  <>
                    <div
                      onClick={() => setOverflowOpen(false)}
                      className="fixed inset-0 z-30"
                    />
                    <div className="absolute right-1 top-12 z-40 w-64 rounded-xl border border-white/10 bg-[#181B21] py-1.5 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          apkgOrTextInputRef.current?.click();
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#4FA3E3] font-medium hover:bg-white/[0.07] cursor-pointer flex items-center gap-2.5"
                      >
                        <Upload className="h-4 w-4" />
                        <span>Import (.apkg / .colpkg / .txt / .json)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          setNoteTypeManagerOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Manage note types
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          const res = runCheckDatabase(store);
                          setStore(res.nextStore);
                          showToast(res.summary);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Check database
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          const mediaNames = new Set(
                            store.mediaLibrary.map((m) => m.name)
                          );
                          let referenced = 0;
                          let missing = 0;
                          for (const c of allCollectionCards) {
                            const blob = [
                              c.front,
                              c.meaning,
                              ...Object.values(c.fields || {}),
                            ].join(" ");
                            for (const snd of extractSoundFilenames(blob)) {
                              referenced += 1;
                              if (!mediaNames.has(snd)) missing += 1;
                            }
                            const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
                            let m: RegExpExecArray | null;
                            while ((m = imgRegex.exec(blob)) !== null) {
                              const src = m[1].trim();
                              if (!src.startsWith("data:") && !src.startsWith("http")) {
                                referenced += 1;
                                if (!mediaNames.has(src)) missing += 1;
                              }
                            }
                          }
                          showToast(
                            missing > 0
                              ? `Media: ${store.mediaLibrary.length} stored, ${missing} missing ref(s)`
                              : `Media check OK · ${store.mediaLibrary.length} stored (${referenced} ref(s))`
                          );
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Check media
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          const res = runEmptyCardsCleanup(store);
                          setStore(res.nextStore);
                          showToast(
                            `Removed ${res.removedCount} empty card(s)`
                          );
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Empty cards
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          setFilteredDeckModalOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Create filtered deck
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          handleExportCollectionJson();
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Export collection backup
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          setPasteImportOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Paste text deck (.txt/.tsv)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          handleSync();
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#F1F5F9] hover:bg-white/[0.07] cursor-pointer flex items-center justify-between"
                      >
                        <span>Sync Dokkai Dictionary</span>
                        {pendingSyncCount > 0 && (
                          <span className="rounded-full bg-[#E87A24] px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                            +{pendingSyncCount}
                          </span>
                        )}
                      </button>
                      <div className="my-1 border-t border-white/10" />
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          onBackToTango();
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#4FA3E3] hover:bg-white/[0.07] cursor-pointer"
                      >
                        ← Back to Tango Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          onBackHome();
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-[#9AA0A6] hover:bg-white/[0.07] cursor-pointer"
                      >
                        Main Home
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Deck Rows Tree — Full edge-to-edge AnkiDroid list */}
          <main className="flex-1 w-full pt-0.5 pb-6">
            {(store.pinnedDeckIds || []).length > 0 && (
              <div className="flex flex-wrap items-center gap-2 px-4 pb-2.5 pt-1">
                <span className="text-[11px] uppercase tracking-wider text-[#9AA0A6]">
                  Shortcuts:
                </span>
                {(store.pinnedDeckIds || []).map((pid) => {
                  const pDeck = decks.find((d) => d.id === pid);
                  if (!pDeck) return null;
                  return (
                    <div
                      key={pid}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#4FA3E3]/35 bg-[#13202E] pl-3 pr-1.5 py-1 text-xs text-[#E5E7EB]"
                    >
                      <button
                        type="button"
                        onClick={() => handleStartDeck(pDeck.id)}
                        className="font-medium hover:text-white cursor-pointer"
                      >
                        {pDeck.name}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setStore((prev) => ({
                            ...prev,
                            pinnedDeckIds: (prev.pinnedDeckIds || []).filter(
                              (id) => id !== pid
                            ),
                          }))
                        }
                        aria-label={`Remove shortcut ${pDeck.name}`}
                        className="rounded-full p-0.5 text-[#9AA0A6] hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <div role="list" aria-label="Anki study decks">
              {deckTreeRows.map((row) => {
                const { deck, displayName, depth, hasChildren, isCollapsed, stats } =
                  row;
                const isSelected = store.activeDeckId === deck.id;

                return (
                  <div
                    key={deck.id}
                    role="listitem"
                    onClick={() => {
                      if (longPressTriggeredRef.current) {
                        longPressTriggeredRef.current = false;
                        return;
                      }
                      handleStartDeck(deck.id);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      if (longPressTimerRef.current) {
                        window.clearTimeout(longPressTimerRef.current);
                      }
                      longPressTriggeredRef.current = true;
                      setDeckContextTarget(deck);
                    }}
                    onPointerDown={(e) => {
                      if (e.button !== 0 && e.pointerType === "mouse") return;
                      longPressTriggeredRef.current = false;
                      if (longPressTimerRef.current) {
                        window.clearTimeout(longPressTimerRef.current);
                      }
                      longPressTimerRef.current = window.setTimeout(() => {
                        longPressTriggeredRef.current = true;
                        setDeckContextTarget(deck);
                      }, 460);
                    }}
                    onPointerUp={() => {
                      if (longPressTimerRef.current) {
                        window.clearTimeout(longPressTimerRef.current);
                      }
                    }}
                    onPointerCancel={() => {
                      if (longPressTimerRef.current) {
                        window.clearTimeout(longPressTimerRef.current);
                      }
                    }}
                    onPointerLeave={() => {
                      if (longPressTimerRef.current) {
                        window.clearTimeout(longPressTimerRef.current);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleStartDeck(deck.id);
                      }
                    }}
                    tabIndex={0}
                    style={{ paddingLeft: `${16 + depth * 20}px` }}
                    className={`group flex min-h-[54px] w-full items-center justify-between pr-4 py-2 transition-colors cursor-pointer select-none outline-none focus-visible:ring-1 focus-visible:ring-[#4FA3E3] ${
                      isSelected
                        ? "bg-[#1B1C20]"
                        : "bg-transparent hover:bg-[#101216]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 pr-3">
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setStore((prev) => ({
                              ...prev,
                              deckOverrides: {
                                ...prev.deckOverrides,
                                [deck.id]: {
                                  ...(prev.deckOverrides[deck.id] || {}),
                                  collapsed: !isCollapsed,
                                },
                              },
                            }));
                          }}
                          aria-label={
                            isCollapsed ? "Expand sub-decks" : "Collapse sub-decks"
                          }
                          className="flex h-7 w-7 -ml-1.5 shrink-0 items-center justify-center rounded-md text-[#9AA0A6] hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          {isCollapsed ? (
                            <ChevronRight className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      )}
                      <span
                        className={`block truncate text-[16.5px] font-bold tracking-[-0.01em] ${
                          deck.isFiltered ? "text-[#4FA3E3]" : "text-[#F3F4F6]"
                        }`}
                      >
                        {displayName}
                      </span>
                    </div>

                    {/* Tapping numbers opens CARD Details; holding opens Deck context dialog */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (longPressTriggeredRef.current) {
                          longPressTriggeredRef.current = false;
                          return;
                        }
                        handleOpenDeckDetails(deck.id);
                      }}
                      aria-label={`Open card details for ${deck.name}`}
                      title="Tap numbers for Card Details"
                      className="min-h-[42px] shrink-0 rounded-lg pl-3 pr-0.5 flex items-center justify-end gap-2.5 hover:bg-white/[0.08] active:bg-white/[0.14] transition-colors cursor-pointer"
                    >
                      <span
                        className={`text-[14.5px] font-normal tabular-nums ${
                          stats.dueNew > 0
                            ? "text-[#4BA3E3]"
                            : "text-[#52565C]"
                        }`}
                      >
                        {stats.dueNew}
                      </span>
                      <span
                        className={`text-[14.5px] font-normal tabular-nums ${
                          stats.dueLearning > 0
                            ? "text-[#DE4B4B]"
                            : "text-[#52565C]"
                        }`}
                      >
                        {stats.dueLearning}
                      </span>
                      <span
                        className={`text-[14.5px] font-normal tabular-nums ${
                          stats.dueReview > 0
                            ? "text-[#59B864]"
                            : "text-[#52565C]"
                        }`}
                      >
                        {stats.dueReview}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </main>

          {/* Bottom Fixed-Area FAB + Footer */}
          <div className={`sticky bottom-0 z-10 w-full ${rootBgClass} pt-2`}>
            <div className="relative w-full px-4 pb-3.5">
              <div className="flex justify-end mb-3">
                <div className="relative">
                  {fabMenuOpen && (
                    <>
                      <div
                        onClick={() => setFabMenuOpen(false)}
                        className="fixed inset-0 z-20"
                      />
                      <div className="absolute bottom-16 right-0 z-30 w-56 rounded-2xl border border-white/10 bg-[#1B1E24] p-1.5 shadow-2xl">
                        <button
                          type="button"
                          onClick={() => {
                            setFabMenuOpen(false);
                            setEditingNoteId(null);
                            setEditingCardId(null);
                            setNoteEditorDeckId(store.activeDeckId);
                            setNoteEditorOpen(true);
                          }}
                          className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-white hover:bg-white/[0.08] cursor-pointer flex items-center gap-2.5"
                        >
                          <Plus className="h-4 w-4 text-[#4FA3E3]" />
                          <span>Add Note</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFabMenuOpen(false);
                            setCreateDeckModalOpen(true);
                          }}
                          className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-white hover:bg-white/[0.08] cursor-pointer flex items-center gap-2.5"
                        >
                          <List className="h-4 w-4 text-[#57B864]" />
                          <span>Add Deck</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFabMenuOpen(false);
                            setFilteredDeckModalOpen(true);
                          }}
                          className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-white hover:bg-white/[0.08] cursor-pointer flex items-center gap-2.5"
                        >
                          <Filter className="h-4 w-4 text-[#F59E0B]" />
                          <span>Create Filtered Deck</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFabMenuOpen(false);
                            apkgOrTextInputRef.current?.click();
                          }}
                          className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#4FA3E3] hover:bg-white/[0.08] cursor-pointer flex items-center gap-2.5"
                        >
                          <Upload className="h-4 w-4 text-[#4FA3E3]" />
                          <span>Import .apkg / .colpkg / .txt / .json</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFabMenuOpen(false);
                            setSharedPacksModalOpen(true);
                          }}
                          className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-white hover:bg-white/[0.08] cursor-pointer flex items-center gap-2.5"
                        >
                          <FileSpreadsheet className="h-4 w-4 text-[#A855F7]" />
                          <span>Get Shared Decks</span>
                        </button>
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setFabMenuOpen((v) => !v)}
                    aria-label="Add menu"
                    className="relative z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1D2025] text-[#E5E7EB] shadow-[0_3px_10px_rgba(0,0,0,0.65)] hover:bg-[#262A31] active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus
                      strokeWidth={1.8}
                      className={`h-6 w-6 transition-transform duration-150 ${
                        fabMenuOpen ? "rotate-45" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>

              <p className="text-center text-[13.5px] font-normal leading-[1.35] text-[#E5E7EB] tabular-nums">
                Studied {studiedToday} cards in {studiedMinutes.toFixed(2)}{" "}
                minutes today ({secPerCard.toFixed(2)}s/card)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          VIEW 2: CARD DETAILS (DECK OVERVIEW) — Exact match to Image 1
         ==================================================================== */}
      {view === "deck-details" && (
        <div className="flex-1 flex flex-col w-full">
          <header className="flex h-14 w-full items-center justify-between px-1.5">
            <button
              type="button"
              onClick={() => setView("decks")}
              aria-label="Back to Decks"
              className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] active:bg-white/[0.14] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>

            <div className="flex items-center gap-1 pr-1">
              <button
                type="button"
                onClick={handleUndoLast}
                disabled={undoStack.length === 0}
                aria-label="Undo last review"
                title="Undo last review"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <AnkiUndoIcon className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setDeckOptionsTargetId(detailsDeck.id)}
                aria-label="Deck Options"
                title="Deck Options"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <AnkiSolidWrenchIcon className="h-[22px] w-[22px]" />
              </button>
              <button
                type="button"
                onClick={() => setCustomStudyModalOpen(true)}
                aria-label="Custom Study & Filters"
                title="Custom Study"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <AnkiCustomStudyIcon className="h-[22px] w-[22px]" />
              </button>
            </div>
          </header>

          <main className="mx-auto flex-1 flex w-full max-w-xl flex-col items-center justify-between px-6 pt-8 pb-5">
            <div className="w-full flex flex-col items-center">
              <h1 className="text-[25px] font-bold tracking-tight text-white text-center">
                {detailsDeck.name}
              </h1>

              <div className="mt-5 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-[15px] leading-[1.5]">
                <span className="text-[#F3F4F6]">New</span>
                <span className="font-normal text-[#4BA3E3] tabular-nums">
                  {detailsStats.dueNew}
                </span>

                <span className="text-[#F3F4F6]">Learning</span>
                <span className="font-normal text-[#DE4B4B] tabular-nums">
                  {detailsStats.dueLearning}
                </span>

                <span className="text-[#F3F4F6]">To Review</span>
                <span className="font-normal text-[#59B864] tabular-nums">
                  {detailsStats.dueReview}
                </span>

                <span className="text-[#F3F4F6]">Total new cards</span>
                <span className="font-normal text-[#F3F4F6] tabular-nums">
                  {detailsStats.totalNew}
                </span>

                <span className="text-[#F3F4F6]">Total cards</span>
                <span className="font-normal text-[#F3F4F6] tabular-nums">
                  {detailsStats.totalCards}
                </span>
              </div>

              <p className="mt-5 text-center text-[14.5px] leading-relaxed text-[#E5E7EB]">
                Please see the{" "}
                <button
                  type="button"
                  onClick={() => setDeckInfoModalOpen(true)}
                  className="text-[#4BA3E3] underline underline-offset-2 hover:text-[#79BEF1] cursor-pointer"
                >
                  shared deck page
                </button>{" "}
                for more info.
              </p>
            </div>

            <div className="w-full flex justify-center pt-8">
              <button
                type="button"
                onClick={() => handleStartDeck(detailsDeck.id)}
                className="h-12 w-[264px] max-w-[78%] rounded-full bg-[#4BA5EB] text-[15px] font-medium text-white hover:bg-[#5BB1F2] active:scale-[0.985] transition-all cursor-pointer"
              >
                Study
              </button>
            </div>
          </main>
        </div>
      )}

      {/* ====================================================================
          VIEW 3: REVIEWER SCREEN (FULL ANKIDROID REVIEWER)
         ==================================================================== */}
      {view === "study" && (
        <div className="fixed inset-0 z-30 flex flex-col w-full bg-[#000000] overflow-hidden">
          {/* AnkiDroid Reviewer Top App Bar — Exact match to Reviewer screenshot */}
          <header className="flex h-14 shrink-0 w-full items-center justify-between px-1.5">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => {
                  stopJapaneseSpeech();
                  stopAnkiAudioPlayback();
                  setDrawerOpen(true);
                }}
                aria-label="Open AnkiDroid sidebar"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <AnkiMenuIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="flex items-center gap-1 pr-0.5 relative">
              <button
                type="button"
                onClick={handleUndoLast}
                disabled={undoStack.length === 0}
                aria-label="Undo last review"
                title="Undo (Z)"
                className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.08] disabled:text-[#55585E] disabled:pointer-events-none cursor-pointer"
              >
                <AnkiUndoIcon className="h-6 w-6" />
              </button>

              {currentCard && (
                <>
                  {whiteboardActive && (
                    <button
                      type="button"
                      onClick={clearWhiteboard}
                      aria-label="Clear Whiteboard"
                      title="Clear Whiteboard"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[#4BA3E3] hover:bg-white/[0.08] cursor-pointer"
                    >
                      <Eraser className="h-5 w-5" />
                    </button>
                  )}

                  {/* 7-Color Flag Picker */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setFlagMenuOpen((v) => !v)}
                      aria-label="Flag card"
                      className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/[0.08] cursor-pointer"
                      style={{
                        color:
                          (currentCardProgress?.flag || 0) > 0
                            ? ANKI_FLAG_META[currentCardProgress?.flag || 0].color
                            : "#FFFFFF",
                      }}
                    >
                      <AnkiFlagIcon
                        className="h-[22px] w-[22px]"
                        filled={(currentCardProgress?.flag || 0) > 0}
                      />
                    </button>
                    {flagMenuOpen && (
                      <>
                        <div
                          onClick={() => setFlagMenuOpen(false)}
                          className="fixed inset-0 z-30"
                        />
                        <div className="absolute right-0 top-11 z-40 w-44 rounded-xl border border-white/10 bg-[#181B21] py-1 shadow-2xl">
                          {([0, 1, 2, 3, 4, 5, 6, 7] as AnkiFlag[]).map(
                            (f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() =>
                                  handleSetCardFlag(currentCard.id, f)
                                }
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-white hover:bg-white/[0.08] cursor-pointer"
                              >
                                <Flag
                                  className="h-3.5 w-3.5"
                                  style={{ color: ANKI_FLAG_META[f].color }}
                                />
                                <span>{ANKI_FLAG_META[f].name}</span>
                              </button>
                            )
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Reviewer Overflow Menu */}
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleSubmenuOpen(false);
                      setReviewerMenuOpen((v) => !v);
                    }}
                    aria-label="Reviewer options"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
                  >
                    <MoreVertical className="h-[22px] w-[22px]" />
                  </button>

                  {reviewerMenuOpen && (
                    <>
                      <div
                        onClick={() => {
                          setReviewerMenuOpen(false);
                          setRescheduleSubmenuOpen(false);
                        }}
                        className="fixed inset-0 z-30"
                      />
                      <div className="absolute right-0 -top-0.5 z-40 w-[264px] rounded-[6px] bg-[#202124] py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.88)]">
                        {!rescheduleSubmenuOpen ? (
                          <>
                            {/* 1. Redo */}
                            <button
                              type="button"
                              disabled={redoStack.length === 0}
                              onClick={handleRedoLast}
                              className={`flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal transition-colors ${
                                redoStack.length > 0
                                  ? "text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                                  : "text-[#606368] cursor-default"
                              }`}
                            >
                              <AnkiRedoIcon
                                className={`h-[20px] w-[20px] shrink-0 ${
                                  redoStack.length > 0
                                    ? "text-[#B2B5BA]"
                                    : "text-[#606368]"
                                }`}
                              />
                              <span>Redo</span>
                            </button>

                            {/* 2. Enable whiteboard */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                setWhiteboardActive((v) => !v);
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiWhiteboardMenuIcon
                                className={`h-[20px] w-[20px] shrink-0 ${
                                  whiteboardActive
                                    ? "text-[#4BA3E3]"
                                    : "text-[#B2B5BA]"
                                }`}
                              />
                              <span>
                                {whiteboardActive
                                  ? "Disable whiteboard"
                                  : "Enable whiteboard"}
                              </span>
                            </button>

                            {/* 3. Edit note */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                if (currentCard.noteId) {
                                  setEditingCardId(null);
                                  setEditingNoteId(currentCard.noteId);
                                  setNoteEditorOpen(true);
                                } else {
                                  setEditingNoteId(null);
                                  setEditingCardId(currentCard.id);
                                  setNoteEditorDeckId(currentCard.deckId);
                                  setNoteEditorOpen(true);
                                }
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiEditPencilIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Edit note</span>
                            </button>

                            {/* 4. Edit tags */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                setEditTagsModalCard(currentCard);
                                setEditTagsInput(
                                  (currentCard.tags || []).join(" ")
                                );
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiTagLabelIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Edit tags</span>
                            </button>

                            {/* 5. Bury card */}
                            <button
                              type="button"
                              onClick={() => handleBuryScope(currentCard, "card")}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiBuryCardIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Bury card</span>
                            </button>

                            {/* 6. Suspend card */}
                            <button
                              type="button"
                              onClick={() =>
                                handleSuspendScope(currentCard, "card")
                              }
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiSuspendCircleIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Suspend card</span>
                            </button>

                            {/* 7. Delete note */}
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteNoteFromReviewer(currentCard)
                              }
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiDeleteTrashIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Delete note</span>
                            </button>

                            {/* 8. Mark note */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                handleToggleMarkCard(currentCard.id);
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiStarMenuIcon
                                className={`h-[20px] w-[20px] shrink-0 ${
                                  currentCardProgress?.marked
                                    ? "text-[#F59E0B]"
                                    : "text-[#B2B5BA]"
                                }`}
                                filled={Boolean(currentCardProgress?.marked)}
                              />
                              <span>
                                {currentCardProgress?.marked
                                  ? "Unmark note"
                                  : "Mark note"}
                              </span>
                            </button>

                            {/* 9. Reschedule ▸ */}
                            <button
                              type="button"
                              onClick={() => setRescheduleSubmenuOpen(true)}
                              className="flex w-full items-center justify-between px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-4">
                                <AnkiRescheduleIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                                <span>Reschedule</span>
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-[11px] text-[#E8EAED]"
                              >
                                ▶
                              </span>
                            </button>

                            {/* 10. Replay media */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                void playCardAudio(currentCard, answerShown);
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiReplayMediaIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Replay media</span>
                            </button>

                            {/* 11. Enable voice playback */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                const nextVal = !store.settings.autoPlayAudio;
                                setStore((prev) => ({
                                  ...prev,
                                  settings: {
                                    ...prev.settings,
                                    autoPlayAudio: nextVal,
                                    autoPlayAudioUserSet: true,
                                  },
                                }));
                                if (nextVal) {
                                  void playCardAudio(currentCard, answerShown);
                                }
                                showToast(
                                  nextVal
                                    ? "Enabled voice playback"
                                    : "Disabled voice playback"
                                );
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiMicIcon
                                className={`h-[20px] w-[20px] shrink-0 ${
                                  store.settings.autoPlayAudio
                                    ? "text-[#4BA3E3]"
                                    : "text-[#B2B5BA]"
                                }`}
                              />
                              <span>
                                {store.settings.autoPlayAudio
                                  ? "Disable voice playback"
                                  : "Enable voice playback"}
                              </span>
                            </button>

                            {/* 12. Deck options */}
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerMenuOpen(false);
                                setDeckOptionsTargetId(studyDeck.id);
                              }}
                              className="flex w-full items-center gap-4 px-4 py-[11px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <AnkiCustomStudyIcon className="h-[20px] w-[20px] shrink-0 text-[#B2B5BA]" />
                              <span>Deck options</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setRescheduleSubmenuOpen(false)}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-[#4BA3E3] border-b border-white/10 hover:bg-white/[0.06] cursor-pointer"
                            >
                              <ArrowLeft className="h-4 w-4" />
                              <span>Reschedule</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleSubmenuOpen(false);
                                setReviewerMenuOpen(false);
                                setRescheduleModalCard(currentCard);
                                setRescheduleDaysInput("1");
                              }}
                              className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                            >
                              Set due date...
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleBulkUpdateCards([currentCard.id], {
                                  type: "reset",
                                });
                                setRescheduleSubmenuOpen(false);
                                setReviewerMenuOpen(false);
                                showToast("Reset card to New");
                              }}
                              className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                            >
                              Forget card (reset to New)
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </header>

          {/* Upper-Left Corner New / Learn / Review Queue Details (0  40  1000) */}
          {currentCard && (
            <div className="flex w-full items-center justify-between px-4 pt-1 pb-1">
              {store.settings.showRemainingCount ? (
                <div className="flex items-center gap-2.5 text-[13.5px] font-normal tabular-nums leading-none">
                  <span
                    className={`text-[#4BA3E3] ${
                      currentQueue === "new"
                        ? "underline underline-offset-[3px]"
                        : ""
                    }`}
                  >
                    {studyStats.dueNew}
                  </span>
                  <span
                    className={`text-[#DE4B4B] ${
                      currentQueue === "learning"
                        ? "underline underline-offset-[3px]"
                        : ""
                    }`}
                  >
                    {studyStats.dueLearning}
                  </span>
                  <span
                    className={`text-[#59B864] ${
                      currentQueue === "review"
                        ? "underline underline-offset-[3px]"
                        : ""
                    }`}
                  >
                    {studyStats.dueReview}
                  </span>
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-3 text-xs text-[#6B7280] tabular-nums">
                {store.settings.showAnswerTimer &&
                  studyPreset.showAnswerTimer && (
                  <span>
                    {Math.floor(answerSecondsElapsed / 60)}:
                    {String(answerSecondsElapsed % 60).padStart(2, "0")}
                  </span>
                )}
                {!answerShown &&
                  currentCard.reading &&
                  currentCard.reading !== stripHtmlToText(currentCard.front).trim() && (
                    <button
                      type="button"
                      onClick={() => setShowFrontReading((v) => !v)}
                      className="text-[11px] text-[#6B7280] hover:text-white cursor-pointer"
                    >
                      {showFrontReading ? "Hide Furigana" : "Show Furigana"}
                    </button>
                  )}
                {!answerShown && (
                  <button
                    type="button"
                    onClick={() => void playCardAudio(currentCard, false)}
                    aria-label="Replay audio"
                    className="text-[#52565C] hover:text-[#4BA3E3] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Edge-to-Edge Pure Black Card Canvas with Frozen Bottom Rating Dock */}
          <main
            className={`flex min-h-0 flex-1 w-full flex-col ${
              currentCard ? "overflow-hidden" : "overflow-y-auto"
            }`}
          >
            {currentCard ? (
              <>
                {(() => {
                  const plainWord = stripHtmlToText(currentCard.front).trim();
                  const showJpDictLinks = isJapaneseCardText(plainWord);
                  const encodedWord = encodeURIComponent(plainWord);

                  const isUncustomizedDefaultDictCard =
                    currentCard.deckId === DICTIONARY_DECK_ID &&
                    !cardNoteType?.customized &&
                    cardNoteType?.kind !== "cloze" &&
                    (cardNoteType?.templates.length ?? 0) <= 1;

                  const useTemplateRenderer = Boolean(
                    !isUncustomizedDefaultDictCard &&
                      (currentCard.noteTypeId || cardNoteType?.customized) &&
                      cardNoteType &&
                      cardTemplate
                  );

                  const enrichedBack = showJpDictLinks
                    ? enrichAnkiCardBack(currentCard)
                    : null;

                  const posLabel =
                    enrichedBack?.pos ||
                    getCardPosLabel(currentCard.formation, currentCard.pos);

                  const studyCardPosition = studyCards.findIndex(
                    (c) => c.id === currentCard.id
                  );
                  const cardIndexNum =
                    enrichedBack?.coreIndex ||
                    getCardIndexNumber(currentCard.pos) ||
                    (studyCardPosition >= 0 ? String(studyCardPosition + 1) : null);

                  const resolvedReading = (
                    enrichedBack?.reading ||
                    currentCard.reading ||
                    ""
                  ).trim();
                  const backRomaji =
                    enrichedBack?.romaji || currentCard.romaji;
                  const backMeaningUrRo =
                    enrichedBack?.meaningUrRo || currentCard.meaningUrRo;
                  const backUrdu =
                    enrichedBack?.urduMeaning || currentCard.urduMeaning;
                  const backSindhi =
                    enrichedBack?.sindhiMeaning || currentCard.sindhiMeaning;
                  const backExampleJp =
                    enrichedBack?.exampleJp || currentCard.exampleJp;
                  const backExampleJpFurigana =
                    enrichedBack?.exampleJpFurigana ||
                    currentCard.exampleJpFurigana;
                  const backExampleRomaji =
                    enrichedBack?.exampleRomaji || currentCard.exampleRomaji;
                  const backExampleEn =
                    enrichedBack?.exampleEn || currentCard.exampleEn;

                  const headwordRubySegments = buildHeadwordRubySegments(
                    plainWord,
                    resolvedReading
                  );
                  const sentenceRubySegments = backExampleJp
                    ? buildSentenceRubySegments({
                        sentenceJp: backExampleJp,
                        sentenceFurigana: backExampleJpFurigana,
                        targetWord: plainWord,
                        targetReading: resolvedReading,
                      })
                    : [];
                  const backSentenceAudioClip = extractSoundFilenames(
                    currentCard.fields?.["Sentence-Audio"] || ""
                  )[0];

                  let renderedQuestionHtml = "";
                  let renderedAnswerHtml = "";
                  if (useTemplateRenderer && cardNoteType && cardTemplate) {
                    const resolvedFields = buildEditableFieldsForCard(
                      currentCard,
                      cardNoteType
                    );
                    if (cardNoteType.kind === "cloze") {
                      const ord = currentCard.clozeOrdinal || 1;
                      const clozeSrc =
                        resolvedFields.Text || currentCard.front || "";
                      renderedQuestionHtml = renderClozeText(
                        clozeSrc,
                        ord,
                        false
                      );
                      const revealed = renderClozeText(clozeSrc, ord, true);
                      const extra =
                        resolvedFields["Back Extra"] ||
                        resolvedFields.Extra ||
                        currentCard.meaning ||
                        "";
                      renderedAnswerHtml = extra
                        ? `${revealed}<hr id="answer"><div>${extra}</div>`
                        : revealed;
                    } else {
                      renderedQuestionHtml = renderMustacheTemplate(
                        cardTemplate.qfmt,
                        resolvedFields,
                        {
                          deckName: studyDeck.name,
                          tags: currentCard.tags || [],
                        }
                      );
                      renderedAnswerHtml = renderMustacheTemplate(
                        cardTemplate.afmt,
                        resolvedFields,
                        {
                          deckName: studyDeck.name,
                          tags: currentCard.tags || [],
                          frontSide: renderedQuestionHtml,
                        }
                      );
                    }
                  }

                  const renderedHtmlBlob = `${renderedQuestionHtml} ${renderedAnswerHtml}`;
                  const extraAttachedMedia = useTemplateRenderer
                    ? attachedCardMedia.filter(
                        (m) => !renderedHtmlBlob.includes(m.name)
                      )
                    : attachedCardMedia;

                  const scopedBuiltInCss =
                    !useTemplateRenderer && cardNoteType?.css
                      ? scopeAnkiCss(cardNoteType.css, ".anki-live-card")
                      : "";

                  return (
                    <div
                      onTouchStart={(e) => {
                        swipeStartXRef.current = e.touches[0]?.clientX ?? null;
                      }}
                      onTouchEnd={(e) => {
                        if (
                          !store.settings.swipeGestures ||
                          swipeStartXRef.current === null
                        )
                          return;
                        const endX =
                          e.changedTouches[0]?.clientX ??
                          swipeStartXRef.current;
                        const dx = endX - swipeStartXRef.current;
                        swipeStartXRef.current = null;
                        if (Math.abs(dx) > 70) {
                          if (!answerShown) revealAnswer();
                          else if (dx > 0) handleRateCard("good");
                          else handleRateCard("again");
                        }
                      }}
                      onClick={() => {
                        if (
                          !whiteboardActive &&
                          !answerShown &&
                          store.settings.tapCardToReveal
                        ) {
                          revealAnswer();
                        }
                      }}
                      style={{
                        fontSize: `${Math.round((store.settings.fontSizeScale || 1) * 100)}%`,
                      }}
                      className={`anki-live-card nightMode relative min-h-0 flex-1 w-full overflow-y-auto flex flex-col items-center px-5 sm:px-8 text-center ${
                        answerShown
                          ? "justify-start pt-3 pb-6"
                          : "justify-center py-8"
                      } ${
                        !whiteboardActive &&
                        !answerShown &&
                        store.settings.tapCardToReveal
                          ? "cursor-pointer"
                          : ""
                      }`}
                    >
                      {scopedBuiltInCss && <style>{scopedBuiltInCss}</style>}

                      {useTemplateRenderer && cardNoteType ? (
                        <div className="w-full max-w-xl flex flex-col items-center">
                          <AnkiHtmlRenderer
                            html={
                              answerShown
                                ? renderedAnswerHtml || "(Empty Back)"
                                : renderedQuestionHtml || "(Empty Front)"
                            }
                            css={cardNoteType.css}
                            showFurigana={answerShown || showFrontReading}
                            mediaLibrary={store.mediaLibrary}
                            onFallbackSpeak={() =>
                              void playCardAudio(currentCard, answerShown)
                            }
                            className="w-full"
                          />
                        </div>
                      ) : (
                        <>
                          {/* Dual Circular Play Buttons on Back (Word Audio + Sentence Audio) */}
                          {answerShown && showJpDictLinks && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="mb-4 flex items-center justify-center gap-7"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  cancelScheduledCardAudio();
                                  speakJapanese(plainWord, speechRate);
                                }}
                                aria-label="Play word audio"
                                title="Play word audio"
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D1D5DB] text-[#111827] hover:bg-white active:scale-95 transition-all cursor-pointer shadow-sm"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  aria-hidden="true"
                                  className="h-5 w-5 translate-x-[1px]"
                                >
                                  <path d="M8 5.14v13.72c0 .66.73 1.06 1.29.7l10.67-6.86a.83.83 0 0 0 0-1.4L9.29 4.44A.83.83 0 0 0 8 5.14z" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  cancelScheduledCardAudio();
                                  void (async () => {
                                    if (backSentenceAudioClip) {
                                      const played =
                                        await playAnkiSoundFileAndWait(
                                          backSentenceAudioClip,
                                          store.mediaLibrary
                                        );
                                      if (played) return;
                                    }
                                    speakJapanese(
                                      backExampleJp || plainWord,
                                      speechRate
                                    );
                                  })();
                                }}
                                aria-label="Play sentence audio"
                                title="Play sentence audio"
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D1D5DB] text-[#111827] hover:bg-white active:scale-95 transition-all cursor-pointer shadow-sm"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  aria-hidden="true"
                                  className="h-5 w-5 translate-x-[1px]"
                                >
                                  <path d="M8 5.14v13.72c0 .66.73 1.06 1.29.7l10.67-6.86a.83.83 0 0 0 0-1.4L9.29 4.44A.83.83 0 0 0 8 5.14z" />
                                </svg>
                              </button>
                            </div>
                          )}

                          {/* Front / Back Headword (Kanji-Aligned Furigana only when Back or Show Furigana) */}
                          <div className="[font-family:'Noto_Serif_JP','Hiragino_Mincho_ProN','Yu_Mincho','MS_PMincho',Georgia,serif] text-[44px] sm:text-[52px] font-normal tracking-[0.02em] text-white leading-[1.65] break-words max-w-xl">
                            {answerShown || showFrontReading ? (
                              headwordRubySegments.map((seg, idx) =>
                                seg.rt ? (
                                  <ruby key={idx}>
                                    {seg.base}
                                    <rp>(</rp>
                                    <rt className="text-[17px] sm:text-[20px] font-normal tracking-[0.06em] text-[#F3F4F6]">
                                      {seg.rt}
                                    </rt>
                                    <rp>)</rp>
                                  </ruby>
                                ) : (
                                  <span key={idx}>{seg.base}</span>
                                )
                              )
                            ) : (
                              <AnkiRichText text={currentCard.front} />
                            )}
                          </div>

                          {/* Part of speech directly beneath headword */}
                          {posLabel && (
                            <p className="mt-1.5 text-[15px] font-medium text-[#F3F4F6]">
                              {posLabel}
                            </p>
                          )}

                          {/* Front-Only Lower Example Sentence (No Furigana) */}
                          {!answerShown &&
                            backExampleJp &&
                            sentenceRubySegments.length > 0 && (
                              <div className="mt-20 sm:mt-24 max-w-xl [font-family:'Noto_Serif_JP','Hiragino_Mincho_ProN','Yu_Mincho','MS_PMincho',Georgia,serif] text-[29px] sm:text-[34px] font-normal text-white leading-[1.5]">
                                {sentenceRubySegments.map((seg, idx) => (
                                  <span
                                    key={idx}
                                    className={
                                      seg.isTarget ? "font-semibold" : undefined
                                    }
                                  >
                                    {seg.base}
                                  </span>
                                ))}
                              </div>
                            )}
                        </>
                      )}

                      {/* Attached Image / Audio Media (not already rendered inline in template) */}
                      {extraAttachedMedia.length > 0 && (
                        <div className="mt-4 flex flex-wrap justify-center gap-3">
                          {extraAttachedMedia.map((m: AnkiMediaItem) =>
                            m.kind === "image" ? (
                              <img
                                key={m.id}
                                src={m.dataUrl}
                                alt={m.name}
                                className="max-h-44 rounded-lg object-contain"
                              />
                            ) : (
                              <audio
                                key={m.id}
                                controls
                                src={m.dataUrl}
                                className="h-9 max-w-[240px]"
                              />
                            )
                          )}
                        </div>
                      )}

                      {/* Type-in-the-answer Field */}
                      {currentCard.typeInAnswerField && !answerShown && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-5 w-full max-w-xs"
                        >
                          <input
                            type="text"
                            value={typedInput}
                            onChange={(e) => setTypedInput(e.target.value)}
                            placeholder="Type answer..."
                            className="w-full rounded-lg border border-white/20 bg-[#12161D] px-3.5 py-2 text-center text-sm text-white placeholder-[#6B7280] focus:border-[#4FA3E3] focus:outline-none"
                          />
                        </div>
                      )}

                      {/* Handwriting Whiteboard Scratchpad */}
                      {whiteboardActive && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-5 w-full max-w-md rounded-xl border border-white/15 bg-[#080B10] p-2"
                        >
                          <canvas
                            ref={canvasRef}
                            width={420}
                            height={150}
                            onPointerDown={(e) => {
                              drawingRef.current = true;
                              const canvas = canvasRef.current;
                              const ctx = canvas?.getContext("2d");
                              if (!canvas || !ctx) return;
                              const rect = canvas.getBoundingClientRect();
                              const scaleX = canvas.width / rect.width;
                              const scaleY = canvas.height / rect.height;
                              ctx.strokeStyle = "#4FA3E3";
                              ctx.lineWidth = 3.5;
                              ctx.lineCap = "round";
                              ctx.beginPath();
                              ctx.moveTo(
                                (e.clientX - rect.left) * scaleX,
                                (e.clientY - rect.top) * scaleY
                              );
                            }}
                            onPointerMove={(e) => {
                              if (!drawingRef.current) return;
                              const canvas = canvasRef.current;
                              const ctx = canvas?.getContext("2d");
                              if (!canvas || !ctx) return;
                              const rect = canvas.getBoundingClientRect();
                              const scaleX = canvas.width / rect.width;
                              const scaleY = canvas.height / rect.height;
                              ctx.lineTo(
                                (e.clientX - rect.left) * scaleX,
                                (e.clientY - rect.top) * scaleY
                              );
                              ctx.stroke();
                            }}
                            onPointerUp={() => {
                              drawingRef.current = false;
                            }}
                            onPointerLeave={() => {
                              drawingRef.current = false;
                            }}
                            className="h-[140px] w-full touch-none rounded-lg bg-[#0D1117] cursor-crosshair"
                          />
                        </div>
                      )}

                      {/* Authentic Core 2000 / AnkiDroid Answer Back Design */}
                      {answerShown && (
                        <div className="mt-3.5 w-full max-w-xl flex flex-col items-center animate-view-enter">
                          {!useTemplateRenderer && (
                            <hr
                              id="answer"
                              className="w-full border-t border-white/85 mb-5"
                            />
                          )}

                          {/* Type-in-answer Comparison Diff */}
                          {currentCard.typeInAnswerField && (
                            <div className="mb-4 w-full max-w-md rounded-lg bg-[#12161E] p-3 text-sm font-mono">
                              {(() => {
                                const diff = diffTypedAnswer(
                                  typedInput,
                                  currentCard.typeInAnswerField
                                );
                                return (
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap justify-center gap-0.5">
                                      {diff.segments.map((seg, i) => (
                                        <span
                                          key={i}
                                          className={
                                            seg.status === "correct"
                                              ? "bg-[#57B864]/25 text-[#86EFAC] px-0.5 rounded"
                                              : seg.status === "wrong"
                                                ? "bg-[#E05252]/30 text-[#FCA5A5] px-0.5 rounded line-through"
                                                : "bg-[#6B7280]/30 text-[#D1D5DB] px-0.5 rounded"
                                          }
                                        >
                                          {seg.char}
                                        </span>
                                      ))}
                                    </div>
                                    <div className="text-[11px] text-[#9AA0A6]">
                                      Expected: {currentCard.typeInAnswerField}
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}

                          {!useTemplateRenderer && (
                            <>
                              {/* Bold White Centered Meaning */}
                              <div className="text-[25px] sm:text-[29px] font-bold text-white leading-[1.22] tracking-[-0.01em] whitespace-pre-wrap max-w-lg">
                                <AnkiRichText text={currentCard.meaning} />
                              </div>

                              {/* Clean Romanji Meaning */}
                              {backMeaningUrRo && (
                                <p className="mt-1 text-[14.5px] font-medium text-[#D1D5DB] leading-snug max-w-lg">
                                  {backMeaningUrRo}
                                </p>
                              )}

                              {!showJpDictLinks && backRomaji && (
                                <p className="mt-1 font-[var(--font-mono)] text-[13.5px] text-[#9AA0A6]">
                                  {backRomaji}
                                </p>
                              )}
                            </>
                          )}

                          {useTemplateRenderer &&
                            currentCard.deckId === DICTIONARY_DECK_ID &&
                            backMeaningUrRo && (
                              <p className="mt-1 text-[14.5px] font-medium text-[#D1D5DB] leading-snug max-w-lg">
                                {backMeaningUrRo}
                              </p>
                            )}

                          {explanationLang === "ur" && showUrdu && backUrdu && (
                            <p
                              dir="rtl"
                              className="mt-1.5 font-[var(--font-rtl)] text-[16px] text-[#BFDBFE]"
                            >
                              {backUrdu}
                            </p>
                          )}

                          {explanationLang === "sd" && showSindhi && backSindhi && (
                            <p
                              dir="rtl"
                              className="mt-1 font-[var(--font-rtl)] text-[15px] text-[#A7F3D0]"
                            >
                              {backSindhi}
                            </p>
                          )}

                          {(!useTemplateRenderer ||
                            (currentCard.deckId === DICTIONARY_DECK_ID &&
                              !renderedAnswerHtml.includes(
                                backExampleJp || "__none__"
                              ))) && (
                            <>
                              {/* Example Sentence WITH Kanji-Aligned Ruby Furigana */}
                              {backExampleJp && (
                                <div className="mt-3.5 w-full max-w-xl text-center">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      cancelScheduledCardAudio();
                                      void (async () => {
                                        if (backSentenceAudioClip) {
                                          const played =
                                            await playAnkiSoundFileAndWait(
                                              backSentenceAudioClip,
                                              store.mediaLibrary
                                            );
                                          if (played) return;
                                        }
                                        speakJapanese(
                                          backExampleJp || "",
                                          speechRate
                                        );
                                      })();
                                    }}
                                    title="Tap to listen to sentence"
                                    className="[font-family:'Noto_Serif_JP','Hiragino_Mincho_ProN','Yu_Mincho','MS_PMincho',Georgia,serif] text-[28px] sm:text-[34px] font-normal text-white leading-[1.9] hover:text-[#E5E7EB] transition-colors cursor-pointer"
                                  >
                                    {sentenceRubySegments.length > 0
                                      ? sentenceRubySegments.map((seg, idx) =>
                                          seg.rt ? (
                                            <ruby key={idx}>
                                              {seg.base}
                                              <rp>(</rp>
                                              <rt className="text-[13px] sm:text-[15px] font-normal tracking-[0.04em] text-[#E5E7EB]">
                                                {seg.rt}
                                              </rt>
                                              <rp>)</rp>
                                            </ruby>
                                          ) : (
                                            <span key={idx}>{seg.base}</span>
                                          )
                                        )
                                      : backExampleJp}
                                  </button>

                                  {backExampleEn ? (
                                    <p className="mt-2.5 text-[17px] sm:text-[18.5px] font-bold text-[#F3F4F6] leading-snug">
                                      {backExampleEn}
                                    </p>
                                  ) : (
                                    backExampleRomaji && (
                                      <p className="mt-2 text-sm italic text-[#D1D5DB]">
                                        {backExampleRomaji}
                                      </p>
                                    )
                                  )}
                                </div>
                              )}

                              {currentCard.note && (
                                <p className="mt-2 text-xs text-[#9AA0A6] max-w-lg">
                                  Note: {currentCard.note}
                                </p>
                              )}
                            </>
                          )}

                          {!useTemplateRenderer && (
                            <>
                              {/* Dictionary Reference Links (matches screenshot bottom section) */}
                              {showJpDictLinks && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="mt-5 flex flex-col items-center gap-1.5 text-[15px] leading-snug"
                                >
                                  <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1">
                                    <a
                                      href={`https://kotobank.jp/word/${encodedWord}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#4FA8B8] underline underline-offset-4 hover:text-[#74C8D6]"
                                    >
                                      大辞林
                                    </a>
                                    <a
                                      href={`https://ejje.weblio.jp/content/${encodedWord}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#4FA8B8] underline underline-offset-4 hover:text-[#74C8D6]"
                                    >
                                      ウィズダム
                                    </a>
                                    <a
                                      href={`https://thesaurus.weblio.jp/content/${encodedWord}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#4FA8B8] underline underline-offset-4 hover:text-[#74C8D6]"
                                    >
                                      類語辞典
                                    </a>
                                  </div>
                                  <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1">
                                    <a
                                      href={`https://dictionary.goo.ne.jp/srch/all/${encodedWord}/m0u/`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#4FA8B8] underline underline-offset-4 hover:text-[#74C8D6]"
                                    >
                                      EBPocket
                                    </a>
                                    <a
                                      href={`https://jisho.org/search/${encodedWord}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#4FA8B8] underline underline-offset-4 hover:text-[#74C8D6]"
                                    >
                                      jisho
                                    </a>
                                    <a
                                      href={`https://www.weblio.jp/content/${encodedWord}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#4FA8B8] underline underline-offset-4 hover:text-[#74C8D6]"
                                    >
                                      weblio
                                    </a>
                                  </div>
                                </div>
                              )}

                              {/* Card Frequency / Index Number */}
                              {cardIndexNum && (
                                <p className="mt-2.5 text-[13px] font-medium text-[#E5E7EB] tabular-nums">
                                  {cardIndexNum}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Flush Edge-to-Edge AnkiDroid Dark Rating Dock (with configurable size) */}
                {(() => {
                  const dockSizeClass =
                    store.settings.answerButtonSize === "compact"
                      ? "min-h-[46px] py-1.5"
                      : store.settings.answerButtonSize === "large"
                        ? "min-h-[72px] py-3"
                        : "min-h-[58px] py-2";
                  return (
                    <div className="shrink-0 w-full border-t border-white/15 bg-[#0C0D10] pb-[env(safe-area-inset-bottom)]">
                      {!answerShown ? (
                        <button
                          type="button"
                          onClick={revealAnswer}
                          className={`${dockSizeClass} w-full bg-[#0C0D10] text-[15px] font-normal text-[#F3F4F6] hover:bg-[#16181D] active:bg-[#1F2229] transition-colors cursor-pointer`}
                        >
                          Show answer
                        </button>
                      ) : (
                        intervalPreviews && (
                          <div className="grid grid-cols-4 divide-x divide-white/15 bg-[#0C0D10]">
                            <button
                              type="button"
                              onClick={() => handleRateCard("again")}
                              className={`flex ${dockSizeClass} flex-col items-center justify-center hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors cursor-pointer`}
                            >
                              <span className="text-[12px] font-normal leading-tight text-[#D9534F] tabular-nums">
                                {intervalPreviews.again}
                              </span>
                              <span className="mt-0.5 text-[15px] font-normal leading-tight text-[#D9534F]">
                                Again
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRateCard("hard")}
                              className={`flex ${dockSizeClass} flex-col items-center justify-center hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors cursor-pointer`}
                            >
                              <span className="text-[12px] font-normal leading-tight text-[#E5E7EB] tabular-nums">
                                {intervalPreviews.hard}
                              </span>
                              <span className="mt-0.5 text-[15px] font-normal leading-tight text-[#F3F4F6]">
                                Hard
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRateCard("good")}
                              className={`flex ${dockSizeClass} flex-col items-center justify-center hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors cursor-pointer`}
                            >
                              <span className="text-[12px] font-normal leading-tight text-[#59B864] tabular-nums">
                                {intervalPreviews.good}
                              </span>
                              <span className="mt-0.5 text-[15px] font-normal leading-tight text-[#59B864]">
                                Good
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRateCard("easy")}
                              className={`flex ${dockSizeClass} flex-col items-center justify-center hover:bg-white/[0.05] active:bg-white/[0.1] transition-colors cursor-pointer`}
                            >
                              <span className="text-[12px] font-normal leading-tight text-[#4BA3E3] tabular-nums">
                                {intervalPreviews.easy}
                              </span>
                              <span className="mt-0.5 text-[15px] font-normal leading-tight text-[#4BA3E3]">
                                Easy
                              </span>
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  );
                })()}
              </>
            ) : (
              /* Congratulations Screen */
              (() => {
                let earliestDueAt: number | null = null;
                for (const c of studyCards) {
                  const p = store.progressByCardId[c.id];
                  if (!p || p.state === "suspended" || p.state === "buried") {
                    continue;
                  }
                  if (p.dueAt > clockTick) {
                    if (earliestDueAt === null || p.dueAt < earliestDueAt) {
                      earliestDueAt = p.dueAt;
                    }
                  }
                }
                const dayHour = store.settings.dayStartHour ?? 4;
                const formattedHour = `${((dayHour + 11) % 12) + 1}:00 ${
                  dayHour >= 12 ? "PM" : "AM"
                }`;
                let nextDueSummary = `Daily SRS queue automatically refreshes at ${formattedHour}.`;
                if (earliestDueAt !== null) {
                  const diffMs = earliestDueAt - clockTick;
                  if (diffMs < 60 * 60 * 1000) {
                    const mins = Math.max(1, Math.ceil(diffMs / 60000));
                    nextDueSummary = `Next learning card due in ${mins} min.`;
                  } else if (diffMs < 36 * 60 * 60 * 1000) {
                    nextDueSummary = `Next review due at ${new Date(
                      earliestDueAt
                    ).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })} (daily refresh ${formattedHour}).`;
                  } else {
                    nextDueSummary = `Next review due on ${new Date(
                      earliestDueAt
                    ).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                    })} (daily refresh ${formattedHour}).`;
                  }
                }

                return (
                  <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#0B0D11] px-6 py-10 text-center">
                    <CheckCircle2 className="h-14 w-14 text-[#57B864]" />
                    <h2 className="mt-5 text-2xl font-bold text-white">
                      Congratulations!
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-[#D1D5DB] leading-relaxed">
                      You have finished <span className="font-semibold text-white">{studyDeck.name}</span> for now.
                    </p>
                    <p className="mt-2 max-w-md text-xs text-[#9AA0A6] leading-relaxed">
                      {nextDueSummary}
                    </p>
                    <p className="mt-1.5 text-xs text-[#59B864] tabular-nums">
                      Studied {studiedToday} card{studiedToday === 1 ? "" : "s"} today · SRS progress saved
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setStore((prev) => ({
                            ...prev,
                            extraNewAllowedByDeck: {
                              ...prev.extraNewAllowedByDeck,
                              [studyDeck.id]:
                                (prev.extraNewAllowedByDeck[studyDeck.id] ||
                                  0) + 20,
                            },
                          }));
                        }}
                        className="rounded-full bg-[#4FA3E3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5FB0EC] cursor-pointer"
                      >
                        Study +20 Extra New Cards
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStore((prev) => ({
                            ...prev,
                            studyAheadByDeck: {
                              ...prev.studyAheadByDeck,
                              [studyDeck.id]: true,
                            },
                          }));
                        }}
                        className="rounded-full border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-[#E5E7EB] hover:bg-white/[0.1] cursor-pointer"
                      >
                        Custom Study / Ahead
                      </button>
                      <button
                        type="button"
                        onClick={() => setView("decks")}
                        className="rounded-full border border-white/10 px-5 py-2.5 text-sm text-[#9AA0A6] hover:text-white cursor-pointer"
                      >
                        Back to Decks
                      </button>
                    </div>
                  </div>
                );
              })()
            )}
          </main>
        </div>
      )}

      {/* ====================================================================
          VIEW 4: CARD BROWSER
         ==================================================================== */}
      {view === "browser" && (
        <AnkiCardBrowser
          decks={decks}
          allCards={allCollectionCards}
          noteTypes={store.noteTypes}
          mediaLibrary={store.mediaLibrary}
          initialDeckFilter={browserInitialDeck}
          speechRate={speechRate}
          getProgress={(id) => getCardProgress(store, id)}
          onBack={() => setView("decks")}
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenAddNote={(dId) => {
            setEditingNoteId(null);
            setEditingCardId(null);
            setNoteEditorDeckId(dId);
            setNoteEditorOpen(true);
          }}
          onEditNote={(nid) => {
            setEditingCardId(null);
            setEditingNoteId(nid);
            setNoteEditorOpen(true);
          }}
          onEditCard={(card) => {
            if (card.noteId) {
              setEditingCardId(null);
              setEditingNoteId(card.noteId);
            } else {
              setEditingNoteId(null);
              setEditingCardId(card.id);
              setNoteEditorDeckId(card.deckId);
            }
            setNoteEditorOpen(true);
          }}
          onCreateFilteredDeckFromQuery={(query) => {
            setFilteredQuery(query);
            setFilteredDeckModalOpen(true);
          }}
          onFindAndReplace={(cardIds, findText, replaceText) => {
            if (!findText) return;
            const idSet = new Set(cardIds);
            const replaceStr = (val?: string) =>
              val ? val.split(findText).join(replaceText) : val;
            let changedCount = 0;

            setStore((prev) => {
              const nextCustomNotes = prev.customNotes.map((n) => {
                let touched = false;
                const nextFields: Record<string, string> = {};
                for (const [k, v] of Object.entries(n.fields)) {
                  const nv = v.split(findText).join(replaceText);
                  if (nv !== v) touched = true;
                  nextFields[k] = nv;
                }
                return touched ? { ...n, fields: nextFields, updatedAt: Date.now() } : n;
              });

              const nextCustomCards = prev.customCards.map((c) => {
                if (!idSet.has(c.id)) return c;
                const front = replaceStr(c.front) ?? c.front;
                const meaning = replaceStr(c.meaning) ?? c.meaning;
                const reading = replaceStr(c.reading);
                if (front !== c.front || meaning !== c.meaning || reading !== c.reading) {
                  changedCount += 1;
                }
                return { ...c, front, meaning, reading };
              });

              const customIdSet = new Set(prev.customCards.map((c) => c.id));
              const nextOverrides = { ...(prev.cardOverridesById || {}) };
              for (const c of allCollectionCards) {
                if (!idSet.has(c.id) || customIdSet.has(c.id)) continue;
                const front = replaceStr(c.front) ?? c.front;
                const meaning = replaceStr(c.meaning) ?? c.meaning;
                const reading = replaceStr(c.reading);
                if (front !== c.front || meaning !== c.meaning || reading !== c.reading) {
                  changedCount += 1;
                  nextOverrides[c.id] = {
                    ...(nextOverrides[c.id] || {}),
                    front,
                    meaning,
                    reading,
                  };
                }
              }

              return {
                ...prev,
                customNotes: nextCustomNotes,
                customCards: nextCustomCards,
                cardOverridesById: nextOverrides,
              };
            });
            showToast(
              changedCount > 0
                ? `Replaced "${findText}" in ${changedCount} card(s)`
                : `Replaced "${findText}"`
            );
          }}
          onBulkUpdateCards={handleBulkUpdateCards}
        />
      )}

      {/* ====================================================================
          VIEW 5: STATISTICS
         ==================================================================== */}
      {view === "stats" && (
        <AnkiStatsScreen
          decks={decks}
          allCards={allCollectionCards}
          deckStatsMap={deckStatsMap}
          store={store}
          totalDueCount={totalDueCount}
          onBack={() => setView("decks")}
        />
      )}

      {/* ====================================================================
          VIEW 6: GLOBAL SETTINGS
         ==================================================================== */}
      {view === "settings" && (
        <AnkiSettingsScreen
          settings={store.settings}
          backups={store.backups}
          mediaCount={store.mediaLibrary.length}
          lastSyncedAt={store.lastSyncedAt}
          onUpdateSettings={(patch: Partial<AnkiSettings>) =>
            setStore((prev) => ({
              ...prev,
              settings: { ...prev.settings, ...patch },
            }))
          }
          onCheckDatabase={() => {
            const res = runCheckDatabase(store);
            setStore(res.nextStore);
            showToast(res.summary);
          }}
          onEmptyCards={() => {
            const res = runEmptyCardsCleanup(store);
            setStore(res.nextStore);
            showToast(`Cleaned ${res.removedCount} empty card(s)`);
          }}
          onCreateBackup={() => {
            setStore((prev) => createBackupSnapshot(prev, "Manual Snapshot"));
            showToast("Saved local backup snapshot");
          }}
          onRestoreBackup={(snap) => {
            setStore((prev) => restoreBackupSnapshot(prev, snap));
            showToast(`Restored "${snap.label}"`);
          }}
          onExportCollection={handleExportCollectionJson}
          onImportCollectionJson={handleImportCollectionJson}
          onImportAnkiPlainText={handleImportAnkiPlainText}
          onImportApkgFile={(file) => void handleImportApkgFile(file)}
          onOpenNoteTypeManager={() => setNoteTypeManagerOpen(true)}
          onRequestResetAll={() => setConfirmResetOpen(true)}
          onBack={() => setView("decks")}
        />
      )}

      {/* ====================================================================
          SIDE BARR DRAWER — Exact match to Image 2
         ==================================================================== */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="AnkiDroid navigation drawer"
        >
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/60"
          />

          <aside className="relative z-10 flex h-full w-[78vw] max-w-[300px] flex-col bg-[#0B0E11] text-[#E5E7EB] shadow-2xl">
            <AnkiBlueStarHeaderArt />

            <nav className="flex-1 flex flex-col overflow-y-auto pt-1 pb-2">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setView("decks");
                }}
                className={`flex min-h-[48px] w-full items-center gap-5 px-5 text-[14.5px] font-medium transition-colors cursor-pointer ${
                  view === "decks" || view === "deck-details" || view === "study"
                    ? "bg-[#192027] text-[#3B9AE8]"
                    : "text-[#E5E7EB] hover:bg-white/[0.05]"
                }`}
              >
                <AnkiDecksIcon className="h-[21px] w-[21px] shrink-0" />
                <span>Decks</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setBrowserInitialDeck(
                    store.activeDeckId || DICTIONARY_DECK_ID
                  );
                  setView("browser");
                }}
                className={`flex min-h-[48px] w-full items-center gap-5 px-5 text-[14.5px] font-medium transition-colors cursor-pointer ${
                  view === "browser"
                    ? "bg-[#192027] text-[#3B9AE8]"
                    : "text-[#E5E7EB] hover:bg-white/[0.05]"
                }`}
              >
                <AnkiCardBrowserIcon className="h-[21px] w-[21px] shrink-0" />
                <span>Card browser</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setView("stats");
                }}
                className={`flex min-h-[48px] w-full items-center gap-5 px-5 text-[14.5px] font-medium transition-colors cursor-pointer ${
                  view === "stats"
                    ? "bg-[#192027] text-[#3B9AE8]"
                    : "text-[#E5E7EB] hover:bg-white/[0.05]"
                }`}
              >
                <AnkiStatsIcon className="h-[21px] w-[21px] shrink-0" />
                <span>Statistics</span>
              </button>

              <div className="my-2 mx-4 border-t border-white/[0.16]" />

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setView("settings");
                }}
                className={`flex min-h-[48px] w-full items-center gap-5 px-5 text-[14.5px] font-medium transition-colors cursor-pointer ${
                  view === "settings"
                    ? "bg-[#192027] text-[#3B9AE8]"
                    : "text-[#E5E7EB] hover:bg-white/[0.05]"
                }`}
              >
                <AnkiGearIcon className="h-[21px] w-[21px] shrink-0" />
                <span>Settings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setHelpModalOpen(true);
                }}
                className="flex min-h-[48px] w-full items-center gap-5 px-5 text-[14.5px] font-medium text-[#E5E7EB] hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                <AnkiHelpIcon className="h-[21px] w-[21px] shrink-0" />
                <span>Help</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setSupportModalOpen(true);
                }}
                className="flex min-h-[48px] w-full items-center gap-5 px-5 text-[14.5px] font-medium text-[#E5E7EB] hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                <AnkiSupportIcon className="h-[21px] w-[21px] shrink-0" />
                <span>Support AnkiDroid</span>
              </button>

              <div className="mt-auto pt-2 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onBackToTango();
                  }}
                  className="flex min-h-[42px] w-full items-center gap-5 px-5 text-[13px] font-medium text-[#7B828D] hover:bg-white/[0.05] hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span>Back to Tango</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onBackHome();
                  }}
                  className="flex min-h-[42px] w-full items-center gap-5 px-5 text-[13px] font-medium text-[#7B828D] hover:bg-white/[0.05] hover:text-white transition-colors cursor-pointer"
                >
                  <Home className="h-4 w-4 shrink-0" />
                  <span>Main Studio Home</span>
                </button>
              </div>
            </nav>
          </aside>
        </div>
      )}

      {/* ====================================================================
          DECK CONTEXT ACTIONS DIALOG (Long-press) — Exact match to photo
         ==================================================================== */}
      {deckContextTarget && (
        <div
          onClick={() => setDeckContextTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Options for ${deckContextTarget.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-9"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[320px] rounded-[28px] bg-[#181A1D] pt-6 pb-4 shadow-2xl overflow-hidden"
          >
            <h2 className="px-6 pb-3 text-[22px] font-normal tracking-[-0.01em] text-[#F3F4F6] truncate">
              {deckContextTarget.name}
            </h2>

            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => {
                  const deckId = deckContextTarget.id;
                  setDeckContextTarget(null);
                  setEditingNoteId(null);
                  setEditingCardId(null);
                  setNoteEditorDeckId(deckId);
                  setNoteEditorOpen(true);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Add
              </button>

              <button
                type="button"
                onClick={() => {
                  const deckId = deckContextTarget.id;
                  setDeckContextTarget(null);
                  setBrowserInitialDeck(deckId);
                  setView("browser");
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Browse cards
              </button>

              <button
                type="button"
                onClick={() => {
                  setRenameDeckModalTarget(deckContextTarget);
                  setRenameDeckInput(deckContextTarget.name);
                  setDeckContextTarget(null);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Rename deck
              </button>

              <button
                type="button"
                onClick={() => {
                  setNewDeckName(`${deckContextTarget.name}::`);
                  setDeckContextTarget(null);
                  setCreateDeckModalOpen(true);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Create subdeck
              </button>

              <button
                type="button"
                onClick={() => {
                  const id = deckContextTarget.id;
                  setDeckContextTarget(null);
                  setDeckOptionsTargetId(id);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Deck options
              </button>

              <button
                type="button"
                onClick={() => {
                  setDetailsDeckId(deckContextTarget.id);
                  setDeckContextTarget(null);
                  setCustomStudyModalOpen(true);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Custom study
              </button>

              <button
                type="button"
                onClick={() => {
                  setExportDeckTarget(deckContextTarget);
                  setDeckContextTarget(null);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Export deck
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = deckContextTarget;
                  const alreadyPinned = (store.pinnedDeckIds || []).includes(
                    target.id
                  );
                  setStore((prev) => {
                    const current = prev.pinnedDeckIds || [];
                    const nextPinned = alreadyPinned
                      ? current.filter((id) => id !== target.id)
                      : [...current, target.id];
                    return {
                      ...prev,
                      activeDeckId: target.id,
                      pinnedDeckIds: nextPinned,
                    };
                  });
                  setDeckContextTarget(null);
                  showToast(
                    alreadyPinned
                      ? `Removed shortcut for "${target.name}"`
                      : `Pinned shortcut for "${target.name}"`
                  );
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                {(store.pinnedDeckIds || []).includes(deckContextTarget.id)
                  ? "Remove shortcut"
                  : "Create shortcut"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditDescModalTarget(deckContextTarget);
                  setEditDescInput(deckContextTarget.description || "");
                  setDeckContextTarget(null);
                }}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Edit description
              </button>

              <button
                type="button"
                onClick={() => handleDeleteDeck(deckContextTarget)}
                className="w-full px-6 py-3 text-left text-[15.5px] font-normal text-[#E5E7EB] hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors cursor-pointer"
              >
                Delete deck
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Deck Modal */}
      {renameDeckModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = renameDeckInput.trim();
              if (!clean) return;
              setStore((prev) => ({
                ...prev,
                deckOverrides: {
                  ...prev.deckOverrides,
                  [renameDeckModalTarget.id]: {
                    ...(prev.deckOverrides[renameDeckModalTarget.id] || {}),
                    name: clean,
                  },
                },
              }));
              setRenameDeckModalTarget(null);
              showToast(`Renamed to "${clean}"`);
            }}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#12151B] p-5 space-y-4"
          >
            <h2 className="text-lg font-semibold text-white">Rename Deck</h2>
            <input
              type="text"
              required
              autoFocus
              value={renameDeckInput}
              onChange={(e) => setRenameDeckInput(e.target.value)}
              placeholder="Parent::Subdeck"
              className="w-full rounded-xl border border-white/15 bg-[#1A1E26] px-3.5 py-2.5 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameDeckModalTarget(null)}
                className="px-4 py-2 text-sm text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Rename
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Deck Description Modal */}
      {editDescModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const cleanDesc = editDescInput.trim();
              setStore((prev) => ({
                ...prev,
                deckOverrides: {
                  ...prev.deckOverrides,
                  [editDescModalTarget.id]: {
                    ...(prev.deckOverrides[editDescModalTarget.id] || {}),
                    description: cleanDesc,
                  },
                },
              }));
              setEditDescModalTarget(null);
              showToast(`Updated description for "${editDescModalTarget.name}"`);
            }}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#181A1D] p-5 space-y-4"
          >
            <h2 className="text-lg font-medium text-white">
              Edit description
            </h2>
            <textarea
              rows={4}
              autoFocus
              value={editDescInput}
              onChange={(e) => setEditDescInput(e.target.value)}
              placeholder="Enter deck description or study notes..."
              className="w-full rounded-xl border border-white/15 bg-[#111317] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-[#4BA3E3] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditDescModalTarget(null)}
                className="px-4 py-2 text-sm text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#4BA5EB] px-5 py-2 text-sm font-medium text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Note Editor Modal (Full Note Types, Cloze, Formatting, Templates & Media) */}
      {(noteEditorOpen || templateEditorNoteTypeId) && (
        <AnkiNoteEditorModal
          decks={decks}
          noteTypes={store.noteTypes}
          mediaLibrary={store.mediaLibrary}
          initialDeckId={noteEditorDeckId}
          initialNoteTypeId={templateEditorNoteTypeId || undefined}
          initialTemplatesOpen={Boolean(templateEditorNoteTypeId)}
          editingNote={templateEditorNoteTypeId ? null : editingNote}
          editingCard={templateEditorNoteTypeId ? null : editingCard}
          onSaveNewNote={(params) => {
            const { nextStore, generatedCards } = addNoteAndGenerateCards(
              store,
              params
            );
            setStore(nextStore);
            showToast(`Saved note (${generatedCards.length} card(s) created)`);
          }}
          onUpdateNote={(nid, patch) => {
            setStore((prev) => updateNoteAndRegenerateCards(prev, nid, patch));
            showToast("Updated note and card templates");
          }}
          onUpdateBuiltInCard={(card, patch) => {
            setStore((prev) => updateBuiltInCardFromFields(prev, card, patch));
            showToast("Saved card changes");
          }}
          onAddMediaItem={(item) =>
            setStore((prev) => ({
              ...prev,
              mediaLibrary: [item, ...prev.mediaLibrary],
            }))
          }
          onUpdateNoteType={(updated: AnkiNoteType) => {
            setStore((prev) => ({
              ...prev,
              noteTypes: prev.noteTypes.map((m) =>
                m.id === updated.id ? updated : m
              ),
            }));
            showToast(`Updated templates for ${updated.name}`);
          }}
          onOpenNoteTypeManager={() => {
            setNoteEditorOpen(false);
            setTemplateEditorNoteTypeId(null);
            setNoteTypeManagerOpen(true);
          }}
          onClose={() => {
            setNoteEditorOpen(false);
            setTemplateEditorNoteTypeId(null);
            setEditingNoteId(null);
            setEditingCardId(null);
          }}
        />
      )}

      {/* Manage Note Types & Fields Modal */}
      {noteTypeManagerOpen && (
        <AnkiNoteTypeManagerModal
          noteTypes={store.noteTypes}
          noteCountByType={noteCountByType}
          onAddNoteType={(created) =>
            setStore((prev) => ({
              ...prev,
              noteTypes: [...prev.noteTypes, created],
            }))
          }
          onUpdateNoteType={(updated) =>
            setStore((prev) => ({
              ...prev,
              noteTypes: prev.noteTypes.map((m) =>
                m.id === updated.id ? updated : m
              ),
            }))
          }
          onDeleteNoteType={(noteTypeId) =>
            setStore((prev) => ({
              ...prev,
              noteTypes: prev.noteTypes.filter((m) => m.id !== noteTypeId),
            }))
          }
          onOpenCardTypesEditor={(noteTypeId) => {
            setTemplateEditorNoteTypeId(noteTypeId);
          }}
          onClose={() => setNoteTypeManagerOpen(false)}
        />
      )}

      {/* Export Deck Dialog (.apkg Package or .tsv Plain Text) */}
      {exportDeckTarget && (
        <div
          onClick={() => setExportDeckTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-medium text-white truncate pr-2">
                Export {exportDeckTarget.name}
              </h2>
              <button
                type="button"
                onClick={() => setExportDeckTarget(null)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = exportDeckTarget;
                  setExportDeckTarget(null);
                  void handleExportDeckApkg(target);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-[#4FA3E3]/35 bg-[#13202E] px-4 py-3 text-left hover:bg-[#1A2D40] cursor-pointer"
              >
                <Package className="h-5 w-5 shrink-0 text-[#4FA3E3]" />
                <div>
                  <div className="text-sm font-medium text-white">
                    Anki Deck Package (.apkg)
                  </div>
                  <div className="text-[11px] text-[#9AA0A6]">
                    Includes notes, templates, CSS &amp; media
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = exportDeckTarget;
                  setExportDeckTarget(null);
                  handleExportDeckTsv(target);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#16181C] px-4 py-3 text-left hover:bg-white/[0.06] cursor-pointer"
              >
                <Download className="h-5 w-5 shrink-0 text-[#57B864]" />
                <div>
                  <div className="text-sm font-medium text-white">
                    Plain Text (.tsv)
                  </div>
                  <div className="text-[11px] text-[#9AA0A6]">
                    Tab-separated card text for spreadsheets
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deck Options Modal (FSRS / SM-2 / Limits / Steps / Burying) */}
      {deckOptionsTarget && (
        <AnkiDeckOptionsModal
          deck={deckOptionsTarget}
          allDecks={decks}
          presets={store.presets}
          activePreset={getDeckPreset(store, deckOptionsTarget)}
          deckOverrideNewPerDay={
            store.deckOverrides[deckOptionsTarget.id]?.newPerDay
          }
          deckOverrideReviewsPerDay={
            store.deckOverrides[deckOptionsTarget.id]?.reviewsPerDay
          }
          todayNewLimit={store.todayNewLimitByDeck?.[deckOptionsTarget.id]}
          todayReviewLimit={
            store.todayReviewLimitByDeck?.[deckOptionsTarget.id]
          }
          onSaveDeckConfig={({
            deckId,
            deckName,
            presetId,
            presetPatch,
            deckNewPerDay,
            deckReviewsPerDay,
            todayNewPerDay,
            todayReviewsPerDay,
            applyToSubdecks,
          }) => {
            setStore((prev) => {
              const nextOverrides = { ...prev.deckOverrides };
              const curOv = { ...(nextOverrides[deckId] || {}) };
              curOv.presetId = presetId;
              if (deckName && deckName !== deckOptionsTarget.name) {
                curOv.name = deckName;
              }
              if (deckNewPerDay === null) {
                delete curOv.newPerDay;
              } else {
                curOv.newPerDay = deckNewPerDay;
              }
              if (deckReviewsPerDay === null) {
                delete curOv.reviewsPerDay;
              } else {
                curOv.reviewsPerDay = deckReviewsPerDay;
              }
              nextOverrides[deckId] = curOv;

              if (applyToSubdecks) {
                const prefix = `${deckName || deckOptionsTarget.name}::`;
                for (const d of decks) {
                  if (d.name.startsWith(prefix)) {
                    nextOverrides[d.id] = {
                      ...(nextOverrides[d.id] || {}),
                      presetId,
                    };
                  }
                }
              }

              const nextTodayNew = { ...(prev.todayNewLimitByDeck || {}) };
              if (todayNewPerDay === null) {
                delete nextTodayNew[deckId];
              } else {
                nextTodayNew[deckId] = todayNewPerDay;
              }

              const nextTodayReview = {
                ...(prev.todayReviewLimitByDeck || {}),
              };
              if (todayReviewsPerDay === null) {
                delete nextTodayReview[deckId];
              } else {
                nextTodayReview[deckId] = todayReviewsPerDay;
              }

              const hasPreset = prev.presets.some(
                (p) => p.id === presetPatch.id
              );
              const nextPresets = hasPreset
                ? prev.presets.map((p) =>
                    p.id === presetPatch.id ? presetPatch : p
                  )
                : [...prev.presets, presetPatch];

              return {
                ...prev,
                deckOverrides: nextOverrides,
                todayNewLimitByDeck: nextTodayNew,
                todayReviewLimitByDeck: nextTodayReview,
                presets: nextPresets,
              };
            });
            showToast(
              applyToSubdecks
                ? `Saved options & applied "${presetPatch.name}" to subdecks`
                : `Saved "${presetPatch.name}" options`
            );
          }}
          onCreatePreset={(created, assignToDeckId) => {
            setStore((prev) => ({
              ...prev,
              presets: [...prev.presets, created],
              deckOverrides: {
                ...prev.deckOverrides,
                [assignToDeckId]: {
                  ...(prev.deckOverrides[assignToDeckId] || {}),
                  presetId: created.id,
                },
              },
            }));
            showToast(`Preset "${created.name}" created`);
          }}
          onDeletePreset={(presetId) => {
            setStore((prev) => {
              const fallbackId =
                prev.presets.find((p) => p.id !== presetId)?.id ||
                "preset-default";
              const nextOverrides = { ...prev.deckOverrides };
              for (const [did, ov] of Object.entries(nextOverrides)) {
                if (ov?.presetId === presetId) {
                  nextOverrides[did] = { ...ov, presetId: fallbackId };
                }
              }
              return {
                ...prev,
                presets: prev.presets.filter((p) => p.id !== presetId),
                deckOverrides: nextOverrides,
              };
            });
            showToast("Deleted preset");
          }}
          onResetDeckProgress={(deckId) => {
            const cards = getDeckCards(store, deckId);
            setStore((prev) => {
              const nextProgress = { ...prev.progressByCardId };
              for (const c of cards) delete nextProgress[c.id];
              return {
                ...prev,
                progressByCardId: nextProgress,
                dailyStats: {
                  ...prev.dailyStats,
                  newStudiedByDeck: {
                    ...prev.dailyStats.newStudiedByDeck,
                    [deckId]: 0,
                  },
                  reviewStudiedByDeck: {
                    ...prev.dailyStats.reviewStudiedByDeck,
                    [deckId]: 0,
                  },
                },
              };
            });
            showToast("Reset deck progress");
          }}
          onRebuildFiltered={(deckId, query, limit) => {
            const d = decks.find((x) => x.id === deckId);
            if (!d) return;
            const effectiveQuery = query ?? d.filterQuery ?? "is:due";
            const effectiveLimit = limit ?? d.filterLimit ?? 40;
            const ids = buildFilteredDeckCards(
              store,
              effectiveQuery,
              effectiveLimit
            );
            setStore((prev) => ({
              ...prev,
              customDecks: prev.customDecks.map((cd) =>
                cd.id === deckId
                  ? {
                      ...cd,
                      filterQuery: effectiveQuery,
                      filterLimit: effectiveLimit,
                      filteredCardIds: ids,
                    }
                  : cd
              ),
            }));
            showToast(`Rebuilt filtered deck (${ids.length} cards)`);
          }}
          onEmptyFiltered={(deckId) => {
            setStore((prev) => ({
              ...prev,
              customDecks: prev.customDecks.map((cd) =>
                cd.id === deckId ? { ...cd, filteredCardIds: [] } : cd
              ),
            }));
            showToast("Emptied filtered deck cleanly");
          }}
          onClose={() => setDeckOptionsTargetId(null)}
        />
      )}

      {/* Create Deck Modal */}
      {createDeckModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={handleCreateDeckSubmit}
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-semibold text-white">Create Deck</h2>
            <div>
              <input
                type="text"
                required
                autoFocus
                value={newDeckName}
                onChange={(e) => setNewDeckName(e.target.value)}
                placeholder="e.g. JLPT::N4::Custom (use :: for sub-deck)"
                className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-3.5 py-2.5 text-sm text-white focus:border-[#4FA3E3] focus:outline-none"
              />
              <p className="mt-1.5 text-[11px] text-[#9AA0A6]">
                Tip: Use <code>Parent::Subdeck</code> to nest decks automatically.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateDeckModalOpen(false)}
                className="rounded-xl px-4 py-2 text-sm text-[#9AA0A6] hover:bg-white/[0.06] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5DB2EE] cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Filtered Deck Modal */}
      {filteredDeckModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={handleCreateFilteredDeck}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-semibold text-white">
              Create Filtered Deck
            </h2>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">
                Filtered Deck Name
              </label>
              <input
                type="text"
                required
                value={filteredName}
                onChange={(e) => setFilteredName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">
                Search Filter Query
              </label>
              <input
                type="text"
                required
                value={filteredQuery}
                onChange={(e) => setFilteredQuery(e.target.value)}
                placeholder='e.g. deck:"Core 2000" is:new'
                className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-3 py-2 text-sm text-white"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  "is:due",
                  "is:new",
                  "prop:lapses>=1",
                  'deck:"Core 2000" is:new',
                  "flag:1",
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setFilteredQuery(q)}
                    className="rounded-full border border-white/10 bg-[#1A1E26] px-2.5 py-1 text-[11px] text-[#4FA3E3] cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#E5E7EB]">Limit cards to</span>
              <input
                type="number"
                min={1}
                max={500}
                value={filteredLimit}
                onChange={(e) =>
                  setFilteredLimit(Math.max(1, Number(e.target.value) || 40))
                }
                className="w-24 rounded-xl border border-white/10 bg-[#1A1E26] px-3 py-1.5 text-right text-sm text-white tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFilteredDeckModalOpen(false)}
                className="px-4 py-2 text-sm text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Build
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom Study Modal (from Card Details Sliders button) */}
      {customStudyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Custom Study</h2>
              <button
                type="button"
                onClick={() => setCustomStudyModalOpen(false)}
                className="rounded-full p-1.5 text-[#9AA0A6] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setStore((prev) => ({
                  ...prev,
                  extraNewAllowedByDeck: {
                    ...prev.extraNewAllowedByDeck,
                    [detailsDeck.id]:
                      (prev.extraNewAllowedByDeck[detailsDeck.id] || 0) + 20,
                  },
                }));
                setCustomStudyModalOpen(false);
                showToast("Added +20 extra new cards for today");
              }}
              className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-sm font-medium text-white hover:bg-white/[0.08] cursor-pointer"
            >
              Increase today&apos;s new card limit (+20)
            </button>

            <button
              type="button"
              onClick={() => {
                setStore((prev) => ({
                  ...prev,
                  studyAheadByDeck: {
                    ...prev.studyAheadByDeck,
                    [detailsDeck.id]: true,
                  },
                }));
                setCustomStudyModalOpen(false);
                handleStartDeck(detailsDeck.id);
              }}
              className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-sm font-medium text-white hover:bg-white/[0.08] cursor-pointer"
            >
              Review ahead / Cram all cards
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomStudyModalOpen(false);
                setFilteredName(`${detailsDeck.name} · Cram`);
                setFilteredQuery(`deck:"${detailsDeck.name}"`);
                setFilteredDeckModalOpen(true);
              }}
              className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-sm font-medium text-[#57B864] hover:bg-white/[0.08] cursor-pointer"
            >
              Build Filtered Deck from {detailsDeck.name}
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomStudyModalOpen(false);
                setBrowserInitialDeck(detailsDeck.id);
                setView("browser");
              }}
              className="w-full rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-sm font-medium text-[#4FA3E3] hover:bg-white/[0.08] cursor-pointer"
            >
              Browse cards in this deck
            </button>
          </div>
        </div>
      )}

      {/* Deck Info Modal ("shared deck page") */}
      {deckInfoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {detailsDeck.name}
              </h2>
              <button
                type="button"
                onClick={() => setDeckInfoModalOpen(false)}
                className="rounded-full p-1.5 text-[#9AA0A6] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-[#D1D5DB] leading-relaxed">
              {detailsDeck.description}
            </p>
            <div className="rounded-xl bg-[#1A1E26] p-3.5 text-xs text-[#9AA0A6] space-y-1 tabular-nums">
              <div>Total cards: {detailsStats.totalCards}</div>
              <div>
                Scheduler:{" "}
                {getDeckPreset(store, detailsDeck).scheduler.toUpperCase()} (
                {Math.round(
                  getDeckPreset(store, detailsDeck).fsrsDesiredRetention * 100
                )}
                % retention)
              </div>
              <div>Daily new limit: {detailsDeck.newPerDay}</div>
              <div>Daily review limit: {detailsDeck.reviewsPerDay}</div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeckInfoModalOpen(false);
                  setBrowserInitialDeck(detailsDeck.id);
                  setView("browser");
                }}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-[#4FA3E3] hover:bg-white/[0.06] cursor-pointer"
              >
                Open in Card Browser
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeckInfoModalOpen(false);
                  handleStartDeck(detailsDeck.id);
                }}
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5DB2EE] cursor-pointer"
              >
                Study
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Card Info Modal (from Reviewer Overflow) */}
      {cardInfoOpen && currentCard && currentCardProgress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#12151B] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-[#4FA3E3]" />
                <h3 className="text-base font-semibold text-white">
                  Card Info
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCardInfoOpen(false)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1.5 text-sm text-[#D1D5DB] tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">Card ID</span>
                <span className="font-mono text-xs">{currentCard.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">Deck</span>
                <span>{studyDeck.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">State</span>
                <span className="uppercase text-[#4FA3E3]">
                  {currentCardProgress.state}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">Interval</span>
                <span>{currentCardProgress.intervalDays} day(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">Ease Factor</span>
                <span>{Math.round(currentCardProgress.ease * 100)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">FSRS Stability / Difficulty</span>
                <span>
                  {currentCardProgress.stability.toFixed(1)}d · D
                  {currentCardProgress.difficulty.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9AA0A6]">Reviews / Lapses</span>
                <span>
                  {currentCardProgress.reps} / {currentCardProgress.lapses}
                </span>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setCardInfoOpen(false)}
                className="rounded-xl bg-[#4FA3E3] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Get Shared Decks / Built-in Collection Modal */}
      {sharedPacksModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#12151B] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Shared &amp; Import Anki Decks
              </h2>
              <button
                type="button"
                onClick={() => setSharedPacksModalOpen(false)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[#9AA0A6]">
              Import official Anki plain-text/TSV/CSV exports or paste sample cards
              directly—supports Cloze, sub-decks (::), and tags.
            </p>
            <div className="space-y-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  setSharedPacksModalOpen(false);
                  apkgOrTextInputRef.current?.click();
                }}
                className="w-full flex items-center justify-between rounded-xl border border-[#4FA3E3]/40 bg-[#13202E] px-4 py-3 text-left text-white hover:bg-[#192A3D] cursor-pointer"
              >
                <span>Import Official Anki Package (.apkg / .colpkg / .txt / .json)</span>
                <span className="text-xs font-semibold text-[#4FA3E3]">.apkg</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSharedPacksModalOpen(false);
                  setPasteImportOpen(true);
                }}
                className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <span>Paste Anki Sample / Plain-Text Deck</span>
                <span className="text-xs text-[#4FA3E3]">TSV / CSV</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSharedPacksModalOpen(false);
                  handleSync();
                }}
                className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <span>Sync Dokkai &amp; Choukai to Dictionary Deck</span>
                <span className="text-xs text-[#4FA3E3]">
                  +{pendingSyncCount} ready
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSharedPacksModalOpen(false);
                  setNoteTypeManagerOpen(true);
                }}
                className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-[#1A1E26] px-4 py-3 text-left text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <span>Manage Note Types &amp; Card CSS</span>
                <span className="text-xs text-[#9AA0A6]">Templates</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paste / Quick Import Anki Sample Modal */}
      {pasteImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pasteImportText.trim()) return;
              setStore((prev) => {
                const res = importAnkiPlainTextIntoStore(
                  prev,
                  pasteImportText,
                  pasteImportDeckName.trim() || "Imported Deck"
                );
                showToast(
                  res.importedCards > 0
                    ? `Imported ${res.importedNotes} note(s) (${res.importedCards} card(s))`
                    : "No valid Anki rows parsed"
                );
                return res.nextStore;
              });
              setPasteImportText("");
              setPasteImportOpen(false);
            }}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#12151B] p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Import Anki Text / Sample Deck
              </h2>
              <button
                type="button"
                onClick={() => setPasteImportOpen(false)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">
                Target Deck (overridden by #deck: header if present)
              </label>
              <input
                type="text"
                value={pasteImportDeckName}
                onChange={(e) => setPasteImportDeckName(e.target.value)}
                placeholder="e.g. Custom::Sample"
                className="w-full rounded-xl border border-white/15 bg-[#1A1E26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">
                Paste Anki TSV / CSV / Plain Text (supports #separator:, #deck:, #notetype:, Cloze)
              </label>
              <textarea
                rows={7}
                required
                value={pasteImportText}
                onChange={(e) => setPasteImportText(e.target.value)}
                placeholder={
                  "#separator:tab\n#deck:Sample::Japanese\n食べる\tたべる\tto eat\n{{c1::東京}}は日本の首都です。\tTokyo"
                }
                className="w-full rounded-xl border border-white/15 bg-[#0A0D12] p-3 font-[var(--font-mono)] text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPasteImportOpen(false)}
                className="px-4 py-2 text-xs text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#5DB2EE] cursor-pointer"
              >
                Import Cards
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Help Modal */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                AnkiDroid Quick Guide
              </h2>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="rounded-full p-1.5 text-[#9AA0A6] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="space-y-2 text-sm text-[#D1D5DB] leading-relaxed">
              <li>
                <strong className="text-white">Tap any deck row:</strong> Starts
                studying the deck directly.
              </li>
              <li>
                <strong className="text-[#4FA3E3]">
                  Tap the New / Learning / Review numbers:
                </strong>{" "}
                Opens Card Details (limits, custom study, shared info).
              </li>
              <li>
                <strong className="text-white">Long-press / Row ⋮:</strong>{" "}
                Rename, Sub-deck (<code>::</code>), Export TSV, or Delete.
              </li>
              <li>
                <strong className="text-white">FSRS &amp; SM-2:</strong> Switch
                scheduler &amp; Desired Retention inside Deck Options (🔧).
              </li>
              <li>
                <strong className="text-white">Shortcuts:</strong> Space = Show
                Answer / Good · 1–4 = Rate · R = Audio · Z = Undo.
              </li>
            </ul>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {supportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Support AnkiDroid Studio
              </h2>
              <button
                type="button"
                onClick={() => setSupportModalOpen(false)}
                className="rounded-full p-1.5 text-[#9AA0A6] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-[#D1D5DB] leading-relaxed">
              Built with authentic AnkiDroid Note/Card separation, Cloze &amp;
              Reversed templates, sub-decks (<code>::</code>), Filtered Decks,
              Card Browser search syntax, FSRS-4.5 + SM-2 scheduling, and local
              snapshot backups.
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSupportModalOpen(false)}
                className="rounded-xl bg-[#4FA3E3] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Factory Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#E05252]/40 bg-[#12151B] p-5 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold text-white">
              Reset all Anki progress?
            </h2>
            <p className="text-sm text-[#D1D5DB]">
              This clears all review history, custom notes, and today&apos;s
              study stats. Your Dictionary deck stays intact.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-xl px-4 py-2 text-sm text-[#9AA0A6] hover:bg-white/[0.06] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const baseFresh = createDefaultAnkiStore();
                  baseFresh.settings = { ...DEFAULT_ANKI_SETTINGS };
                  const fresh =
                    syncPersonalDictionariesIntoAnki(baseFresh).nextStore;
                  void clearAllIdbMedia();
                  void clearAnkiStoreFromIdb();
                  setStore(fresh);
                  setUndoStack([]);
                  setRedoStack([]);
                  setConfirmResetOpen(false);
                  setView("decks");
                  showToast("All Anki progress reset");
                }}
                className="rounded-xl bg-[#E05252] px-4 py-2 text-sm font-semibold text-white hover:bg-[#EB6060] cursor-pointer"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Tags Modal (from Reviewer 3-dot Menu) */}
      {editTagsModalCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedTags = Array.from(
                new Set(
                  editTagsInput
                    .split(/[\s,]+/)
                    .map((t) => t.trim())
                    .filter(Boolean)
                )
              );
              setStore((prev) => {
                const curProg = getCardProgress(prev, editTagsModalCard.id);
                const nextNotes = editTagsModalCard.noteId
                  ? prev.customNotes.map((n) =>
                      n.id === editTagsModalCard.noteId
                        ? { ...n, tags: parsedTags }
                        : n
                    )
                  : prev.customNotes;
                const nextCards = prev.customCards.map((c) =>
                  c.id === editTagsModalCard.id ||
                  (editTagsModalCard.noteId &&
                    c.noteId === editTagsModalCard.noteId)
                    ? { ...c, tags: parsedTags }
                    : c
                );
                return {
                  ...prev,
                  customNotes: nextNotes,
                  customCards: nextCards,
                  progressByCardId: {
                    ...prev.progressByCardId,
                    [editTagsModalCard.id]: {
                      ...curProg,
                      tags: parsedTags,
                    },
                  },
                };
              });
              setEditTagsModalCard(null);
              showToast("Saved card tags");
            }}
            className="w-full max-w-sm rounded-[24px] bg-[#202124] p-5 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-medium text-white">Edit tags</h2>
            <input
              type="text"
              autoFocus
              value={editTagsInput}
              onChange={(e) => setEditTagsInput(e.target.value)}
              placeholder="e.g. jlpt-n4 verb core2000"
              className="w-full rounded-xl border border-white/15 bg-[#131417] px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] focus:border-[#4BA3E3] focus:outline-none"
            />
            <p className="text-xs text-[#9AA0A6]">
              Separate multiple tags with spaces or commas.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTagsModalCard(null)}
                className="px-4 py-2 text-sm text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#4BA5EB] px-5 py-2 text-sm font-medium text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reschedule Card Modal (from Reviewer 3-dot Menu) */}
      {rescheduleModalCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const days = Math.max(0, Number(rescheduleDaysInput) || 0);
              handleBulkUpdateCards([rescheduleModalCard.id], {
                type: "reschedule",
                days,
              });
              setRescheduleModalCard(null);
              showToast(
                days === 0
                  ? "Rescheduled card for today"
                  : `Set due date in ${days} day(s)`
              );
            }}
            className="w-full max-w-sm rounded-[24px] bg-[#202124] p-5 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-medium text-white">Set due date</h2>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1.5">
                Days from today (0 = today)
              </label>
              <input
                type="number"
                min={0}
                max={3650}
                autoFocus
                value={rescheduleDaysInput}
                onChange={(e) => setRescheduleDaysInput(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#131417] px-3.5 py-2.5 text-sm text-white focus:border-[#4BA3E3] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleModalCard(null)}
                className="px-4 py-2 text-sm text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#4BA5EB] px-5 py-2 text-sm font-medium text-white cursor-pointer"
              >
                OK
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#1D222B] px-4 py-2 text-xs font-medium text-white shadow-xl whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
