import {
  ArrowLeft,
  Bell,
  Download,
  HardDrive,
  Info,
  Palette,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AnkiBackupSnapshot, AnkiSettings } from "../../types/anki";

interface AnkiSettingsScreenProps {
  settings: AnkiSettings;
  backups: AnkiBackupSnapshot[];
  mediaCount: number;
  lastSyncedAt: number | null;
  onUpdateSettings: (patch: Partial<AnkiSettings>) => void;
  onCheckDatabase: () => void;
  onEmptyCards: () => void;
  onCreateBackup: () => void;
  onRestoreBackup: (snap: AnkiBackupSnapshot) => void;
  onExportCollection: () => void;
  onImportCollectionJson: (file: File) => void;
  onImportAnkiPlainText: (file: File) => void;
  onImportApkgFile: (file: File) => void;
  onOpenNoteTypeManager?: () => void;
  onRequestResetAll: () => void;
  onBack: () => void;
}

type SettingsCategoryId =
  | "general"
  | "new-study-screen"
  | "reviewing"
  | "sync"
  | "notifications"
  | "appearance"
  | "controls"
  | "accessibility"
  | "backups"
  | "advanced"
  | "about";

/* ============================================================================
   Exact Material / AnkiDroid Settings Category Icons (from reference screenshots)
   ============================================================================ */
function AnkiGearSolidIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.26.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
    </svg>
  );
}

function AnkiNewStudyScreenIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="7" y="4" width="12.5" height="12.5" rx="1.6" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.5 8v10a1.5 1.5 0 0 0 1.5 1.5h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path
        d="M13.25 7.4l.85 1.75 1.93.28-1.4 1.36.33 1.92-1.71-.9-1.72.9.33-1.92-1.4-1.36 1.93-.28.86-1.75z"
        fill="currentColor"
      />
    </svg>
  );
}

function AnkiReviewingCardsIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="6.5" y="5.5" width="13" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4 9.5v7.5a1.5 1.5 0 0 0 1.5 1.5H16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function AnkiSyncArrowsIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
    </svg>
  );
}

function AnkiControlsTapIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z" />
    </svg>
  );
}

function AnkiAccessibilityPersonIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="4.8" r="2" />
      <path d="M19 8.5H5v1.8h4.8V21h1.7v-5.2h1V21h1.7V10.3H19z" />
    </svg>
  );
}

function AnkiBackupsHistoryIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 4a8 8 0 0 0-7.75 6H2l3.1 3.3L8.2 10H6.3A6 6 0 1 1 6 13H4a8 8 0 1 0 8-9z" />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  );
}

function AnkiAdvancedSlidersIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z" />
    </svg>
  );
}

function MaterialToggle({
  checked,
  onChange,
  label,
  subtitle,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  subtitle?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
      <div className="min-w-0">
        <div className="text-[16px] font-normal text-white">{label}</div>
        {subtitle && (
          <div className="text-[13.5px] text-[#B0B3B8] leading-snug mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
          checked
            ? "border-[#4FA3E3] bg-[#4FA3E3]"
            : "border-[#8C8F94] bg-[#24262A]"
        }`}
      >
        <span
          className={`inline-block rounded-full transition-transform ${
            checked
              ? "h-[20px] w-[20px] translate-x-[23px] bg-[#0B1B29]"
              : "h-[16px] w-[16px] translate-x-[4px] bg-[#9AA0A6]"
          }`}
        />
      </button>
    </label>
  );
}

export function AnkiSettingsScreen({
  settings,
  backups,
  mediaCount,
  lastSyncedAt,
  onUpdateSettings,
  onCheckDatabase,
  onEmptyCards,
  onCreateBackup,
  onRestoreBackup,
  onExportCollection,
  onImportCollectionJson,
  onImportAnkiPlainText,
  onImportApkgFile,
  onOpenNoteTypeManager,
  onRequestResetAll,
  onBack,
}: AnkiSettingsScreenProps) {
  const [activeCategory, setActiveCategory] =
    useState<SettingsCategoryId | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolledHeader, setScrolledHeader] = useState(false);

  const importRef = useRef<HTMLInputElement | null>(null);
  const textImportRef = useRef<HTMLInputElement | null>(null);
  const apkgImportRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolledHeader(window.scrollY > 36);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const categories = useMemo(
    () => [
      {
        id: "general" as const,
        title: "General",
        subtitle: "Language • Studying • System-wide",
        keywords:
          "language studying day start new cards reviews limit profile directory",
        icon: <AnkiGearSolidIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />,
      },
      {
        id: "new-study-screen" as const,
        title: "New study screen",
        subtitle: "Screen • Toolbar • Answer buttons",
        keywords:
          "screen toolbar answer buttons remaining count timer study preview",
        icon: (
          <AnkiNewStudyScreenIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "reviewing" as const,
        title: "Reviewing",
        subtitle: "Scheduling • Keep screen on",
        keywords:
          "scheduling keep screen on romaji reading audio autoplay whiteboard auto advance",
        icon: (
          <AnkiReviewingCardsIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "sync" as const,
        title: "Sync",
        subtitle: "AnkiWeb account • Automatic synchronization",
        keywords: "ankiweb account automatic synchronization media dokkai sync",
        icon: <AnkiSyncArrowsIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />,
      },
      {
        id: "notifications" as const,
        title: "Notifications",
        subtitle: "Notify when • Vibrate • Blink light",
        keywords: "notify when vibrate blink light reminder due cards",
        icon: <Bell className="h-[21px] w-[21px] text-[#C4C7C5]" fill="currentColor" />,
      },
      {
        id: "appearance" as const,
        title: "Appearance",
        subtitle: "Themes • Background",
        keywords: "themes background amoled black dark mode card display",
        icon: (
          <Palette className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "controls" as const,
        title: "Controls",
        subtitle: "Gestures • Keyboard • Bluetooth",
        keywords: "gestures swipe tap keyboard shortcuts bluetooth gamepad",
        icon: (
          <AnkiControlsTapIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "accessibility" as const,
        title: "Accessibility",
        subtitle: "Card zoom • Answer button size",
        keywords: "card zoom font scale answer button size tap card",
        icon: (
          <AnkiAccessibilityPersonIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "backups" as const,
        title: "Backups",
        subtitle: "Frequency • Lifetime",
        keywords: "frequency lifetime snapshot export json restore backup",
        icon: (
          <AnkiBackupsHistoryIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "advanced" as const,
        title: "Advanced",
        subtitle: "Workarounds • Plugins",
        keywords:
          "workarounds plugins check database clean empty cards import reset factory",
        icon: (
          <AnkiAdvancedSlidersIcon className="h-[22px] w-[22px] text-[#C4C7C5]" />
        ),
      },
      {
        id: "about" as const,
        title: "About",
        subtitle: "",
        keywords: "about version engine fsrs sm2 license collection media",
        icon: <Info className="h-[22px] w-[22px] text-[#C4C7C5]" />,
      },
    ],
    []
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const activeCategoryMeta = categories.find((c) => c.id === activeCategory);

  /* ============================================================================
     SUB-SCREEN VIEW (when user taps any Settings category row)
     ============================================================================ */
  if (activeCategory && activeCategoryMeta) {
    return (
      <div className="flex-1 flex flex-col w-full min-h-screen bg-[#000000] text-white">
        <header className="sticky top-0 z-20 flex h-[56px] items-center gap-3 bg-[#000000] px-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            aria-label="Back to Settings"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <ArrowLeft className="h-[22px] w-[22px]" />
          </button>
          <h1 className="text-[20px] font-normal text-white">
            {activeCategoryMeta.title}
          </h1>
        </header>

        <main className="flex-1 w-full max-w-2xl px-5 py-2 pb-16 divide-y divide-white/[0.06]">
          {activeCategory === "general" && (
            <>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">Language</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    System default (English + Japanese)
                  </div>
                </div>
                <span className="text-[13.5px] text-[#4FA3E3]">English</span>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">
                    New day starts at
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Hours past midnight before daily limits reset
                  </div>
                </div>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={settings.dayStartHour}
                  onChange={(e) =>
                    onUpdateSettings({
                      dayStartHour: Math.max(
                        0,
                        Math.min(23, Number(e.target.value) || 4)
                      ),
                    })
                  }
                  className="w-16 border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1 text-right text-[15.5px] text-white focus:outline-none tabular-nums"
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">
                    Default new cards / day
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Applied when creating new decks or options groups
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={settings.newPerDayDefault}
                  onChange={(e) =>
                    onUpdateSettings({
                      newPerDayDefault: Math.max(
                        1,
                        Number(e.target.value) || 20
                      ),
                    })
                  }
                  className="w-16 border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1 text-right text-[15.5px] text-white focus:outline-none tabular-nums"
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">
                    Default max reviews / day
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Maximum daily review queue limit
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={settings.reviewsPerDayDefault}
                  onChange={(e) =>
                    onUpdateSettings({
                      reviewsPerDayDefault: Math.max(
                        1,
                        Number(e.target.value) || 200
                      ),
                    })
                  }
                  className="w-20 border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1 text-right text-[15.5px] text-white focus:outline-none tabular-nums"
                />
              </div>
            </>
          )}

          {activeCategory === "new-study-screen" && (
            <>
              <MaterialToggle
                label="Enable new study screen"
                subtitle="Use Material 3 dark reviewer with top counts and bottom rating dock"
                checked={settings.newStudyScreenEnabled ?? true}
                onChange={(v) =>
                  onUpdateSettings({ newStudyScreenEnabled: v })
                }
              />
              <MaterialToggle
                label="Show remaining card count"
                subtitle="Display New • Learn • Review counts at top left of study screen"
                checked={settings.showRemainingCount}
                onChange={(v) => onUpdateSettings({ showRemainingCount: v })}
              />
              <MaterialToggle
                label="Show answer timer"
                subtitle="Track elapsed seconds per card during study"
                checked={settings.showAnswerTimer}
                onChange={(v) => onUpdateSettings({ showAnswerTimer: v })}
              />
            </>
          )}

          {activeCategory === "reviewing" && (
            <>
              <MaterialToggle
                label="Keep screen on"
                subtitle="Prevent device display from dimming while reviewing"
                checked={settings.keepScreenAwake}
                onChange={(v) => onUpdateSettings({ keepScreenAwake: v })}
              />
              <MaterialToggle
                label="Auto-play audio"
                subtitle="Automatically speak Japanese card front when displayed"
                checked={settings.autoPlayAudio}
                onChange={(v) =>
                  onUpdateSettings({
                    autoPlayAudio: v,
                    autoPlayAudioUserSet: true,
                  })
                }
              />
              <MaterialToggle
                label="Show reading hint on card front"
                subtitle="Display kana reading before revealing answer"
                checked={settings.showReadingHintOnFront}
                onChange={(v) =>
                  onUpdateSettings({ showReadingHintOnFront: v })
                }
              />
              <MaterialToggle
                label="Show Romaji on answer"
                subtitle="Display Latin romaji pronunciation guide on card back"
                checked={settings.showRomaji}
                onChange={(v) => onUpdateSettings({ showRomaji: v })}
              />
              <MaterialToggle
                label="Enable whiteboard by default"
                subtitle="Start reviewer sessions with Kanji handwriting canvas active"
                checked={settings.whiteboardEnabled}
                onChange={(v) => onUpdateSettings({ whiteboardEnabled: v })}
              />
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">
                    Auto advance (seconds)
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    0 disables automatic answer reveal / advance
                  </div>
                </div>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={settings.autoAdvanceSeconds}
                  onChange={(e) =>
                    onUpdateSettings({
                      autoAdvanceSeconds: Math.max(
                        0,
                        Number(e.target.value) || 0
                      ),
                    })
                  }
                  className="w-16 border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1 text-right text-[15.5px] text-white focus:outline-none tabular-nums"
                />
              </div>
            </>
          )}

          {activeCategory === "sync" && (
            <>
              <div className="py-3.5 space-y-1.5">
                <div className="text-[16px] text-white">AnkiWeb account</div>
                <input
                  type="text"
                  value={settings.ankiWebEmail}
                  onChange={(e) =>
                    onUpdateSettings({ ankiWebEmail: e.target.value })
                  }
                  placeholder="Enter email / sync profile label"
                  className="w-full border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1.5 text-[15px] text-white placeholder-[#606368] focus:outline-none"
                />
              </div>
              <MaterialToggle
                label="Automatic synchronization"
                subtitle="Sync Dokkai & Choukai personal words automatically"
                checked={settings.autoSync}
                onChange={(v) => onUpdateSettings({ autoSync: v })}
              />
              <MaterialToggle
                label="Fetch media on sync"
                subtitle="Include audio and image attachments from collection.media"
                checked={settings.syncMedia}
                onChange={(v) => onUpdateSettings({ syncMedia: v })}
              />
              <div className="py-3.5">
                <div className="text-[16px] text-white">Last synced</div>
                <div className="text-[13.5px] text-[#B0B3B8] mt-0.5">
                  {lastSyncedAt
                    ? new Date(lastSyncedAt).toLocaleString()
                    : "Not synced yet"}
                </div>
              </div>
            </>
          )}

          {activeCategory === "notifications" && (
            <>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">Notify when</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Remind when due review cards are waiting
                  </div>
                </div>
                <select
                  value={settings.notifyWhen || "pending"}
                  onChange={(e) =>
                    onUpdateSettings({
                      notifyWhen: e.target.value as
                        | "never"
                        | "pending"
                        | "always",
                    })
                  }
                  className="rounded-lg bg-[#202124] px-3 py-1.5 text-[14px] text-white focus:outline-none cursor-pointer"
                >
                  <option value="never">Never</option>
                  <option value="pending">More than 10 cards due</option>
                  <option value="always">Always remind daily</option>
                </select>
              </div>
              <MaterialToggle
                label="Vibrate"
                subtitle="Haptic feedback on review notifications"
                checked={settings.vibrateOnNotify ?? true}
                onChange={(v) => onUpdateSettings({ vibrateOnNotify: v })}
              />
              <MaterialToggle
                label="Blink light"
                subtitle="Flash notification indicator when cards are due"
                checked={settings.blinkLight ?? false}
                onChange={(v) => onUpdateSettings({ blinkLight: v })}
              />
            </>
          )}

          {activeCategory === "appearance" && (
            <>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">Themes</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Select AMOLED Black or Slate Dark theme
                  </div>
                </div>
                <select
                  value={settings.themeMode}
                  onChange={(e) =>
                    onUpdateSettings({
                      themeMode: e.target.value as "black" | "dark",
                    })
                  }
                  className="rounded-lg bg-[#202124] px-3 py-1.5 text-[14px] text-white focus:outline-none cursor-pointer"
                >
                  <option value="black">Black (AMOLED)</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <div className="py-3.5">
                <div className="text-[16px] text-white">Background</div>
                <div className="text-[13.5px] text-[#B0B3B8] mt-0.5">
                  Pure #000000 edge-to-edge AnkiDroid canvas
                </div>
              </div>
            </>
          )}

          {activeCategory === "controls" && (
            <>
              <MaterialToggle
                label="Gestures"
                subtitle="Swipe left/right in Reviewer to advance or rate cards"
                checked={settings.swipeGestures}
                onChange={(v) => onUpdateSettings({ swipeGestures: v })}
              />
              <MaterialToggle
                label="Tap card body to Show Answer"
                subtitle="Single tap anywhere on card front reveals the answer"
                checked={settings.tapCardToReveal}
                onChange={(v) => onUpdateSettings({ tapCardToReveal: v })}
              />
              <MaterialToggle
                label="Bluetooth"
                subtitle="Support Bluetooth remote / 8BitDo controller bindings"
                checked={settings.bluetoothControls ?? false}
                onChange={(v) => onUpdateSettings({ bluetoothControls: v })}
              />
              <div className="py-3.5">
                <div className="text-[16px] text-white">Keyboard</div>
                <div className="text-[13.5px] text-[#B0B3B8] mt-0.5">
                  Space = Show Answer / Good · 1–4 = Again / Hard / Good / Easy
                  · R = Audio · Z = Undo
                </div>
              </div>
            </>
          )}

          {activeCategory === "accessibility" && (
            <>
              <div className="py-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[16px] text-white">Card zoom</div>
                    <div className="text-[13.5px] text-[#B0B3B8]">
                      Scale flashcard front &amp; back font size
                    </div>
                  </div>
                  <span className="text-[14px] font-mono text-[#4FA3E3] tabular-nums">
                    {Math.round((settings.fontSizeScale || 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.4}
                  step={0.05}
                  value={settings.fontSizeScale || 1}
                  onChange={(e) =>
                    onUpdateSettings({
                      fontSizeScale: Number.parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-[#4FA3E3] cursor-pointer"
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[16px] text-white">
                    Answer button size
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Adjust touch height of Again / Hard / Good / Easy dock
                  </div>
                </div>
                <select
                  value={settings.answerButtonSize || "normal"}
                  onChange={(e) =>
                    onUpdateSettings({
                      answerButtonSize: e.target.value as
                        | "compact"
                        | "normal"
                        | "large",
                    })
                  }
                  className="rounded-lg bg-[#202124] px-3 py-1.5 text-[14px] text-white focus:outline-none cursor-pointer"
                >
                  <option value="compact">100% (Compact)</option>
                  <option value="normal">120% (Standard)</option>
                  <option value="large">150% (Large)</option>
                </select>
              </div>
            </>
          )}

          {activeCategory === "backups" && (
            <div className="py-3 space-y-4">
              <div className="flex items-center justify-between gap-4 py-1">
                <div>
                  <div className="text-[16px] text-white">Frequency</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Automatic snapshot interval (hours)
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={settings.backupFrequencyHours ?? 5}
                  onChange={(e) =>
                    onUpdateSettings({
                      backupFrequencyHours: Math.max(
                        1,
                        Number(e.target.value) || 5
                      ),
                    })
                  }
                  className="w-16 border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1 text-right text-[15.5px] text-white focus:outline-none tabular-nums"
                />
              </div>

              <div className="flex items-center justify-between py-1">
                <div>
                  <div className="text-[16px] text-white">Lifetime</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Retain latest 5 local snapshots ({backups.length}/5 used)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCreateBackup}
                  className="rounded-lg bg-[#202124] px-3 py-1.5 text-[13.5px] font-medium text-[#4FA3E3] hover:bg-[#2A2C30] cursor-pointer"
                >
                  Create backup
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onExportCollection}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#181A1D] px-3.5 py-2.5 text-[14px] text-white hover:bg-[#22252A] cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#4FA3E3]" />
                  <span>Export collection (.json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => importRef.current?.click()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#181A1D] px-3.5 py-2.5 text-[14px] text-white hover:bg-[#22252A] cursor-pointer"
                >
                  <Upload className="h-4 w-4 text-[#F59E0B]" />
                  <span>Restore backup (.json)</span>
                </button>
              </div>

              <input
                ref={importRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportCollectionJson(file);
                  e.target.value = "";
                }}
              />

              {backups.length > 0 && (
                <div className="space-y-2 pt-2">
                  {backups.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl bg-[#16181B] px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-[14.5px] text-white">
                          {b.label}
                        </div>
                        <div className="text-[12.5px] text-[#9AA0A6]">
                          {new Date(b.createdAt).toLocaleString()} •{" "}
                          {b.cardCount} cards
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreBackup(b)}
                        className="rounded-lg px-3 py-1 text-[13.5px] font-medium text-[#4FA3E3] hover:bg-white/[0.06] cursor-pointer"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeCategory === "advanced" && (
            <div className="py-2 divide-y divide-white/[0.06]">
              <button
                type="button"
                onClick={onCheckDatabase}
                className="flex w-full items-center justify-between py-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
              >
                <div>
                  <div className="text-[16px] text-white">Check database</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Verify collection integrity &amp; clean orphaned progress
                  </div>
                </div>
                <ShieldCheck className="h-5 w-5 text-[#57B864]" />
              </button>

              <button
                type="button"
                onClick={onEmptyCards}
                className="flex w-full items-center justify-between py-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
              >
                <div>
                  <div className="text-[16px] text-white">Empty cards</div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Remove empty custom cards ({mediaCount} media files)
                  </div>
                </div>
                <HardDrive className="h-5 w-5 text-[#4FA3E3]" />
              </button>

              <button
                type="button"
                onClick={() => apkgImportRef.current?.click()}
                className="flex w-full items-center justify-between py-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
              >
                <div>
                  <div className="text-[16px] text-white">
                    Import Anki Package (.apkg / .colpkg)
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Load any real .apkg or .colpkg deck with templates, CSS, and media
                  </div>
                </div>
                <Upload className="h-5 w-5 text-[#57B864]" />
              </button>

              <input
                ref={apkgImportRef}
                type="file"
                accept=".apkg,.colpkg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportApkgFile(file);
                  e.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => textImportRef.current?.click()}
                className="flex w-full items-center justify-between py-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
              >
                <div>
                  <div className="text-[16px] text-white">
                    Import Anki text / CSV / TSV / JSON
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Load external deck exports or flashcard JSON into collection
                  </div>
                </div>
                <Upload className="h-5 w-5 text-[#4FA3E3]" />
              </button>

              <input
                ref={textImportRef}
                type="file"
                accept=".txt,.tsv,.csv,.json,text/plain,text/csv,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.name.toLowerCase().endsWith(".json")) {
                      onImportCollectionJson(file);
                    } else {
                      onImportAnkiPlainText(file);
                    }
                  }
                  e.target.value = "";
                }}
              />

              {onOpenNoteTypeManager && (
                <button
                  type="button"
                  onClick={onOpenNoteTypeManager}
                  className="flex w-full items-center justify-between py-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
                >
                  <div>
                    <div className="text-[16px] text-white">
                      Manage note types &amp; CSS
                    </div>
                    <div className="text-[13.5px] text-[#B0B3B8]">
                      Add/edit custom note types, fields, HTML templates &amp; CSS
                    </div>
                  </div>
                  <HardDrive className="h-5 w-5 text-[#A855F7]" />
                </button>
              )}

              <button
                type="button"
                onClick={onRequestResetAll}
                className="flex w-full items-center justify-between py-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
              >
                <div>
                  <div className="text-[16px] text-[#FCA5A5]">
                    Reset collection
                  </div>
                  <div className="text-[13.5px] text-[#B0B3B8]">
                    Clear all review history, custom decks, and daily stats
                  </div>
                </div>
                <RotateCcw className="h-5 w-5 text-[#E05252]" />
              </button>
            </div>
          )}

          {activeCategory === "about" && (
            <div className="py-4 space-y-4">
              <div>
                <div className="text-[16px] text-white">AnkiDroid Studio</div>
                <div className="text-[13.5px] text-[#B0B3B8] mt-0.5">
                  Version 2.18-compatible SRS Engine
                </div>
              </div>
              <div>
                <div className="text-[16px] text-white">
                  Scheduling Algorithms
                </div>
                <div className="text-[13.5px] text-[#B0B3B8] mt-0.5">
                  Dual FSRS-4.5 (Desired Retention) &amp; Classic SM-2
                </div>
              </div>
              <div>
                <div className="text-[16px] text-white">
                  Local Storage &amp; Media
                </div>
                <div className="text-[13.5px] text-[#B0B3B8] mt-0.5">
                  {mediaCount} collection.media asset(s) • {backups.length}{" "}
                  local snapshot(s)
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ============================================================================
     MAIN SETTINGS SCREEN — Exact Match to Attached Screenshots
     ============================================================================ */
  return (
    <div className="flex-1 flex flex-col w-full min-h-screen bg-[#000000] text-white">
      {/* Top Bar (shows compact "Settings" next to ← once scrolled, matching Screenshot 1) */}
      <header className="sticky top-0 z-20 flex h-[56px] shrink-0 items-center gap-3 bg-[#000000] px-1.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Decks"
          className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
        >
          <ArrowLeft className="h-[22px] w-[22px]" />
        </button>
        {scrolledHeader && (
          <h1 className="text-[20px] font-normal text-white">Settings</h1>
        )}
      </header>

      <div className="w-full max-w-2xl pb-12">
        {/* Large Material 3 Title + Rounded Pill Search Bar (Screenshot 2) */}
        <div className="px-4 pt-1 pb-3 space-y-5">
          <h1 className="text-[32px] font-normal leading-tight tracking-tight text-white">
            Settings
          </h1>

          <div className="flex items-center gap-3.5 rounded-full bg-[#24262A] px-4 py-3">
            <Search className="h-[20px] w-[20px] shrink-0 text-[#C4C7C5]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Search settings"
              className="w-full bg-transparent text-[16px] text-white placeholder-[#9AA0A6] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Exact 11 AnkiDroid Settings Categories List */}
        <div className="pt-2">
          {filteredCategories.length === 0 ? (
            <div className="px-6 py-10 text-center text-[15px] text-[#9AA0A6]">
              No matching settings for &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            filteredCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCategory(item.id)}
                className="flex w-full items-center gap-5 px-5 py-[15px] text-left hover:bg-white/[0.05] active:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-normal leading-snug text-white">
                    {item.title}
                  </span>
                  {item.subtitle && (
                    <span className="mt-0.5 block text-[13.5px] font-normal leading-snug text-[#B0B3B8]">
                      {item.subtitle}
                    </span>
                  )}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
