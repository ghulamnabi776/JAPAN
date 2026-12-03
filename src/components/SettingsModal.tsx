import {
  Check,
  Eye,
  Image,
  Layers,
  Moon,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Type,
  X,
} from "lucide-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { ExplanationLang } from "../types/grammar";
import {
  DEFAULT_APP_SETTINGS,
  GLASS_PRESETS,
  type AppSettings,
  type GlassPreset,
} from "../types/settings";
import { ACCENT_THEME_OPTIONS } from "../utils/settingsTheme";

interface SliderRowProps {
  id: string;
  label: string;
  valueLabel: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

function SliderRow({
  id,
  label,
  valueLabel,
  hint,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  onChange,
}: SliderRowProps) {
  return (
    <div className={disabled ? "opacity-45 pointer-events-none" : ""}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]"
        >
          {label}
        </label>
        <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-[var(--font-mono)] text-[11px] font-semibold text-[#6D28D9] tabular-nums dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#C4B5FD]">
          {valueLabel}
        </span>
      </div>
      {hint && (
        <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
          {hint}
        </p>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#6D28D9] dark:bg-[#2E0D6B] dark:accent-[#A78BFA]"
      />
    </div>
  );
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: Dispatch<SetStateAction<AppSettings>>;
  onResetSettings: () => void;
  isDark: boolean;
  onToggleTheme: (nextDark: boolean) => void;
  showFurigana: boolean;
  onToggleFurigana: (next: boolean) => void;
  explanationLang: ExplanationLang;
  onChangeExplanationLang: (lang: ExplanationLang) => void;
  onReplayIntro?: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  isDark,
  onToggleTheme,
  showFurigana,
  onToggleFurigana,
  explanationLang,
  onChangeExplanationLang,
  onReplayIntro,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<"glass" | "backdrop" | "study">(
    "glass"
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyPreset = (preset: GlassPreset) => {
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

  const isDefault =
    JSON.stringify(settings) === JSON.stringify(DEFAULT_APP_SETTINGS);

  const tabs = [
    { id: "glass" as const, label: "Glass & Blur", icon: Layers },
    { id: "backdrop" as const, label: "Background & Theme", icon: Image },
    { id: "study" as const, label: "Study & Text", icon: Type },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-3 sm:p-5 dark:bg-[#090018]/65"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-[#34176E] dark:bg-[#10002B]/95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-[#34176E]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6D28D9]/25 bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA]/35 dark:bg-[#8B5CF6]/20 dark:text-[#C4B5FD]">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="settings-modal-title"
                  className="font-[var(--font-display)] text-lg font-semibold text-slate-900 sm:text-xl dark:text-[#F5F3FF]"
                >
                  Studio Settings
                </h2>
                <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#C4B5FD]">
                  {settings.glassPreset === "custom"
                    ? "Custom Glass"
                    : GLASS_PRESETS.find((p) => p.id === settings.glassPreset)
                        ?.name}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C4B5FD]/85">
                Live controls — adjust blur, glass transparency, background &amp;
                study options
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="cursor-pointer flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-[#34176E] dark:bg-[#1A0640] dark:text-[#C4B5FD] dark:hover:text-[#F5F3FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-2.5 sm:px-6 dark:border-[#34176E] dark:bg-[#150436]">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-[#34176E] dark:bg-[#1A0640]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${isActive ? "bg-white text-slate-900 shadow-xs dark:bg-[#34176E] dark:text-[#F5F3FF] dark:shadow-none" : "text-slate-600 hover:text-slate-900 dark:text-[#C4B5FD] dark:hover:text-[#F5F3FF]"}`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {activeTab === "glass" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                  Glass Style Presets
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {GLASS_PRESETS.map((preset) => {
                    const active = settings.glassPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`cursor-pointer flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${active ? "border-[#6D28D9] bg-[#6D28D9]/[0.06] dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20" : "border-slate-200 bg-slate-50/75 hover:bg-slate-100 dark:border-[#34176E] dark:bg-[#1A0640]/85 dark:hover:bg-[#240A54]"}`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white font-[var(--font-jp)] text-xs font-bold text-[#6D28D9] dark:border-[#34176E] dark:bg-[#10002B] dark:text-[#C4B5FD]">
                          {preset.jpName}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                              {preset.name}
                            </span>
                            {active && (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-[#C4B5FD]/80">
                            {preset.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#34176E] dark:bg-[#1A0640]/70">
                <SliderRow
                  id="slider-glass-blur"
                  label="Glass Blur Intensity"
                  valueLabel={`${settings.glassBlur}px`}
                  hint="Controls frosted backdrop blur behind cards, header, and filter boxes"
                  value={settings.glassBlur}
                  min={0}
                  max={28}
                  onChange={(v) => updateGlassField("glassBlur", v)}
                />
                <SliderRow
                  id="slider-glass-opacity"
                  label="Glass Surface Opacity"
                  valueLabel={`${settings.glassOpacity}%`}
                  hint="Lower = ultra-transparent glass; higher = solid readable paper"
                  value={settings.glassOpacity}
                  min={20}
                  max={96}
                  onChange={(v) => updateGlassField("glassOpacity", v)}
                />
                <SliderRow
                  id="slider-glass-border"
                  label="Glass Border Edge Glow"
                  valueLabel={`${settings.glassBorderOpacity}%`}
                  hint="Brightness of frosted white edge highlights around cards & squares"
                  value={settings.glassBorderOpacity}
                  min={0}
                  max={100}
                  onChange={(v) => updateGlassField("glassBorderOpacity", v)}
                />
                <SliderRow
                  id="slider-glass-saturation"
                  label="Backdrop Color Vibrancy (Saturation)"
                  valueLabel={`${settings.glassSaturation}%`}
                  hint="Enhances sakura & pagoda colors glowing through frosted panels"
                  value={settings.glassSaturation}
                  min={80}
                  max={180}
                  step={5}
                  onChange={(v) => updateGlassField("glassSaturation", v)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                    Corner Roundness
                  </h3>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "sharp", label: "Sharp" },
                        { id: "classic", label: "Classic" },
                        { id: "soft", label: "Soft" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            cornerStyle: opt.id,
                          }))
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${settings.cornerStyle === opt.id ? "border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] font-semibold dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20 dark:text-[#DDD6FE]" : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#34176E] dark:bg-[#1A0640] dark:text-[#C4B5FD]"}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                    Glass Shadow Depth
                  </h3>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "flat", label: "Flat" },
                        { id: "subtle", label: "Subtle" },
                        { id: "elevated", label: "Deep" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateGlassField("shadowDepth", opt.id)}
                        className={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${settings.shadowDepth === opt.id ? "border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] font-semibold dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20 dark:text-[#DDD6FE]" : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#34176E] dark:bg-[#1A0640] dark:text-[#C4B5FD]"}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "backdrop" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                  Japanese Theme Mode
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleTheme(false)}
                    className={`cursor-pointer flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${!isDark ? "border-[#6D28D9] bg-[#6D28D9]/[0.06]" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-[#34176E] dark:bg-[#1A0640]"}`}
                  >
                    <Sun className="h-4 w-4 text-[#6D28D9]" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                        Silver Matte (Light)
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                        Soft matte silver &amp; slate ink
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTheme(true)}
                    className={`cursor-pointer flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${isDark ? "border-[#6D28D9] bg-[#6D28D9]/[0.06] dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-[#34176E] dark:bg-[#1A0640]"}`}
                  >
                    <Moon className="h-4 w-4 text-[#A78BFA]" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                        Dark Amethyst (Dark)
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                        Deep amethyst &amp; violet glow
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                  Primary Action Accent
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {ACCENT_THEME_OPTIONS.map((accent) => {
                    const active = settings.accentTheme === accent.id;
                    return (
                      <button
                        key={accent.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            accentTheme: accent.id,
                          }))
                        }
                        className={`cursor-pointer flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${active ? "border-[#6D28D9] bg-[#6D28D9]/[0.08] dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-[#34176E] dark:bg-[#1A0640]"}`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-white/60 shadow-2xs"
                          style={{ backgroundColor: accent.swatch }}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                            {accent.label}
                          </div>
                          <div className="text-[10px] text-slate-600 dark:text-[#C4B5FD]/80">
                            {accent.jpLabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#34176E] dark:bg-[#1A0640]/70">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                      Show Japanese Cultural Photo
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                      Toggle pagoda &amp; sakura background illustration
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.showBgImage}
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        showBgImage: !prev.showBgImage,
                      }))
                    }
                    className={`cursor-pointer relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${settings.showBgImage ? "border-[#6D28D9] bg-[#6D28D9] dark:border-[#8B5CF6] dark:bg-[#8B5CF6]" : "border-slate-300 bg-slate-200 dark:border-[#34176E] dark:bg-[#240A54]"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${settings.showBgImage ? "translate-x-5.5" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <SliderRow
                  id="slider-bg-visibility"
                  label="Background Photo Visibility"
                  valueLabel={`${settings.bgVisibility}%`}
                  hint="Higher = brighter, more vivid pagoda & cherry blossoms"
                  value={settings.bgVisibility}
                  min={15}
                  max={100}
                  disabled={!settings.showBgImage}
                  onChange={(v) =>
                    onUpdateSettings((prev) => ({ ...prev, bgVisibility: v }))
                  }
                />
                <SliderRow
                  id="slider-bg-blur"
                  label="Background Photo Blur (Depth)"
                  valueLabel={`${settings.bgBlur}px`}
                  hint="Soften the photo itself for extra calm focus"
                  value={settings.bgBlur}
                  min={0}
                  max={12}
                  disabled={!settings.showBgImage}
                  onChange={(v) =>
                    onUpdateSettings((prev) => ({ ...prev, bgBlur: v }))
                  }
                />
                <SliderRow
                  id="slider-bg-wash"
                  label="Background Soft Tint / Fadedness"
                  valueLabel={`${settings.bgWashOpacity}%`}
                  hint="Controls the white / dark amethyst haze over the photo"
                  value={settings.bgWashOpacity}
                  min={0}
                  max={65}
                  disabled={!settings.showBgImage}
                  onChange={(v) =>
                    onUpdateSettings((prev) => ({ ...prev, bgWashOpacity: v }))
                  }
                />
              </div>

              {onReplayIntro && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#34176E] dark:bg-[#1A0640]/70">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                      Welcome Intro Transition
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                      Replay the 3D light-trail opening and NIHONGO reveal
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onReplayIntro}
                    className="cursor-pointer inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#C4B5FD] dark:hover:bg-[#34176E]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Replay Intro</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "study" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                  Default Explanation Language
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      { id: "all", label: "All (3 Langs)" },
                      { id: "en", label: "English" },
                      { id: "ur", label: "اردو (Urdu)" },
                      { id: "sd", label: "سنڌي (Sindhi)" },
                    ] as const
                  ).map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => onChangeExplanationLang(lang.id)}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${explanationLang === lang.id ? "border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] font-semibold dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20 dark:text-[#DDD6FE]" : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#34176E] dark:bg-[#1A0640] dark:text-[#C4B5FD]"}`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A78BFA]">
                  Japanese Text Size (Kanji &amp; Examples)
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      { id: "compact", label: "Compact (92%)" },
                      { id: "standard", label: "Standard (100%)" },
                      { id: "large", label: "Large (112%)" },
                      { id: "xlarge", label: "XL (124%)" },
                    ] as const
                  ).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          jpTextSize: sz.id,
                        }))
                      }
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${settings.jpTextSize === sz.id ? "border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] font-semibold dark:border-[#A78BFA] dark:bg-[#8B5CF6]/20 dark:text-[#DDD6FE]" : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#34176E] dark:bg-[#1A0640] dark:text-[#C4B5FD]"}`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#34176E] dark:bg-[#1A0640]/70">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Eye className="mt-0.5 h-4 w-4 text-[#6D28D9] dark:text-[#A78BFA]" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                        Furigana Readings (振り仮名)
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                        Show small hiragana pronunciation above kanji in examples
                        &amp; quizzes
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showFurigana}
                    onClick={() => onToggleFurigana(!showFurigana)}
                    className={`cursor-pointer relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${showFurigana ? "border-[#6D28D9] bg-[#6D28D9] dark:border-[#8B5CF6] dark:bg-[#8B5CF6]" : "border-slate-300 bg-slate-200 dark:border-[#34176E] dark:bg-[#240A54]"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${showFurigana ? "translate-x-5.5" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-3.5 dark:border-[#34176E] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                      Show Romaji Pronunciation
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                      Display Latin romaji readings in grammar headers, examples
                      &amp; flashcards
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.showRomaji}
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        showRomaji: !prev.showRomaji,
                      }))
                    }
                    className={`cursor-pointer relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${settings.showRomaji ? "border-[#6D28D9] bg-[#6D28D9] dark:border-[#8B5CF6] dark:bg-[#8B5CF6]" : "border-slate-300 bg-slate-200 dark:border-[#34176E] dark:bg-[#240A54]"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${settings.showRomaji ? "translate-x-5.5" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-3.5 dark:border-[#34176E] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-[#F5F3FF]">
                      Reduced Motion
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-[#C4B5FD]/80">
                      Disable UI transitions for instant snappy switching
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.reducedMotion}
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        reducedMotion: !prev.reducedMotion,
                      }))
                    }
                    className={`cursor-pointer relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${settings.reducedMotion ? "border-[#6D28D9] bg-[#6D28D9] dark:border-[#8B5CF6] dark:bg-[#8B5CF6]" : "border-slate-300 bg-slate-200 dark:border-[#34176E] dark:bg-[#240A54]"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${settings.reducedMotion ? "translate-x-5.5" : "translate-x-1"}`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6 dark:border-[#34176E] dark:bg-[#150436]">
          <button
            type="button"
            disabled={isDefault}
            onClick={onResetSettings}
            className="cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#C4B5FD] dark:hover:text-[#F5F3FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="accent-primary-btn cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-xl px-5 text-xs font-semibold shadow-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
