import {
  ArrowLeft,
  ChevronDown,
  Globe,
  RotateCcw,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { AnkiDeckMeta, AnkiDeckPreset } from "../../types/anki";

type LimitScopeTab = "preset" | "deck" | "today";

interface AnkiDeckOptionsModalProps {
  deck: AnkiDeckMeta;
  allDecks: AnkiDeckMeta[];
  presets: AnkiDeckPreset[];
  activePreset: AnkiDeckPreset;
  deckOverrideNewPerDay?: number;
  deckOverrideReviewsPerDay?: number;
  todayNewLimit?: number;
  todayReviewLimit?: number;
  onSaveDeckConfig: (params: {
    deckId: string;
    deckName: string;
    presetId: string;
    presetPatch: AnkiDeckPreset;
    deckNewPerDay: number | null;
    deckReviewsPerDay: number | null;
    todayNewPerDay: number | null;
    todayReviewsPerDay: number | null;
    applyToSubdecks?: boolean;
  }) => void;
  onCreatePreset?: (preset: AnkiDeckPreset, assignToDeckId: string) => void;
  onDeletePreset?: (presetId: string) => void;
  onResetDeckProgress: (deckId: string) => void;
  onRebuildFiltered?: (deckId: string, query?: string, limit?: number) => void;
  onEmptyFiltered?: (deckId: string) => void;
  onClose: () => void;
}

const HELP_COPY: Record<string, { title: string; body: string }> = {
  limits: {
    title: "Daily Limits",
    body: "Control how many new cards and reviews are shown each day. 'Preset' changes all decks sharing this preset, 'This deck' sets a deck-specific override, and 'Today only' applies only until tomorrow's rollover.",
  },
  newCards: {
    title: "New Cards",
    body: "Learning steps set the delays after pressing Again/Good (e.g. 1m 10m). Graduating interval is the first interval after completing all steps. Easy interval is used when pressing Easy on a new card.",
  },
  lapses: {
    title: "Lapses",
    body: "Relearning steps run when a review card is forgotten (Again). Leech threshold triggers when a card reaches that many lapses, either tagging it as 'leech' or suspending it.",
  },
  displayOrder: {
    title: "Display Order",
    body: "Controls whether new cards are shown sequentially or randomly, and whether new cards appear before, after, or mixed with review cards.",
  },
  burying: {
    title: "Burying",
    body: "Automatically hides sibling cards from the same note (e.g. Reverse or Cloze cards) until the next day so you do not get spoiled in the same session.",
  },
  audio: {
    title: "Audio",
    body: "Configure automatic audio playback when a card question appears and whether replaying on the back skips question audio.",
  },
  timers: {
    title: "Timers",
    body: "Maximum answer seconds caps the recorded thinking time on a card so stats stay realistic. Show answer timer toggles the timer display in the study screen.",
  },
  autoAdvance: {
    title: "Auto Advance",
    body: "Automatically reveal the answer or advance after a fixed number of seconds. Set to 0 to disable auto-advance.",
  },
  fsrs: {
    title: "FSRS & Scheduling",
    body: "FSRS (Free Spaced Repetition Scheduler) adapts intervals to achieve your Desired Retention (default 0.90). Switch off to use Classic SM-2 with manual multipliers.",
  },
};

function AnkiMaterialSwitch({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked
          ? "border-[#4FA3E3] bg-[#4FA3E3]"
          : "border-[#8C9099] bg-[#36383D]"
      }`}
    >
      <span
        className={`inline-block rounded-full transition-transform ${
          checked
            ? "h-[20px] w-[20px] translate-x-[23px] bg-[#0B1724]"
            : "h-[16px] w-[16px] translate-x-[5px] bg-[#9BA0A8]"
        }`}
      />
    </button>
  );
}

function formatStepsDisplay(steps: number[]): string {
  return steps
    .map((m) => {
      if (m >= 1440 && m % 1440 === 0) return `${m / 1440}d`;
      if (m >= 60 && m % 60 === 0) return `${m / 60}h`;
      return `${m}m`;
    })
    .join(" ");
}

function parseStepsInput(raw: string, fallback: number[]): number[] {
  const tokens = raw.split(/[\s,]+/).filter(Boolean);
  const out: number[] = [];
  for (const tok of tokens) {
    const clean = tok.trim().toLowerCase();
    const num = Number.parseFloat(clean);
    if (!Number.isFinite(num) || num <= 0) continue;
    if (clean.endsWith("d")) out.push(Math.round(num * 1440));
    else if (clean.endsWith("h")) out.push(Math.round(num * 60));
    else out.push(Math.round(num * 10) / 10);
  }
  return out.length > 0 ? out : fallback;
}

export function AnkiDeckOptionsModal({
  deck,
  allDecks,
  presets,
  activePreset,
  deckOverrideNewPerDay,
  deckOverrideReviewsPerDay,
  todayNewLimit,
  todayReviewLimit,
  onSaveDeckConfig,
  onCreatePreset,
  onDeletePreset,
  onResetDeckProgress,
  onRebuildFiltered,
  onEmptyFiltered,
  onClose,
}: AnkiDeckOptionsModalProps) {
  const [deckName] = useState(deck.name);
  const [preset, setPreset] = useState<AnkiDeckPreset>({ ...activePreset });
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [saveActionsOpen, setSaveActionsOpen] = useState(false);

  // Scoped Daily Limits state (Preset / This deck / Today only)
  const [newTab, setNewTab] = useState<LimitScopeTab>(
    typeof todayNewLimit === "number"
      ? "today"
      : typeof deckOverrideNewPerDay === "number"
        ? "deck"
        : "preset"
  );
  const [revTab, setRevTab] = useState<LimitScopeTab>(
    typeof todayReviewLimit === "number"
      ? "today"
      : typeof deckOverrideReviewsPerDay === "number"
        ? "deck"
        : "preset"
  );

  const [deckNewOverride, setDeckNewOverride] = useState<number | null>(
    typeof deckOverrideNewPerDay === "number" ? deckOverrideNewPerDay : null
  );
  const [todayNewOverride, setTodayNewOverride] = useState<number | null>(
    typeof todayNewLimit === "number" ? todayNewLimit : null
  );
  const [deckRevOverride, setDeckRevOverride] = useState<number | null>(
    typeof deckOverrideReviewsPerDay === "number"
      ? deckOverrideReviewsPerDay
      : null
  );
  const [todayRevOverride, setTodayRevOverride] = useState<number | null>(
    typeof todayReviewLimit === "number" ? todayReviewLimit : null
  );

  const [learnStepsText, setLearnStepsText] = useState(() =>
    formatStepsDisplay(activePreset.learningStepsMin)
  );
  const [relearnStepsText, setRelearnStepsText] = useState(() =>
    formatStepsDisplay(activePreset.relearningStepsMin)
  );

  const [filterQueryInput, setFilterQueryInput] = useState(
    deck.filterQuery || "is:due"
  );
  const [filterLimitInput, setFilterLimitInput] = useState(
    deck.filterLimit || 40
  );

  const [helpTopic, setHelpTopic] = useState<string | null>(null);
  const [presetModalMode, setPresetModalMode] = useState<
    "add" | "clone" | "rename" | null
  >(null);
  const [presetNameDraft, setPresetNameDraft] = useState("");

  const decksUsingPresetCount = useMemo(
    () =>
      allDecks.filter(
        (d) => !d.isFiltered && (d.presetId || "preset-default") === preset.id
      ).length,
    [allDecks, preset.id]
  );

  const displayedNewValue =
    newTab === "preset"
      ? preset.newPerDay
      : newTab === "deck"
        ? (deckNewOverride ?? preset.newPerDay)
        : (todayNewOverride ?? deckNewOverride ?? preset.newPerDay);

  const displayedRevValue =
    revTab === "preset"
      ? preset.reviewsPerDay
      : revTab === "deck"
        ? (deckRevOverride ?? preset.reviewsPerDay)
        : (todayRevOverride ?? deckRevOverride ?? preset.reviewsPerDay);

  const setDisplayedNewValue = (val: number) => {
    const clean = Math.max(0, Math.min(9999, val));
    if (newTab === "preset") {
      setPreset((p) => ({ ...p, newPerDay: clean }));
    } else if (newTab === "deck") {
      setDeckNewOverride(clean);
    } else {
      setTodayNewOverride(clean);
    }
  };

  const resetCurrentNewTab = () => {
    if (newTab === "preset") {
      setPreset((p) => ({ ...p, newPerDay: 20 }));
    } else if (newTab === "deck") {
      setDeckNewOverride(null);
    } else {
      setTodayNewOverride(null);
    }
  };

  const setDisplayedRevValue = (val: number) => {
    const clean = Math.max(0, Math.min(9999, val));
    if (revTab === "preset") {
      setPreset((p) => ({ ...p, reviewsPerDay: clean }));
    } else if (revTab === "deck") {
      setDeckRevOverride(clean);
    } else {
      setTodayRevOverride(clean);
    }
  };

  const resetCurrentRevTab = () => {
    if (revTab === "preset") {
      setPreset((p) => ({ ...p, reviewsPerDay: 200 }));
    } else if (revTab === "deck") {
      setDeckRevOverride(null);
    } else {
      setTodayRevOverride(null);
    }
  };

  const buildUpdatedPreset = (): AnkiDeckPreset => ({
    ...preset,
    learningStepsMin: parseStepsInput(learnStepsText, [1, 10]),
    relearningStepsMin: parseStepsInput(relearnStepsText, [10]),
  });

  const handleSave = (applyToSubdecks = false) => {
    const updatedPreset = buildUpdatedPreset();
    onSaveDeckConfig({
      deckId: deck.id,
      deckName: deckName.trim() || deck.name,
      presetId: updatedPreset.id,
      presetPatch: updatedPreset,
      deckNewPerDay: deckNewOverride,
      deckReviewsPerDay: deckRevOverride,
      todayNewPerDay: todayNewOverride,
      todayReviewsPerDay: todayRevOverride,
      applyToSubdecks,
    });
    onClose();
  };

  const switchPreset = (picked: AnkiDeckPreset) => {
    setPreset({ ...picked });
    setLearnStepsText(formatStepsDisplay(picked.learningStepsMin));
    setRelearnStepsText(formatStepsDisplay(picked.relearningStepsMin));
    setPresetMenuOpen(false);
  };

  const handlePresetModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = presetNameDraft.trim();
    if (!clean) return;
    if (presetModalMode === "rename") {
      setPreset((p) => ({ ...p, name: clean }));
    } else if (onCreatePreset) {
      const base =
        presetModalMode === "clone"
          ? buildUpdatedPreset()
          : {
              ...buildUpdatedPreset(),
              newPerDay: 20,
              reviewsPerDay: 200,
            };
      const created: AnkiDeckPreset = {
        ...base,
        id: `preset-${Date.now()}`,
        name: clean,
      };
      onCreatePreset(created, deck.id);
      setPreset(created);
    }
    setPresetModalMode(null);
    setPresetNameDraft("");
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#000000] text-[#F3F4F6]">
      {/* Exact AnkiDroid Top Bar: ←  Core 2000 */}
      <header className="flex h-[56px] shrink-0 items-center gap-3 bg-[#000000] px-1.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
        >
          <ArrowLeft className="h-[22px] w-[22px]" />
        </button>
        <h2 className="truncate text-[20px] font-normal text-white">
          {deck.name}
        </h2>
      </header>

      {/* Preset Selector + Blue Split Save Button Bar */}
      <div className="relative flex shrink-0 items-center gap-2 bg-[#000000] px-2.5 pb-3 pt-0.5">
        <div className="relative flex-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              setSaveActionsOpen(false);
              setPresetMenuOpen((v) => !v);
            }}
            className="flex h-[40px] w-full items-center justify-between rounded-[4px] bg-[#1E2023] px-3 text-left text-[14.5px] font-normal text-[#F3F4F6] hover:bg-[#26282C] cursor-pointer"
          >
            <span className="truncate">
              {preset.name} (used by {Math.max(1, decksUsingPresetCount)} deck
              {Math.max(1, decksUsingPresetCount) === 1 ? "" : "s"})
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[#E5E7EB] ml-2" />
          </button>

          {presetMenuOpen && (
            <>
              <div
                onClick={() => setPresetMenuOpen(false)}
                className="fixed inset-0 z-30"
              />
              <div className="absolute left-0 right-0 top-11 z-40 rounded-[8px] bg-[#24262A] py-1 shadow-[0_10px_28px_rgba(0,0,0,0.88)]">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => switchPreset(p)}
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-[14px] hover:bg-white/[0.06] cursor-pointer ${
                      p.id === preset.id
                        ? "text-[#4FA3E3] font-medium"
                        : "text-[#E8EAED]"
                    }`}
                  >
                    <span className="truncate">{p.name}</span>
                    <span className="text-[11px] uppercase text-[#9AA0A6]">
                      {p.scheduler}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Blue Split Save Button: [ Save | v ] */}
        <div className="relative flex h-[40px] shrink-0 items-center overflow-hidden rounded-[4px] bg-[#2565D8]">
          <button
            type="button"
            onClick={() => handleSave(false)}
            className="h-full px-4 text-[14px] font-medium text-white hover:bg-[#3172E5] active:bg-[#1E56BE] transition-colors cursor-pointer"
          >
            Save
          </button>
          <span aria-hidden="true" className="h-full w-px bg-white/25" />
          <button
            type="button"
            aria-label="More preset actions"
            onClick={() => {
              setPresetMenuOpen(false);
              setSaveActionsOpen((v) => !v);
            }}
            className="flex h-full items-center justify-center px-2 text-white hover:bg-[#3172E5] cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
          </button>

          {saveActionsOpen && (
            <>
              <div
                onClick={() => setSaveActionsOpen(false)}
                className="fixed inset-0 z-30"
              />
              <div className="fixed right-2.5 top-[102px] z-40 w-[215px] rounded-[8px] bg-[#24262A] py-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.9)]">
                <button
                  type="button"
                  onClick={() => {
                    setSaveActionsOpen(false);
                    setPresetNameDraft("");
                    setPresetModalMode("add");
                  }}
                  className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Add preset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSaveActionsOpen(false);
                    setPresetNameDraft(`${preset.name} Copy`);
                    setPresetModalMode("clone");
                  }}
                  className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Clone preset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSaveActionsOpen(false);
                    setPresetNameDraft(preset.name);
                    setPresetModalMode("rename");
                  }}
                  className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Rename preset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSaveActionsOpen(false);
                    handleSave(true);
                  }}
                  className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Save to all subdecks
                </button>
                {presets.length > 1 && onDeletePreset && (
                  <button
                    type="button"
                    onClick={() => {
                      setSaveActionsOpen(false);
                      onDeletePreset(preset.id);
                      const fallback = presets.find((p) => p.id !== preset.id);
                      if (fallback) switchPreset(fallback);
                    }}
                    className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#FCA5A5] hover:bg-white/[0.06] cursor-pointer"
                  >
                    Delete preset
                  </button>
                )}
                <div className="my-1 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setSaveActionsOpen(false);
                    onResetDeckProgress(deck.id);
                    onClose();
                  }}
                  className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#E05252] hover:bg-white/[0.06] cursor-pointer"
                >
                  Reset deck progress
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Scrollable AnkiDroid Option Cards */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-10 space-y-3.5">
        {/* Optional Filtered Deck Card */}
        {deck.isFiltered && (
          <section className="rounded-[14px] bg-[#1C1D20] p-4 space-y-3 border border-[#4FA3E3]/30">
            <h3 className="text-[20px] font-bold text-[#4FA3E3]">
              Filtered Deck
            </h3>
            <div className="space-y-2">
              <label className="block text-[13px] text-[#9AA0A6]">Search</label>
              <input
                type="text"
                value={filterQueryInput}
                onChange={(e) => setFilterQueryInput(e.target.value)}
                className="w-full h-[40px] rounded-[6px] bg-[#2B2D31] border border-white/[0.08] px-3 text-[14.5px] text-white focus:border-[#4FA3E3] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[15px] text-[#F3F4F6]">Limit to</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={filterLimitInput}
                onChange={(e) =>
                  setFilterLimitInput(Math.max(1, Number(e.target.value) || 40))
                }
                className="w-[120px] h-[38px] rounded-[6px] bg-[#2B2D31] border border-white/[0.08] px-3 text-[15px] text-white tabular-nums"
              />
            </div>
            <div className="flex gap-2.5 pt-1">
              {onRebuildFiltered && (
                <button
                  type="button"
                  onClick={() =>
                    onRebuildFiltered(deck.id, filterQueryInput, filterLimitInput)
                  }
                  className="rounded-[6px] bg-[#2565D8] px-4 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  Rebuild
                </button>
              )}
              {onEmptyFiltered && (
                <button
                  type="button"
                  onClick={() => onEmptyFiltered(deck.id)}
                  className="rounded-[6px] bg-[#2B2D31] px-4 py-2 text-xs font-medium text-[#E5E7EB] cursor-pointer"
                >
                  Empty
                </button>
              )}
            </div>
          </section>
        )}

        {/* CARD 1: Daily Limits (Exact screenshot layout) */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Daily Limits
            </h3>
            <button
              type="button"
              aria-label="Daily Limits help"
              onClick={() => setHelpTopic("limits")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          {/* New cards/day */}
          <div className="space-y-2">
            <div className="text-[15.5px] font-normal text-[#F3F4F6]">
              New cards/day
            </div>
            <div className="flex items-center justify-between px-1">
              {(
                [
                  { id: "preset", label: "Preset" },
                  { id: "deck", label: "This deck" },
                  { id: "today", label: "Today only" },
                ] as const
              ).map((tab) => {
                const active = newTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setNewTab(tab.id)}
                    className={`pb-1.5 text-[14.5px] transition-colors cursor-pointer ${
                      active
                        ? "border-b-[2.5px] border-[#4FA3E3] font-medium text-[#F3F4F6]"
                        : "border-b-[2.5px] border-transparent font-normal text-[#8E9299] hover:text-[#D1D5DB]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="number"
                min={0}
                max={9999}
                aria-label={`New cards per day (${newTab})`}
                value={displayedNewValue}
                onChange={(e) =>
                  setDisplayedNewValue(Number(e.target.value) || 0)
                }
                className="h-[40px] flex-1 rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15.5px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Reset new cards limit"
                title="Reset to default"
                onClick={resetCurrentNewTab}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8E9299] hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-[17px] w-[17px]" />
              </button>
            </div>
          </div>

          {/* Maximum reviews/day */}
          <div className="space-y-2 pt-0.5">
            <div className="text-[15.5px] font-normal text-[#F3F4F6]">
              Maximum reviews/day
            </div>
            <div className="flex items-center justify-between px-1">
              {(
                [
                  { id: "preset", label: "Preset" },
                  { id: "deck", label: "This deck" },
                  { id: "today", label: "Today only" },
                ] as const
              ).map((tab) => {
                const active = revTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRevTab(tab.id)}
                    className={`pb-1.5 text-[14.5px] transition-colors cursor-pointer ${
                      active
                        ? "border-b-[2.5px] border-[#4FA3E3] font-medium text-[#F3F4F6]"
                        : "border-b-[2.5px] border-transparent font-normal text-[#8E9299] hover:text-[#D1D5DB]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="number"
                min={0}
                max={9999}
                aria-label={`Maximum reviews per day (${revTab})`}
                value={displayedRevValue}
                onChange={(e) =>
                  setDisplayedRevValue(Number(e.target.value) || 0)
                }
                className="h-[40px] flex-1 rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15.5px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Reset maximum reviews limit"
                title="Reset to default"
                onClick={resetCurrentRevTab}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8E9299] hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-[17px] w-[17px]" />
              </button>
            </div>
          </div>

          {/* New cards ignore review limit */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="min-w-0">
              <div className="text-[15.5px] font-normal text-[#F3F4F6] leading-snug">
                New cards ignore review limit
              </div>
              <Globe className="mt-1 h-[15px] w-[15px] text-[#E5E7EB]" />
            </div>
            <AnkiMaterialSwitch
              ariaLabel="New cards ignore review limit"
              checked={Boolean(preset.newCardsIgnoreReviewLimit)}
              onChange={(checked) =>
                setPreset((p) => ({ ...p, newCardsIgnoreReviewLimit: checked }))
              }
            />
          </div>

          {/* Limits start from top */}
          <div className="flex items-center justify-between gap-3 pt-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[15.5px] font-normal text-[#F3F4F6]">
                Limits start from top
              </span>
              <Globe className="h-[15px] w-[15px] shrink-0 text-[#E5E7EB]" />
            </div>
            <AnkiMaterialSwitch
              ariaLabel="Limits start from top"
              checked={Boolean(preset.limitsStartFromTop)}
              onChange={(checked) =>
                setPreset((p) => ({ ...p, limitsStartFromTop: checked }))
              }
            />
          </div>
        </section>

        {/* CARD 2: New Cards (Exact screenshot layout) */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              New Cards
            </h3>
            <button
              type="button"
              aria-label="New Cards help"
              onClick={() => setHelpTopic("newCards")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] font-normal text-[#F3F4F6]">
              Learning steps
            </span>
            <input
              type="text"
              aria-label="Learning steps"
              value={learnStepsText}
              onChange={(e) => setLearnStepsText(e.target.value)}
              placeholder="1m 10m"
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] font-normal text-[#F3F4F6]">
              Graduating interval
            </span>
            <input
              type="number"
              min={1}
              max={365}
              aria-label="Graduating interval"
              value={preset.graduatingIntervalDays}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  graduatingIntervalDays: Math.max(
                    1,
                    Number(e.target.value) || 1
                  ),
                }))
              }
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] font-normal text-[#F3F4F6]">
              Easy interval
            </span>
            <input
              type="number"
              min={1}
              max={365}
              aria-label="Easy interval"
              value={preset.easyIntervalDays}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  easyIntervalDays: Math.max(1, Number(e.target.value) || 4),
                }))
              }
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 pt-0.5">
            <label className="block text-[15.5px] font-normal text-[#F3F4F6]">
              Insertion order
            </label>
            <select
              value={preset.displayOrder}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  displayOrder: e.target.value as AnkiDeckPreset["displayOrder"],
                }))
              }
              className="h-[40px] w-full rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-[#F3F4F6] focus:border-[#4FA3E3] focus:outline-none"
            >
              <option value="added">Sequential (oldest cards first)</option>
              <option value="random">Random (shuffled order)</option>
              <option value="due">Due priority</option>
            </select>
          </div>
        </section>

        {/* CARD 3: Lapses */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Lapses
            </h3>
            <button
              type="button"
              aria-label="Lapses help"
              onClick={() => setHelpTopic("lapses")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] font-normal text-[#F3F4F6]">
              Relearning steps
            </span>
            <input
              type="text"
              value={relearnStepsText}
              onChange={(e) => setRelearnStepsText(e.target.value)}
              placeholder="10m"
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] font-normal text-[#F3F4F6]">
              Minimum interval
            </span>
            <input
              type="number"
              min={1}
              max={365}
              value={preset.minimumIntervalDays ?? 1}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  minimumIntervalDays: Math.max(1, Number(e.target.value) || 1),
                }))
              }
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] font-normal text-[#F3F4F6]">
              Leech threshold
            </span>
            <input
              type="number"
              min={1}
              max={99}
              value={preset.leechThreshold ?? 8}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  leechThreshold: Math.max(1, Number(e.target.value) || 8),
                }))
              }
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 pt-0.5">
            <label className="block text-[15.5px] font-normal text-[#F3F4F6]">
              Leech action
            </label>
            <select
              value={preset.leechAction || "tag"}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  leechAction: e.target.value as "tag" | "suspend",
                }))
              }
              className="h-[40px] w-full rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-[#F3F4F6] focus:border-[#4FA3E3] focus:outline-none"
            >
              <option value="tag">Tag Only</option>
              <option value="suspend">Suspend Card</option>
            </select>
          </div>
        </section>

        {/* CARD 4: Display Order */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Display Order
            </h3>
            <button
              type="button"
              aria-label="Display Order help"
              onClick={() => setHelpTopic("displayOrder")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[15.5px] font-normal text-[#F3F4F6]">
              New card gather order
            </label>
            <select
              value={preset.displayOrder}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  displayOrder: e.target.value as AnkiDeckPreset["displayOrder"],
                }))
              }
              className="h-[40px] w-full rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-[#F3F4F6]"
            >
              <option value="added">Deck</option>
              <option value="random">Random notes</option>
              <option value="due">Ascending intervals</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[15.5px] font-normal text-[#F3F4F6]">
              New/review priority
            </label>
            <select
              value={preset.newReviewPriority || "after"}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  newReviewPriority: e.target.value as
                    | "mix"
                    | "after"
                    | "before",
                }))
              }
              className="h-[40px] w-full rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-[#F3F4F6]"
            >
              <option value="after">Show after reviews</option>
              <option value="mix">Mix with reviews</option>
              <option value="before">Show before reviews</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[15.5px] font-normal text-[#F3F4F6]">
              Interday learning/review order
            </label>
            <select
              value={preset.interdayLearningOrder || "mix"}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  interdayLearningOrder: e.target.value as
                    | "mix"
                    | "after"
                    | "before",
                }))
              }
              className="h-[40px] w-full rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-[#F3F4F6]"
            >
              <option value="mix">Mix with reviews</option>
              <option value="after">Show after reviews</option>
              <option value="before">Show before reviews</option>
            </select>
          </div>
        </section>

        {/* CARD 5: Burying */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Burying
            </h3>
            <button
              type="button"
              aria-label="Burying help"
              onClick={() => setHelpTopic("burying")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[15.5px] text-[#F3F4F6]">
                Bury new siblings
              </span>
              <Globe className="h-[15px] w-[15px] text-[#E5E7EB]" />
            </div>
            <AnkiMaterialSwitch
              ariaLabel="Bury new siblings"
              checked={preset.buryNewSiblings}
              onChange={(checked) =>
                setPreset((p) => ({ ...p, buryNewSiblings: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[15.5px] text-[#F3F4F6]">
                Bury review siblings
              </span>
              <Globe className="h-[15px] w-[15px] text-[#E5E7EB]" />
            </div>
            <AnkiMaterialSwitch
              ariaLabel="Bury review siblings"
              checked={preset.buryReviewSiblings}
              onChange={(checked) =>
                setPreset((p) => ({ ...p, buryReviewSiblings: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[15.5px] text-[#F3F4F6]">
                Bury interday learning siblings
              </span>
              <Globe className="h-[15px] w-[15px] text-[#E5E7EB]" />
            </div>
            <AnkiMaterialSwitch
              ariaLabel="Bury interday learning siblings"
              checked={Boolean(preset.buryInterdayLearningSiblings)}
              onChange={(checked) =>
                setPreset((p) => ({
                  ...p,
                  buryInterdayLearningSiblings: checked,
                }))
              }
            />
          </div>
        </section>

        {/* CARD 6: Audio */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Audio
            </h3>
            <button
              type="button"
              aria-label="Audio help"
              onClick={() => setHelpTopic("audio")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Don&apos;t play audio automatically
            </span>
            <AnkiMaterialSwitch
              ariaLabel="Don't play audio automatically"
              checked={Boolean(preset.dontPlayAudioAutomatically)}
              onChange={(checked) =>
                setPreset((p) => ({
                  ...p,
                  dontPlayAudioAutomatically: checked,
                }))
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Skip question when replaying answer
            </span>
            <AnkiMaterialSwitch
              ariaLabel="Skip question when replaying answer"
              checked={Boolean(preset.skipQuestionWhenReplayingAnswer)}
              onChange={(checked) =>
                setPreset((p) => ({
                  ...p,
                  skipQuestionWhenReplayingAnswer: checked,
                }))
              }
            />
          </div>
        </section>

        {/* CARD 7: Timers */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Timers
            </h3>
            <button
              type="button"
              aria-label="Timers help"
              onClick={() => setHelpTopic("timers")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Maximum answer seconds
            </span>
            <input
              type="number"
              min={10}
              max={600}
              value={preset.maxAnswerSeconds}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  maxAnswerSeconds: Math.max(10, Number(e.target.value) || 60),
                }))
              }
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums focus:border-[#4FA3E3] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Show answer timer
            </span>
            <AnkiMaterialSwitch
              ariaLabel="Show answer timer"
              checked={preset.showAnswerTimer}
              onChange={(checked) =>
                setPreset((p) => ({ ...p, showAnswerTimer: checked }))
              }
            />
          </div>
        </section>

        {/* CARD 8: Auto Advance */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              Auto Advance
            </h3>
            <button
              type="button"
              aria-label="Auto Advance help"
              onClick={() => setHelpTopic("autoAdvance")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Seconds to show question for
            </span>
            <input
              type="number"
              min={0}
              max={300}
              value={preset.autoAdvanceQuestionSeconds ?? 0}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  autoAdvanceQuestionSeconds: Math.max(
                    0,
                    Number(e.target.value) || 0
                  ),
                }))
              }
              className="h-[38px] w-[120px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Seconds to show answer for
            </span>
            <input
              type="number"
              min={0}
              max={300}
              value={preset.autoAdvanceAnswerSeconds ?? 0}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  autoAdvanceAnswerSeconds: Math.max(
                    0,
                    Number(e.target.value) || 0
                  ),
                }))
              }
              className="h-[38px] w-[120px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums"
            />
          </div>
        </section>

        {/* CARD 9: FSRS & Advanced */}
        <section className="rounded-[14px] bg-[#1C1D20] px-4 py-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[22px] font-bold tracking-[-0.01em] text-white">
              FSRS
            </h3>
            <button
              type="button"
              aria-label="FSRS help"
              onClick={() => setHelpTopic("fsrs")}
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#E5E7EB] text-[13px] font-bold text-[#1C1D20] hover:bg-white cursor-pointer"
            >
              ?
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[15.5px] text-[#F3F4F6]">FSRS</span>
              <Globe className="h-[15px] w-[15px] text-[#E5E7EB]" />
            </div>
            <AnkiMaterialSwitch
              ariaLabel="Enable FSRS"
              checked={preset.scheduler === "fsrs"}
              onChange={(checked) =>
                setPreset((p) => ({
                  ...p,
                  scheduler: checked ? "fsrs" : "sm2",
                }))
              }
            />
          </div>

          {preset.scheduler === "fsrs" ? (
            <div className="space-y-2 pt-0.5">
              <div className="flex items-center justify-between">
                <span className="text-[15.5px] text-[#F3F4F6]">
                  Desired retention
                </span>
                <span className="text-[14.5px] font-medium text-[#4FA3E3] tabular-nums">
                  {preset.fsrsDesiredRetention.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={0.97}
                step={0.01}
                value={preset.fsrsDesiredRetention}
                onChange={(e) =>
                  setPreset((p) => ({
                    ...p,
                    fsrsDesiredRetention: Number.parseFloat(e.target.value),
                  }))
                }
                className="w-full accent-[#4FA3E3] cursor-pointer"
              />
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15.5px] text-[#F3F4F6]">Easy bonus</span>
                <input
                  type="number"
                  step={0.05}
                  min={1}
                  max={4}
                  value={preset.easyBonus ?? 1.3}
                  onChange={(e) =>
                    setPreset((p) => ({
                      ...p,
                      easyBonus: Math.max(
                        1,
                        Number.parseFloat(e.target.value) || 1.3
                      ),
                    }))
                  }
                  className="h-[38px] w-[120px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15.5px] text-[#F3F4F6]">
                  Interval modifier
                </span>
                <input
                  type="number"
                  step={0.05}
                  min={0.2}
                  max={3}
                  value={preset.intervalModifier ?? 1.0}
                  onChange={(e) =>
                    setPreset((p) => ({
                      ...p,
                      intervalModifier: Math.max(
                        0.2,
                        Number.parseFloat(e.target.value) || 1.0
                      ),
                    }))
                  }
                  className="h-[38px] w-[120px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15.5px] text-[#F3F4F6]">
                  Hard interval
                </span>
                <input
                  type="number"
                  step={0.05}
                  min={0.5}
                  max={2}
                  value={preset.hardIntervalMultiplier ?? 1.2}
                  onChange={(e) =>
                    setPreset((p) => ({
                      ...p,
                      hardIntervalMultiplier: Math.max(
                        0.5,
                        Number.parseFloat(e.target.value) || 1.2
                      ),
                    }))
                  }
                  className="h-[38px] w-[120px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[15.5px] text-[#F3F4F6]">
              Maximum interval
            </span>
            <input
              type="number"
              min={1}
              max={36500}
              value={preset.maximumIntervalDays ?? 36500}
              onChange={(e) =>
                setPreset((p) => ({
                  ...p,
                  maximumIntervalDays: Math.max(
                    1,
                    Number(e.target.value) || 36500
                  ),
                }))
              }
              className="h-[38px] w-[156px] rounded-[6px] border border-white/[0.08] bg-[#2B2D31] px-3 text-[15px] text-white tabular-nums"
            />
          </div>
        </section>
      </div>

      {/* Add / Clone / Rename Preset Modal */}
      {presetModalMode && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={handlePresetModalSubmit}
            className="w-full max-w-xs rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl"
          >
            <h4 className="text-[18px] font-medium text-white">
              {presetModalMode === "add"
                ? "Add preset"
                : presetModalMode === "clone"
                  ? "Clone preset"
                  : "Rename preset"}
            </h4>
            <input
              type="text"
              required
              autoFocus
              value={presetNameDraft}
              onChange={(e) => setPresetNameDraft(e.target.value)}
              placeholder="Preset name..."
              className="w-full border-b-2 border-[#4FA3E3] bg-transparent py-1.5 text-[16px] text-white focus:outline-none"
            />
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPresetModalMode(null)}
                className="px-3 py-1.5 text-[14px] font-medium text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-[14px] font-medium text-[#4FA3E3] cursor-pointer"
              >
                OK
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Section Help Dialog (from ? buttons) */}
      {helpTopic && HELP_COPY[helpTopic] && (
        <div
          onClick={() => setHelpTopic(null)}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[24px] bg-[#202124] p-6 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-[18px] font-medium text-white">
                {HELP_COPY[helpTopic].title}
              </h4>
              <button
                type="button"
                onClick={() => setHelpTopic(null)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-[14px] leading-relaxed text-[#D1D5DB]">
              {HELP_COPY[helpTopic].body}
            </p>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setHelpTopic(null)}
                className="px-4 py-1.5 text-[14px] font-medium text-[#4FA3E3] cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
