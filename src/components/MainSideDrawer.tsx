import {
  ArrowLeft,
  ChevronRight,
  Download,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { ExplanationLang } from "../types/grammar";
import {
  GLASS_PRESETS,
  type AppSettings,
  type CornerStyle,
  type GlassPreset,
  type JpTextSize,
  type MainCoreDensity,
  type MainCoreGlow,
  type MainCorePalette,
  type MainCoreSettings,
  type ShadowDepth,
} from "../types/settings";
import type { StudioSectionId } from "../types/studio";
import { speakJapanese } from "../utils/speech";
import { PWAInstallButton } from "./PWAInstallButton";

interface MainSideDrawerProps {
  isOpen: boolean;
  initialView?: "menu" | "settings";
  onClose: () => void;
  activeSection: StudioSectionId | null;
  onOpenSection: (section: StudioSectionId | null) => void;
  isDark: boolean;
  onToggleDark: () => void;
  mainCore: MainCoreSettings;
  onUpdateCore: <K extends keyof MainCoreSettings>(
    key: K,
    value: MainCoreSettings[K]
  ) => void;
  settings: AppSettings;
  onUpdateSettings: Dispatch<SetStateAction<AppSettings>>;
  onResetAll: () => void;
  showFurigana: boolean;
  onToggleFurigana: () => void;
  explanationLang: ExplanationLang;
  onChangeLang: (lang: ExplanationLang) => void;
  uiMuted: boolean;
  onToggleSound: () => void;
  onOpenDownload: () => void;
  onOpenFullSettings: () => void;
  onReplayIntro: () => void;
}

interface ToggleRowProps {
  label: string;
  hint?: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, hint, checked, onToggle }: ToggleRowProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={checked}
      className="lj-drawer-card w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left cursor-pointer"
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold leading-snug">{label}</div>
        {hint && (
          <div className="text-[11px] text-[var(--lj-muted)] mt-0.5 leading-snug">
            {hint}
          </div>
        )}
      </div>
      <span
        aria-hidden="true"
        className={`lj-switch-track ${checked ? "is-on" : ""}`}
      >
        <span className="lj-switch-knob" />
      </span>
    </button>
  );
}

interface DrawerSliderRowProps {
  id: string;
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

function DrawerSliderRow({
  id,
  label,
  valueLabel,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  onChange,
}: DrawerSliderRowProps) {
  return (
    <div className={disabled ? "opacity-45 pointer-events-none" : ""}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-semibold">
          {label}
        </label>
        <span className="font-[var(--font-mono)] text-[11px] font-semibold text-[var(--lj-accent)] tabular-nums">
          {valueLabel}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lj-neu-range mt-2"
      />
    </div>
  );
}

const NAV_LIST: Array<{
  id: StudioSectionId | null;
  num: string;
  label: string;
  jp: string;
  badge: string;
}> = [
  { id: null, num: "01", label: "Home", jp: "ホーム", badge: "Overview" },
  { id: "bunpo", num: "02", label: "Bunpo", jp: "文法", badge: "Grammar" },
  { id: "tango", num: "03", label: "Tango", jp: "単語", badge: "Kanji & Words" },
  { id: "dokkai", num: "04", label: "Dokkai", jp: "読解", badge: "300 Stories" },
  { id: "choukai", num: "05", label: "Choukai", jp: "聴解", badge: "Video & Subs" },
];

export function MainSideDrawer({
  isOpen,
  initialView = "menu",
  onClose,
  activeSection,
  onOpenSection,
  isDark,
  onToggleDark,
  mainCore,
  onUpdateCore,
  settings,
  onUpdateSettings,
  onResetAll,
  showFurigana,
  onToggleFurigana,
  explanationLang,
  onChangeLang,
  uiMuted,
  onToggleSound,
  onOpenDownload,
  onOpenFullSettings,
  onReplayIntro,
}: MainSideDrawerProps) {
  const [drawerView, setDrawerView] = useState<"menu" | "settings">(
    initialView
  );

  useEffect(() => {
    if (isOpen) setDrawerView(initialView);
  }, [isOpen, initialView]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const speakSample = () => {
    speakJapanese(
      "日本語の勉強を始めましょう",
      Number(mainCore.speechRate) || 0.92
    );
  };

  const applyGlassPreset = (preset: GlassPreset) => {
    onUpdateSettings((prev) => ({
      ...prev,
      glassPreset: preset.id,
      ...preset.values,
    }));
  };

  const updateGlassField = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    onUpdateSettings((prev) => ({
      ...prev,
      glassPreset: "custom",
      [key]: value,
    }));
  };

  return (
    <div
      className={`lj-drawer-root ${isOpen ? "is-open" : ""}`}
      aria-hidden={!isOpen}
    >
      <div onClick={onClose} className="lj-drawer-backdrop" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Nihongo Navigation and Site Customization"
        className="lj-drawer-panel"
      >
        <div className="lj-drawer-head">
          <div className="flex items-center gap-2.5 min-w-0">
            {drawerView === "settings" ? (
              <button
                type="button"
                onClick={() => setDrawerView("menu")}
                aria-label="Back to navigation menu"
                className="lj-icon-btn"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <span className="lj-neu-medallion lj-neu-medallion--sm font-[var(--font-jp)]">
                語
              </span>
            )}
            <div className="min-w-0">
              <div className="font-[var(--font-display)] text-sm font-bold tracking-[0.06em] uppercase truncate">
                {drawerView === "settings" ? "Customize Site" : "Nihongo Studio"}
              </div>
              <div className="text-[10px] text-[var(--lj-muted)] truncate">
                {drawerView === "settings"
                  ? "Theme · Depth · Study"
                  : "Navigation & Controls"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lj-icon-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 pt-3 pb-1 shrink-0">
          <div className="lj-drawer-well grid grid-cols-2 gap-1.5 p-1.5">
            <button
              type="button"
              onClick={() => setDrawerView("menu")}
              className={`lj-seg-btn py-2 px-3 rounded-xl text-xs cursor-pointer ${drawerView === "menu" ? "is-active" : ""}`}
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => setDrawerView("settings")}
              className={`lj-seg-btn py-2 px-3 rounded-xl text-xs cursor-pointer ${drawerView === "settings" ? "is-active" : ""}`}
            >
              Customize
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
          {drawerView === "menu" ? (
            <>
              <div className="flex flex-col gap-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lj-muted)] px-1">
                  Study Pillars
                </div>
                {NAV_LIST.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={String(item.id)}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSection(item.id);
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left text-sm cursor-pointer ${isActive ? "lj-drawer-card lj-drawer-card--active" : "lj-drawer-card"}`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="lj-neu-medallion lj-neu-medallion--sm">
                          {item.num}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold text-xs tracking-wide uppercase truncate">
                            {item.label} · {item.jp}
                          </span>
                          <span className="block text-[10px] text-[var(--lj-muted)]">
                            {item.badge}
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lj-muted)] px-1">
                  Quick Site Controls
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onToggleDark}
                    className="lj-drawer-card px-3 py-3 text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isDark ? (
                      <Sun className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Moon className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{isDark ? "Light Matte" : "Dark Mode"}</span>
                  </button>
                  <button
                    type="button"
                    data-audio-toggle="true"
                    onClick={onToggleSound}
                    className="lj-drawer-card px-3 py-3 text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
                  >
                    {uiMuted ? (
                      <VolumeX className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{uiMuted ? "Muted" : "Sound On"}</span>
                  </button>
                </div>

                <ToggleRow
                  label="Sunlight Shadow"
                  hint="Dappled natural light over cards"
                  checked={mainCore.sunlightShadow}
                  onToggle={() =>
                    onUpdateCore("sunlightShadow", !mainCore.sunlightShadow)
                  }
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDrawerView("settings")}
                    className="lj-drawer-card px-3 py-3 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                    <span>Customize</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDownload();
                    }}
                    className="lj-drawer-card px-3 py-3 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>Export</span>
                  </button>
                </div>

                <PWAInstallButton />
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-5 pb-4">
              {/* 1. Theme & Surface */}
              <div className="flex flex-col gap-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lj-muted)] px-1">
                  Theme &amp; Surface
                </div>

                <ToggleRow
                  label="Dark Mode"
                  hint="Silver Matte Light & Dark Amethyst"
                  checked={isDark}
                  onToggle={onToggleDark}
                />

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">Color Palette</div>
                  <div className="lj-drawer-well grid grid-cols-2 gap-1.5 p-1.5">
                    {(
                      [
                        ["amethyst", "Silver / Amethyst"],
                        ["indigo", "Slate / Indigo"],
                        ["matcha", "Sage / Matcha"],
                        ["kintsugi", "Stone / Gold"],
                      ] as Array<[MainCorePalette, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateCore("palette", id)}
                        className={`lj-seg-btn py-2 px-2 rounded-lg text-[11px] cursor-pointer whitespace-nowrap truncate ${mainCore.palette === id ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">
                    Switch &amp; Highlight Glow
                  </div>
                  <div className="lj-drawer-well grid grid-cols-5 gap-1 p-1.5">
                    {(
                      [
                        ["slate", "Mono"],
                        ["blue", "Blue"],
                        ["violet", "Violet"],
                        ["teal", "Teal"],
                        ["amber", "Gold"],
                      ] as Array<[MainCoreGlow, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateCore("glowColor", id)}
                        className={`lj-seg-btn py-1.5 px-1 rounded-lg text-[10px] cursor-pointer whitespace-nowrap ${mainCore.glowColor === id ? "is-glow-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <ToggleRow
                  label="Sunlight Foliage Shadow"
                  hint="Soft dappled shadow cast over cards"
                  checked={mainCore.sunlightShadow}
                  onToggle={() =>
                    onUpdateCore("sunlightShadow", !mainCore.sunlightShadow)
                  }
                />

                <ToggleRow
                  label="Monochrome Card Artwork"
                  hint="Silver matte filter vs full color"
                  checked={mainCore.monochromeMedia}
                  onToggle={() =>
                    onUpdateCore("monochromeMedia", !mainCore.monochromeMedia)
                  }
                />

                <ToggleRow
                  label="Japanese Washi Grain"
                  hint="Subtle fine paper dot texture"
                  checked={mainCore.washiTexture}
                  onToggle={() =>
                    onUpdateCore("washiTexture", !mainCore.washiTexture)
                  }
                />

                <ToggleRow
                  label="Smooth Animations"
                  hint="Card hover lift & portal transitions"
                  checked={!settings.reducedMotion}
                  onToggle={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      reducedMotion: !prev.reducedMotion,
                    }))
                  }
                />
              </div>

              {/* 2. Neumorphic Geometry & Layout */}
              <div className="flex flex-col gap-2.5 pt-2">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lj-muted)] px-1">
                  Neumorphic Shape &amp; Layout
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">Corner Roundness</div>
                  <div className="lj-drawer-well grid grid-cols-3 gap-1.5 p-1.5">
                    {(
                      [
                        ["sharp", "Sharp"],
                        ["classic", "Classic"],
                        ["soft", "Soft Pill"],
                      ] as Array<[CornerStyle, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            cornerStyle: id,
                          }))
                        }
                        className={`lj-seg-btn py-1.5 px-2 rounded-lg text-[11px] cursor-pointer whitespace-nowrap ${settings.cornerStyle === id ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">
                    Shadow &amp; Emboss Depth
                  </div>
                  <div className="lj-drawer-well grid grid-cols-3 gap-1.5 p-1.5">
                    {(
                      [
                        ["flat", "Flat"],
                        ["subtle", "Balanced"],
                        ["elevated", "Deep"],
                      ] as Array<[ShadowDepth, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateGlassField("shadowDepth", id)}
                        className={`lj-seg-btn py-1.5 px-2 rounded-lg text-[11px] cursor-pointer whitespace-nowrap ${settings.shadowDepth === id ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">Card Spacing</div>
                  <div className="lj-drawer-well grid grid-cols-3 gap-1.5 p-1.5">
                    {(
                      [
                        ["compact", "Compact"],
                        ["comfortable", "Standard"],
                        ["spacious", "Spacious"],
                      ] as Array<[MainCoreDensity, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateCore("cardDensity", id)}
                        className={`lj-seg-btn py-1.5 px-2 rounded-lg text-[11px] cursor-pointer whitespace-nowrap ${mainCore.cardDensity === id ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">
                    Japanese Text Size
                  </div>
                  <div className="lj-drawer-well grid grid-cols-4 gap-1 p-1.5">
                    {(
                      [
                        ["compact", "92%"],
                        ["standard", "100%"],
                        ["large", "112%"],
                        ["xlarge", "124%"],
                      ] as Array<[JpTextSize, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            jpTextSize: id,
                          }))
                        }
                        className={`lj-seg-btn py-1.5 px-1 rounded-lg text-[11px] tabular-nums cursor-pointer ${settings.jpTextSize === id ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Glass & Backdrop Tuning */}
              <div className="flex flex-col gap-2.5 pt-2">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lj-muted)] px-1">
                  Glass &amp; Backdrop Tuning
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">Surface Preset</div>
                  <div className="lj-drawer-well grid grid-cols-2 gap-1.5 p-1.5">
                    {GLASS_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyGlassPreset(preset)}
                        className={`lj-seg-btn py-1.5 px-2 rounded-lg text-[11px] cursor-pointer whitespace-nowrap truncate ${settings.glassPreset === preset.id ? "is-active" : ""}`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lj-drawer-card p-3.5 flex flex-col gap-3.5">
                  <DrawerSliderRow
                    id="drawer-glass-blur"
                    label="Panel Blur"
                    valueLabel={`${settings.glassBlur}px`}
                    value={settings.glassBlur}
                    min={0}
                    max={28}
                    onChange={(v) => updateGlassField("glassBlur", v)}
                  />
                  <DrawerSliderRow
                    id="drawer-glass-opacity"
                    label="Surface Opacity"
                    valueLabel={`${settings.glassOpacity}%`}
                    value={settings.glassOpacity}
                    min={20}
                    max={96}
                    onChange={(v) => updateGlassField("glassOpacity", v)}
                  />
                  <DrawerSliderRow
                    id="drawer-bg-visibility"
                    label="Backdrop Artwork"
                    valueLabel={
                      settings.showBgImage
                        ? `${settings.bgVisibility}%`
                        : "Off"
                    }
                    value={settings.bgVisibility}
                    min={15}
                    max={100}
                    disabled={!settings.showBgImage}
                    onChange={(v) =>
                      onUpdateSettings((prev) => ({ ...prev, bgVisibility: v }))
                    }
                  />
                </div>
              </div>

              {/* 4. Study & Audio */}
              <div className="flex flex-col gap-2.5 pt-2">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--lj-muted)] px-1">
                  Study &amp; Audio
                </div>

                <ToggleRow
                  label="Show Furigana"
                  hint="Hiragana readings above Kanji"
                  checked={showFurigana}
                  onToggle={onToggleFurigana}
                />
                <ToggleRow
                  label="Show Romaji"
                  hint="Latin pronunciation guide"
                  checked={settings.showRomaji}
                  onToggle={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      showRomaji: !prev.showRomaji,
                    }))
                  }
                />
                <ToggleRow
                  label="UI Sound Effects"
                  hint="Tactile tap and chime audio"
                  checked={!uiMuted}
                  onToggle={onToggleSound}
                />

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="text-xs font-semibold">
                    Explanation Language
                  </div>
                  <div className="lj-drawer-well grid grid-cols-4 gap-1 p-1.5">
                    {(
                      [
                        ["all", "All"],
                        ["en", "EN"],
                        ["ur", "اردو"],
                        ["sd", "سنڌي"],
                      ] as Array<[ExplanationLang, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeLang(id)}
                        className={`lj-seg-btn py-1.5 px-1.5 rounded-lg text-[11px] cursor-pointer ${explanationLang === id ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lj-drawer-card p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">
                      Pronunciation Speed
                    </span>
                    <button
                      type="button"
                      onClick={speakSample}
                      className="text-[11px] font-semibold cursor-pointer underline text-[var(--lj-accent)] bg-transparent border-0 p-0"
                    >
                      Test Voice
                    </button>
                  </div>
                  <div className="lj-drawer-well grid grid-cols-3 gap-1.5 p-1.5">
                    {(
                      [
                        [0.7, "0.7x Slow"],
                        [0.92, "Normal"],
                        [1.15, "1.15x Fast"],
                      ] as Array<[number, string]>
                    ).map(([rate, label]) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => onUpdateCore("speechRate", rate)}
                        className={`lj-seg-btn py-1.5 px-1.5 rounded-lg text-[11px] tabular-nums cursor-pointer whitespace-nowrap ${Math.abs(Number(mainCore.speechRate) - rate) < 0.02 ? "is-active" : ""}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Actions */}
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onOpenFullSettings}
                  className="lj-drawer-card w-full px-3.5 py-3 text-xs font-semibold cursor-pointer flex items-center justify-between gap-2"
                >
                  <span>Full Studio Settings Modal</span>
                  <SlidersHorizontal className="h-3.5 w-3.5 opacity-70" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReplayIntro();
                  }}
                  className="lj-drawer-card w-full px-3.5 py-3 text-xs font-semibold cursor-pointer"
                >
                  Replay Intro Animation
                </button>
                <button
                  type="button"
                  onClick={onResetAll}
                  className="lj-drawer-card w-full px-3.5 py-3 text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset All Settings to Default</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
