import {
  ArrowLeft,
  Ban,
  CalendarClock,
  Check,
  Download,
  Eye,
  EyeOff,
  Flag,
  FolderInput,
  MoreVertical,
  Plus,
  RotateCcw,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type {
  AnkiCard,
  AnkiCardProgress,
  AnkiDeckMeta,
  AnkiFlag,
  AnkiMediaItem,
  AnkiNoteType,
} from "../../types/anki";
import { ANKI_FLAG_META, buildEditableFieldsForCard } from "../../utils/ankiStorage";
import { playAnkiSoundFile } from "../../utils/ankiMediaIdb";
import {
  filterCardsByAnkiQuery,
  renderClozeText,
  renderMustacheTemplate,
  stripHtmlToText,
} from "../../utils/ankiTemplateEngine";
import { speakJapanese } from "../../utils/speech";
import { AnkiHtmlRenderer, extractSoundFilenames } from "./AnkiHtmlRenderer";

interface AnkiCardBrowserProps {
  decks: AnkiDeckMeta[];
  allCards: AnkiCard[];
  noteTypes?: AnkiNoteType[];
  mediaLibrary?: AnkiMediaItem[];
  initialDeckFilter: string;
  speechRate: number;
  getProgress: (cardId: string) => AnkiCardProgress;
  onBack: () => void;
  onOpenDrawer?: () => void;
  onOpenAddNote: (deckId: string) => void;
  onEditNote?: (noteId: string) => void;
  onEditCard?: (card: AnkiCard) => void;
  onCreateFilteredDeckFromQuery?: (query: string) => void;
  onFindAndReplace?: (
    cardIds: string[],
    findText: string,
    replaceText: string
  ) => void;
  onBulkUpdateCards: (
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
  ) => void;
}

type DisplayOrderKey = "added" | "sort" | "due" | "interval" | "cardtype";
type SortColumnDisplay = "sort" | "front" | "meaning";

/* Exact AnkiDroid stacked hamburger icon */
function AnkiBrowserHamburgerIcon({
  className = "h-6 w-6",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="4" y="5" width="16" height="2" rx="1" />
      <rect x="4" y="9" width="16" height="2" rx="1" />
      <rect x="4" y="13" width="16" height="2" rx="1" />
      <rect x="4" y="17" width="16" height="2" rx="1" />
    </svg>
  );
}

function formatYyyyMmDd(ts: number): string {
  const d = new Date(ts > 0 ? ts : Date.now());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function extractNumericSortIndex(card: AnkiCard): number | null {
  const idxStr = card.fields?.["Optimized-Voc-Index"];
  if (idxStr && /^\d+$/.test(idxStr.trim())) {
    return Number.parseInt(idxStr.trim(), 10);
  }
  const match = card.id.match(/^core2000-(\d+)$/);
  if (match) return Number.parseInt(match[1], 10);
  return null;
}

export function AnkiCardBrowser({
  decks,
  allCards,
  noteTypes = [],
  mediaLibrary = [],
  initialDeckFilter,
  speechRate,
  getProgress,
  onBack,
  onOpenDrawer,
  onOpenAddNote,
  onEditNote,
  onEditCard,
  onCreateFilteredDeckFromQuery,
  onFindAndReplace,
  onBulkUpdateCards,
}: AnkiCardBrowserProps) {
  const [deckFilter, setDeckFilter] = useState(initialDeckFilter || "all");
  const [deckDropdownOpen, setDeckDropdownOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [limit, setLimit] = useState(80);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Top-right 3-dot overflow menu & inline Flag submenu
  const [overflowMenuOpen, setOverflowMenuOpen] = useState(false);
  const [flagSubmenuOpen, setFlagSubmenuOpen] = useState(false);

  // Sorting & Options
  const [displayOrder, setDisplayOrder] = useState<DisplayOrderKey>("added");
  const [reverseOrder, setReverseOrder] = useState(false);
  const [sortColumnMode, setSortColumnMode] =
    useState<SortColumnDisplay>("sort");

  // Modals opened from 3-dot menu & multi-select toolbar
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [tagFilterModalOpen, setTagFilterModalOpen] = useState(false);
  const [optionsModalOpen, setOptionsModalOpen] = useState(false);
  const [findReplaceModalOpen, setFindReplaceModalOpen] = useState(false);
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");

  // Card preview carousel modal
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [previewBack, setPreviewBack] = useState(false);

  // Bulk Action Modals
  const [bulkDeckModal, setBulkDeckModal] = useState(false);
  const [bulkTagModal, setBulkTagModal] = useState(false);
  const [bulkReschedModal, setBulkReschedModal] = useState(false);
  const [bulkFlagModal, setBulkFlagModal] = useState(false);

  const [targetDeckId, setTargetDeckId] = useState(decks[0]?.id || "");
  const [tagInput, setTagInput] = useState("");
  const [rescheduleDays, setRescheduleDays] = useState(1);

  const rowLongPressRef = useRef<number | null>(null);
  const rowLongPressedRef = useRef(false);

  const nonFilteredDecks = useMemo(
    () => decks.filter((d) => !d.isFiltered),
    [decks]
  );

  const deckById = useMemo(() => {
    const map: Record<string, AnkiDeckMeta> = {};
    for (const d of decks) map[d.id] = d;
    return map;
  }, [decks]);

  // Unique tags across all cards in collection
  const allCollectionTags = useMemo(() => {
    const set = new Set<string>();
    for (const c of allCards) {
      for (const t of c.tags || []) {
        if (t) set.add(t);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allCards]);

  // Filter + Sort cards
  const filteredCards = useMemo(() => {
    let base = allCards;
    if (deckFilter !== "all") {
      const targetDeck = deckById[deckFilter];
      if (targetDeck) {
        const prefix = `${targetDeck.name}::`;
        base = allCards.filter((c) => {
          if (c.deckId === deckFilter) return true;
          const dName = deckById[c.deckId]?.name || "";
          return dName.startsWith(prefix);
        });
      }
    }
    const matched = filterCardsByAnkiQuery(
      base,
      searchQuery,
      getProgress,
      deckById
    );

    const sorted = [...matched];
    if (displayOrder === "sort") {
      sorted.sort((a, b) => {
        const na = extractNumericSortIndex(a);
        const nb = extractNumericSortIndex(b);
        if (na !== null && nb !== null) return na - nb;
        return stripHtmlToText(a.front).localeCompare(stripHtmlToText(b.front));
      });
    } else if (displayOrder === "due") {
      sorted.sort((a, b) => {
        const pa = getProgress(a.id);
        const pb = getProgress(b.id);
        return (pa.dueAt || Number.MAX_SAFE_INTEGER) - (pb.dueAt || Number.MAX_SAFE_INTEGER);
      });
    } else if (displayOrder === "interval") {
      sorted.sort(
        (a, b) => getProgress(a.id).intervalDays - getProgress(b.id).intervalDays
      );
    } else if (displayOrder === "cardtype") {
      sorted.sort((a, b) =>
        (a.templateName || "Recognition").localeCompare(
          b.templateName || "Recognition"
        )
      );
    }

    if (reverseOrder) {
      sorted.reverse();
    }
    return sorted;
  }, [
    allCards,
    deckFilter,
    deckById,
    searchQuery,
    getProgress,
    displayOrder,
    reverseOrder,
  ]);

  // Precompute New # order numbers cleanly across filtered list
  const newSeqByCardId = useMemo(() => {
    const map: Record<string, number> = {};
    let seq = 2007;
    for (const c of filteredCards) {
      const p = getProgress(c.id);
      if (p.state === "new") {
        map[c.id] = seq;
        seq += 1;
      }
    }
    return map;
  }, [filteredCards, getProgress]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visibleSlice = filteredCards.slice(0, limit);

  const toggleTokenInQuery = (token: string) => {
    setSearchQuery((prev) => {
      const lower = prev.toLowerCase();
      const tLower = token.toLowerCase();
      if (lower.includes(tLower)) {
        return prev
          .replace(new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "")
          .replace(/\s+/g, " ")
          .trim();
      }
      return `${prev} ${token}`.trim();
    });
    setLimit(80);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRowOpen = (card: AnkiCard) => {
    if (selectedIds.length > 0) {
      toggleSelect(card.id);
      return;
    }
    if (onEditCard) {
      onEditCard(card);
    } else if (card.noteId && onEditNote) {
      onEditNote(card.noteId);
    } else {
      const idx = filteredCards.findIndex((c) => c.id === card.id);
      setPreviewBack(false);
      setPreviewIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleExportSelectedTsv = () => {
    const target =
      selectedIds.length > 0
        ? filteredCards.filter((c) => selectedSet.has(c.id))
        : filteredCards.slice(0, 500);
    const lines = target.map((c) =>
      [
        c.front.replace(/\t|\n/g, " "),
        (c.reading || "").replace(/\t|\n/g, " "),
        c.meaning.replace(/\t|\n/g, " "),
        (c.urduMeaning || "").replace(/\t|\n/g, " "),
        (c.tags || []).join(" "),
      ].join("\t")
    );
    const blob = new Blob([lines.join("\n")], {
      type: "text/tab-separated-values;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "anki_cards_export.tsv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeDeckLabel =
    deckFilter === "all"
      ? "All decks"
      : deckById[deckFilter]?.name || "Core 2000";

  const previewCard =
    previewIndex !== null ? filteredCards[previewIndex] || null : null;

  const isMarkedActive = searchQuery.toLowerCase().includes("is:marked");
  const isSuspendedActive = searchQuery.toLowerCase().includes("is:suspended");

  return (
    <div className="flex-1 flex flex-col w-full min-h-screen bg-[#000000] text-[#F3F4F6]">
      {/* ====================================================================
          TOP BAR (Normal Mode OR Multi-Select Bulk Action Mode)
         ==================================================================== */}
      <header className="sticky top-0 z-20 bg-[#000000]">
        {selectedIds.length > 0 ? (
          <div className="flex h-[60px] items-center justify-between gap-2 px-1.5 border-b border-[#2D3035]">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                aria-label="Clear selection"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <ArrowLeft className="h-[22px] w-[22px]" />
              </button>
              <span className="text-[18px] font-medium text-white tabular-nums">
                {selectedIds.length}
              </span>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pr-1">
              <button
                type="button"
                onClick={() => setBulkDeckModal(true)}
                title="Change deck"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <FolderInput className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => setBulkTagModal(true)}
                title="Edit tags"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <Tag className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => setBulkFlagModal(true)}
                title="Set flag"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <Flag className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onBulkUpdateCards(selectedIds, { type: "suspend", suspend: true })
                }
                title="Suspend selected"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <Ban className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onBulkUpdateCards(selectedIds, { type: "suspend", suspend: false })
                }
                title="Unsuspend selected"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <Eye className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onBulkUpdateCards(selectedIds, { type: "bury", bury: true })
                }
                title="Bury selected"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <EyeOff className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => setBulkReschedModal(true)}
                title="Reschedule / Set due date"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <CalendarClock className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => onBulkUpdateCards(selectedIds, { type: "reset" })}
                title="Forget / Reset"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#E5E7EB] hover:bg-white/[0.08] cursor-pointer"
              >
                <RotateCcw className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateCards(selectedIds, { type: "delete" });
                  setSelectedIds([]);
                }}
                title="Delete custom"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#FCA5A5] hover:bg-white/[0.08] cursor-pointer"
              >
                <Trash2 className="h-[19px] w-[19px]" />
              </button>
            </div>
          </div>
        ) : searchOpen ? (
          <div className="flex h-[60px] items-center gap-2 px-1.5 border-b border-[#2D3035]">
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
            >
              <ArrowLeft className="h-[22px] w-[22px]" />
            </button>
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setLimit(80);
              }}
              placeholder="Search cards (is:due, is:marked, tag:...)..."
              className="flex-1 bg-transparent text-[16px] text-white placeholder-[#7B8088] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex h-[60px] w-full items-center justify-between px-1.5">
            {/* Left: Hamburger + Deck Dropdown */}
            <div className="relative flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (onOpenDrawer) onOpenDrawer();
                  else onBack();
                }}
                aria-label="Open menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <AnkiBrowserHamburgerIcon className="h-[22px] w-[22px]" />
              </button>

              <button
                type="button"
                onClick={() => setDeckDropdownOpen((v) => !v)}
                className="flex items-center gap-4 min-w-0 py-1 pr-2 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="truncate text-[18.5px] font-normal leading-tight text-white">
                    {activeDeckLabel}
                  </div>
                  <div className="text-[13px] font-normal leading-tight text-[#E5E7EB] tabular-nums">
                    {filteredCards.length} cards shown
                  </div>
                </div>
                <span aria-hidden="true" className="text-[10px] text-[#E5E7EB]">
                  ▼
                </span>
              </button>

              {deckDropdownOpen && (
                <>
                  <div
                    onClick={() => setDeckDropdownOpen(false)}
                    className="fixed inset-0 z-30"
                  />
                  <div className="absolute left-12 top-12 z-40 max-h-[65vh] w-[240px] overflow-y-auto rounded-[6px] bg-[#202124] py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.88)]">
                    <button
                      type="button"
                      onClick={() => {
                        setDeckFilter("all");
                        setDeckDropdownOpen(false);
                        setLimit(80);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[15px] hover:bg-white/[0.06] cursor-pointer ${
                        deckFilter === "all"
                          ? "text-[#4FA3E3] font-medium"
                          : "text-[#E8EAED]"
                      }`}
                    >
                      <span>All decks</span>
                      {deckFilter === "all" && <Check className="h-4 w-4" />}
                    </button>
                    {nonFilteredDecks.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setDeckFilter(d.id);
                          setDeckDropdownOpen(false);
                          setLimit(80);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[15px] hover:bg-white/[0.06] cursor-pointer ${
                          deckFilter === d.id
                            ? "text-[#4FA3E3] font-medium"
                            : "text-[#E8EAED]"
                        }`}
                      >
                        <span className="truncate">{d.name}</span>
                        {deckFilter === d.id && (
                          <Check className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Right: +  Search  ⋮ */}
            <div className="relative flex items-center">
              <button
                type="button"
                onClick={() =>
                  onOpenAddNote(
                    deckFilter === "all" ? decks[0]?.id || "" : deckFilter
                  )
                }
                aria-label="Add note"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <Plus className="h-[24px] w-[24px]" />
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search cards"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <Search className="h-[21px] w-[21px]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setFlagSubmenuOpen(false);
                  setOverflowMenuOpen((v) => !v);
                }}
                aria-label="Card browser options"
                className="flex h-11 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <MoreVertical className="h-[21px] w-[21px]" />
              </button>

              {/* Exact 10-Item AnkiDroid Card Browser 3-Dots Overflow Menu */}
              {overflowMenuOpen && (
                <>
                  <div
                    onClick={() => {
                      setOverflowMenuOpen(false);
                      setFlagSubmenuOpen(false);
                    }}
                    className="fixed inset-0 z-30"
                  />
                  <div className="absolute right-0 -top-0.5 z-40 w-[264px] rounded-[6px] bg-[#202124] py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.88)]">
                    {!flagSubmenuOpen ? (
                      <>
                        {/* 1. Change display order */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            setOrderModalOpen(true);
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Change display order
                        </button>

                        {/* 2. Filter marked */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            toggleTokenInQuery("is:marked");
                          }}
                          className={`flex w-full items-center justify-between px-6 py-[12px] text-left text-[15.5px] font-normal hover:bg-white/[0.06] cursor-pointer ${
                            isMarkedActive ? "text-[#4FA3E3]" : "text-[#E8EAED]"
                          }`}
                        >
                          <span>Filter marked</span>
                          {isMarkedActive && <Check className="h-4 w-4" />}
                        </button>

                        {/* 3. Filter suspended */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            toggleTokenInQuery("is:suspended");
                          }}
                          className={`flex w-full items-center justify-between px-6 py-[12px] text-left text-[15.5px] font-normal hover:bg-white/[0.06] cursor-pointer ${
                            isSuspendedActive
                              ? "text-[#4FA3E3]"
                              : "text-[#E8EAED]"
                          }`}
                        >
                          <span>Filter suspended</span>
                          {isSuspendedActive && <Check className="h-4 w-4" />}
                        </button>

                        {/* 4. Filter by tag */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            setTagFilterModalOpen(true);
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Filter by tag
                        </button>

                        {/* 5. Filter by flag ▶ */}
                        <button
                          type="button"
                          onClick={() => setFlagSubmenuOpen(true)}
                          className="flex w-full items-center justify-between px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          <span>Filter by flag</span>
                          <span
                            aria-hidden="true"
                            className="text-[11px] text-[#E8EAED]"
                          >
                            ▶
                          </span>
                        </button>

                        {/* 6. Preview */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            if (filteredCards.length > 0) {
                              setPreviewBack(false);
                              setPreviewIndex(0);
                            }
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Preview
                        </button>

                        {/* 7. Select all */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            setSelectedIds(visibleSlice.map((c) => c.id));
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Select all
                        </button>

                        {/* 8. Options */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            setOptionsModalOpen(true);
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Options
                        </button>

                        {/* 9. Create filtered deck */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            const deckTerm =
                              deckFilter !== "all" && deckById[deckFilter]
                                ? `deck:"${deckById[deckFilter].name}"`
                                : "";
                            const combined = `${deckTerm} ${searchQuery}`.trim() || "is:due";
                            if (onCreateFilteredDeckFromQuery) {
                              onCreateFilteredDeckFromQuery(combined);
                            }
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Create filtered deck
                        </button>

                        {/* 10. Find and replace */}
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            setFindReplaceModalOpen(true);
                          }}
                          className="w-full px-6 py-[12px] text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          Find and replace
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setFlagSubmenuOpen(false)}
                          className="flex w-full items-center gap-3 border-b border-white/10 px-5 py-2.5 text-left text-[14px] text-[#9AA0A6] hover:bg-white/[0.06] cursor-pointer"
                        >
                          <span>←</span>
                          <span>Filter by flag</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOverflowMenuOpen(false);
                            setFlagSubmenuOpen(false);
                            setSearchQuery((prev) =>
                              prev
                                .replace(/\bflag:\d+\b/gi, "")
                                .replace(/\s+/g, " ")
                                .trim()
                            );
                          }}
                          className="w-full px-6 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                        >
                          All flags
                        </button>
                        {([1, 2, 3, 4, 5, 6, 7] as AnkiFlag[]).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => {
                              setOverflowMenuOpen(false);
                              setFlagSubmenuOpen(false);
                              setSearchQuery((prev) => {
                                const cleaned = prev
                                  .replace(/\bflag:\d+\b/gi, "")
                                  .trim();
                                return `${cleaned} flag:${f}`.trim();
                              });
                            }}
                            className="flex w-full items-center gap-3 px-6 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                          >
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: ANKI_FLAG_META[f].color }}
                            />
                            <span>{ANKI_FLAG_META[f].name}</span>
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Active Search Query Indicator Strip (only when search has text) */}
        {searchQuery && !searchOpen && (
          <div className="flex items-center justify-between bg-[#14161A] px-3 py-1.5 text-xs text-[#9AA0A6]">
            <span className="truncate">Filter: {searchQuery}</span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-[#4FA3E3] hover:underline ml-2 shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* 4-Column Table Header Row (Sort Field | Card Type | Due | Deck) */}
        <div className="grid grid-cols-[20%_25%_29%_26%] items-center border-b border-[#383A40] bg-[#000000] px-2.5 py-2.5">
          <button
            type="button"
            onClick={() => {
              if (displayOrder === "sort") setReverseOrder((r) => !r);
              else {
                setDisplayOrder("sort");
                setReverseOrder(false);
              }
            }}
            className="text-left text-[15px] font-semibold text-white truncate cursor-pointer"
          >
            Sort Field
          </button>
          <button
            type="button"
            onClick={() => {
              if (displayOrder === "cardtype") setReverseOrder((r) => !r);
              else {
                setDisplayOrder("cardtype");
                setReverseOrder(false);
              }
            }}
            className="text-left text-[15px] font-semibold text-white truncate cursor-pointer"
          >
            Card Type
          </button>
          <button
            type="button"
            onClick={() => {
              if (displayOrder === "due") setReverseOrder((r) => !r);
              else {
                setDisplayOrder("due");
                setReverseOrder(false);
              }
            }}
            className="text-left text-[15px] font-semibold text-white truncate cursor-pointer"
          >
            Due
          </button>
          <span className="text-left text-[15px] font-semibold text-white truncate">
            Deck
          </span>
        </div>
      </header>

      {/* ====================================================================
          DENSE PURE-BLACK CARD TABLE ROWS
         ==================================================================== */}
      <main className="flex-1 bg-[#000000] pb-12">
        {visibleSlice.map((card, rowIdx) => {
          const p = getProgress(card.id);
          const isChecked = selectedSet.has(card.id);
          const flagInfo = ANKI_FLAG_META[p.flag || 0];

          const numericIdx = extractNumericSortIndex(card);
          const sortFieldText =
            sortColumnMode === "front"
              ? stripHtmlToText(card.front)
              : sortColumnMode === "meaning"
                ? stripHtmlToText(card.meaning)
                : numericIdx !== null
                  ? String(numericIdx)
                  : stripHtmlToText(card.front) || String(rowIdx + 1);

          const cardTypeText =
            card.templateName ||
            (card.deckId === "core-2000" ? "Recognition" : "Card 1");

          const dueText =
            p.state === "suspended"
              ? "Suspended"
              : p.state === "buried"
                ? "Buried"
                : p.state === "new"
                  ? `New #${newSeqByCardId[card.id] || rowIdx + 1}`
                  : formatYyyyMmDd(p.dueAt);

          const deckNameText = deckById[card.deckId]?.name || "Core 2000";

          return (
            <button
              key={card.id}
              type="button"
              style={{
                backgroundColor: isChecked
                  ? "rgba(79,163,227,0.18)"
                  : p.flag && p.flag > 0
                    ? flagInfo.bg
                    : undefined,
              }}
              onPointerDown={() => {
                rowLongPressedRef.current = false;
                if (rowLongPressRef.current) {
                  window.clearTimeout(rowLongPressRef.current);
                }
                rowLongPressRef.current = window.setTimeout(() => {
                  rowLongPressedRef.current = true;
                  toggleSelect(card.id);
                }, 460);
              }}
              onPointerUp={() => {
                if (rowLongPressRef.current) {
                  window.clearTimeout(rowLongPressRef.current);
                }
              }}
              onPointerLeave={() => {
                if (rowLongPressRef.current) {
                  window.clearTimeout(rowLongPressRef.current);
                }
              }}
              onPointerCancel={() => {
                if (rowLongPressRef.current) {
                  window.clearTimeout(rowLongPressRef.current);
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleSelect(card.id);
              }}
              onClick={() => {
                if (rowLongPressedRef.current) {
                  rowLongPressedRef.current = false;
                  return;
                }
                handleRowOpen(card);
              }}
              className="grid w-full grid-cols-[20%_25%_29%_26%] items-center border-b border-[#383A40] px-2.5 py-[6.5px] text-left text-[15px] leading-[1.35] text-[#F3F4F6] hover:bg-white/[0.04] active:bg-white/[0.08] cursor-pointer"
            >
              <span className="truncate pr-1.5 tabular-nums">
                {sortFieldText}
              </span>
              <span className="truncate pr-1.5">{cardTypeText}</span>
              <span
                className={`truncate pr-1.5 tabular-nums ${
                  p.state === "suspended"
                    ? "text-[#FCA5A5]"
                    : p.state === "buried"
                      ? "text-[#FCD34D]"
                      : ""
                }`}
              >
                {dueText}
              </span>
              <span className="truncate">{deckNameText}</span>
            </button>
          );
        })}

        {filteredCards.length > limit && (
          <div className="py-5 text-center">
            <button
              type="button"
              onClick={() => setLimit((l) => l + 100)}
              className="rounded-full bg-[#1C1F24] px-5 py-2 text-sm text-[#4FA3E3] hover:bg-[#252930] cursor-pointer"
            >
              Show more ({filteredCards.length - limit} remaining)
            </button>
          </div>
        )}

        {filteredCards.length === 0 && (
          <div className="py-16 text-center text-sm text-[#9AA0A6]">
            No cards match your filter.
          </div>
        )}
      </main>

      {/* ====================================================================
          MODALS FOR 3-DOT MENU & MULTI-SELECT ACTIONS
         ==================================================================== */}

      {/* Change display order Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs rounded-[24px] bg-[#202124] p-6 space-y-3 shadow-2xl">
            <h3 className="text-[19px] font-normal text-white pb-1">
              Change display order
            </h3>
            {(
              [
                ["added", "No sorting (fast)"],
                ["sort", "By sort field"],
                ["due", "By due time"],
                ["interval", "By interval"],
                ["cardtype", "By card type"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setDisplayOrder(key);
                  setOrderModalOpen(false);
                }}
                className="flex w-full items-center gap-3 py-2 text-left text-[15px] text-[#E8EAED] cursor-pointer"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    displayOrder === key
                      ? "border-[#4FA3E3]"
                      : "border-[#9AA0A6]"
                  }`}
                >
                  {displayOrder === key && (
                    <span className="h-2 w-2 rounded-full bg-[#4FA3E3]" />
                  )}
                </span>
                <span>{label}</span>
              </button>
            ))}
            <label className="flex items-center justify-between pt-2 border-t border-white/10 text-[14.5px] text-[#E8EAED] cursor-pointer">
              <span>Reverse order</span>
              <input
                type="checkbox"
                checked={reverseOrder}
                onChange={(e) => setReverseOrder(e.target.checked)}
                className="h-4 w-4 accent-[#4FA3E3]"
              />
            </label>
          </div>
        </div>
      )}

      {/* Filter by tag Modal */}
      {tagFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs rounded-[24px] bg-[#202124] p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-normal text-white">
                Filter by tag
              </h3>
              <button
                type="button"
                onClick={() => setTagFilterModalOpen(false)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {allCollectionTags.length === 0 ? (
              <p className="text-sm text-[#9AA0A6]">
                No tags assigned to cards yet.
              </p>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-1">
                {allCollectionTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      toggleTokenInQuery(`tag:${t}`);
                      setTagFilterModalOpen(false);
                    }}
                    className="w-full rounded-lg px-3 py-2 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                  >
                    #{t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Options Modal */}
      {optionsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl">
            <h3 className="text-[19px] font-normal text-white">
              Browser options
            </h3>
            <div className="space-y-2">
              <div className="text-xs text-[#9AA0A6]">
                First column displays
              </div>
              {(
                [
                  ["sort", "Sort Field (Index / Front)"],
                  ["front", "Question (Front)"],
                  ["meaning", "Answer (Meaning)"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSortColumnMode(mode)}
                  className="flex w-full items-center gap-3 py-1.5 text-left text-[15px] text-[#E8EAED] cursor-pointer"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      sortColumnMode === mode
                        ? "border-[#4FA3E3]"
                        : "border-[#9AA0A6]"
                    }`}
                  >
                    {sortColumnMode === mode && (
                      <span className="h-2 w-2 rounded-full bg-[#4FA3E3]" />
                    )}
                  </span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setOptionsModalOpen(false);
                  handleExportSelectedTsv();
                }}
                className="inline-flex items-center gap-1.5 text-[14px] text-[#4FA3E3] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Export TSV</span>
              </button>
              <button
                type="button"
                onClick={() => setOptionsModalOpen(false)}
                className="text-[14px] font-medium text-[#4FA3E3] cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Find and replace Modal */}
      {findReplaceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!findText) return;
              const targetIds =
                selectedIds.length > 0
                  ? selectedIds
                  : filteredCards.slice(0, 200).map((c) => c.id);
              if (onFindAndReplace) {
                onFindAndReplace(targetIds, findText, replaceText);
              }
              setFindReplaceModalOpen(false);
              setFindText("");
              setReplaceText("");
            }}
            className="w-full max-w-sm rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-[19px] font-normal text-white">
              Find and replace
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#9AA0A6] mb-1">
                  Find
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  className="w-full border-b-2 border-[#4FA3E3] bg-transparent py-1.5 text-[15px] text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9AA0A6] mb-1">
                  Replace with
                </label>
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  className="w-full border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1.5 text-[15px] text-white focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFindReplaceModalOpen(false)}
                className="px-3 py-1.5 text-[14px] text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-[14px] font-medium text-[#4FA3E3] cursor-pointer"
              >
                Replace
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Card Preview Modal (from 3-dots Preview) */}
      {previewCard && previewIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#11151C] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#9AA0A6]">
                {deckById[previewCard.deckId]?.name || "Deck"} ·{" "}
                {previewIndex + 1} / {filteredCards.length}
              </span>
              <button
                type="button"
                onClick={() => setPreviewIndex(null)}
                className="rounded-full p-1 text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-[180px] max-h-[60vh] overflow-y-auto rounded-xl bg-[#000000] p-4 flex flex-col items-center justify-center text-center">
              {(() => {
                const nt =
                  noteTypes.find((m) => m.id === previewCard.noteTypeId) ||
                  (previewCard.deckId === "core-2000"
                    ? noteTypes.find((m) => m.id === "model-core2000")
                    : undefined);
                const tpl =
                  nt?.templates.find((t) => t.id === previewCard.templateId) ||
                  nt?.templates[0];
                if (nt && tpl && (previewCard.noteTypeId || nt.customized)) {
                  const fieldsMap =
                    previewCard.fields ||
                    buildEditableFieldsForCard(previewCard, nt);
                  const qHtml =
                    nt.kind === "cloze"
                      ? renderClozeText(
                          fieldsMap.Text || previewCard.front,
                          previewCard.clozeOrdinal || 1,
                          false
                        )
                      : renderMustacheTemplate(tpl.qfmt, fieldsMap, {
                          deckName: deckById[previewCard.deckId]?.name || "",
                          tags: previewCard.tags,
                        });
                  const aHtml =
                    nt.kind === "cloze"
                      ? renderClozeText(
                          fieldsMap.Text || previewCard.front,
                          previewCard.clozeOrdinal || 1,
                          true
                        ) +
                        (fieldsMap["Back Extra"]
                          ? `<br/>${fieldsMap["Back Extra"]}`
                          : "")
                      : renderMustacheTemplate(tpl.afmt, fieldsMap, {
                          deckName: deckById[previewCard.deckId]?.name || "",
                          tags: previewCard.tags,
                          frontSide: qHtml,
                        });
                  return (
                    <AnkiHtmlRenderer
                      html={previewBack ? aHtml : qHtml}
                      css={nt.css}
                      mediaLibrary={mediaLibrary}
                      onFallbackSpeak={() =>
                        speakJapanese(stripHtmlToText(previewCard.front), speechRate)
                      }
                      className="w-full"
                    />
                  );
                }
                return (
                  <div className="space-y-2 py-2">
                    <h3 className="font-[var(--font-jp)] text-3xl font-normal text-white">
                      {stripHtmlToText(previewCard.front)}
                    </h3>
                    {previewBack && (
                      <>
                        {previewCard.reading && (
                          <p className="text-sm text-[#4FA3E3]">
                            {previewCard.reading}
                          </p>
                        )}
                        <p className="text-base text-[#E5E7EB] pt-2">
                          {stripHtmlToText(previewCard.meaning)}
                        </p>
                      </>
                    )}
                  </div>
                );
              })()}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={previewIndex <= 0}
                  onClick={() => {
                    setPreviewBack(false);
                    setPreviewIndex((i) => Math.max(0, (i ?? 0) - 1));
                  }}
                  className="rounded-xl bg-[#1D2129] px-3 py-2 text-xs text-white disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={previewIndex >= filteredCards.length - 1}
                  onClick={() => {
                    setPreviewBack(false);
                    setPreviewIndex((i) =>
                      Math.min(filteredCards.length - 1, (i ?? 0) + 1)
                    );
                  }}
                  className="rounded-xl bg-[#1D2129] px-3 py-2 text-xs text-white disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const sounds = extractSoundFilenames(
                      Object.values(previewCard.fields || {}).join(" ") +
                        " " +
                        previewCard.front +
                        " " +
                        previewCard.meaning
                    );
                    if (sounds.length > 0) {
                      const ok = await playAnkiSoundFile(sounds[0], mediaLibrary);
                      if (ok) return;
                    }
                    speakJapanese(stripHtmlToText(previewCard.front), speechRate);
                  }}
                  className="rounded-xl bg-[#1D2129] px-3 py-2 text-xs text-[#4FA3E3] cursor-pointer"
                >
                  Audio
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBack((v) => !v)}
                className="rounded-xl bg-[#4FA3E3] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {previewBack ? "Front" : "Show Answer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Change Deck Modal */}
      {bulkDeckModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#11151C] p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">
              Move {selectedIds.length} card(s) to Deck
            </h3>
            <select
              value={targetDeckId}
              onChange={(e) => setTargetDeckId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#181D26] px-3 py-2 text-sm text-white"
            >
              {nonFilteredDecks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBulkDeckModal(false)}
                className="px-4 py-2 text-xs text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateCards(selectedIds, {
                    type: "change-deck",
                    deckId: targetDeckId,
                  });
                  setBulkDeckModal(false);
                }}
                className="rounded-xl bg-[#4FA3E3] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Tag Modal */}
      {bulkTagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#11151C] p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">
              Edit Tags ({selectedIds.length} cards)
            </h3>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Enter tag name..."
              className="w-full rounded-xl border border-white/15 bg-[#181D26] px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBulkTagModal(false)}
                className="px-3 py-2 text-xs text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tagInput.trim()) {
                    onBulkUpdateCards(selectedIds, {
                      type: "remove-tag",
                      tag: tagInput.trim(),
                    });
                  }
                  setBulkTagModal(false);
                }}
                className="rounded-xl border border-[#E05252]/40 px-3 py-2 text-xs text-[#FCA5A5] cursor-pointer"
              >
                Remove Tag
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tagInput.trim()) {
                    onBulkUpdateCards(selectedIds, {
                      type: "add-tag",
                      tag: tagInput.trim(),
                    });
                  }
                  setBulkTagModal(false);
                }}
                className="rounded-xl bg-[#4FA3E3] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Add Tag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Reschedule Modal */}
      {bulkReschedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#11151C] p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">
              Set Due Date ({selectedIds.length} cards)
            </h3>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">
                Due in X days (0 = due today)
              </label>
              <input
                type="number"
                min={0}
                max={3650}
                value={rescheduleDays}
                onChange={(e) =>
                  setRescheduleDays(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-white/15 bg-[#181D26] px-3 py-2 text-sm text-white tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBulkReschedModal(false)}
                className="px-4 py-2 text-xs text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateCards(selectedIds, {
                    type: "reschedule",
                    days: rescheduleDays,
                  });
                  setBulkReschedModal(false);
                }}
                className="rounded-xl bg-[#4FA3E3] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Apply Due Date
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Flag Modal */}
      {bulkFlagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-[#11151C] p-5 space-y-2">
            <h3 className="text-base font-semibold text-white mb-2">
              Set Flag ({selectedIds.length})
            </h3>
            {([0, 1, 2, 3, 4, 5, 6, 7] as AnkiFlag[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  onBulkUpdateCards(selectedIds, { type: "flag", flag: f });
                  setBulkFlagModal(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <Flag
                  className="h-4 w-4"
                  style={{ color: ANKI_FLAG_META[f].color }}
                />
                <span>{ANKI_FLAG_META[f].name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
