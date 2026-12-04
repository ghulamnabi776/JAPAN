import { DEFAULT_PROGRESS, type StudyProgress } from "../types/progress";
import {
  DEFAULT_APP_SETTINGS,
  type AccentTheme,
  type AppSettings,
  type CornerStyle,
  type JpTextSize,
  type MainCoreSettings,
  type ShadowDepth,
} from "../types/settings";

export const SETTINGS_STORAGE_KEY = "bunpou_studio_settings_v2";
export const MAIN_CORE_KEY = "nihongo_main_core_settings_v1";
export const PROGRESS_STORAGE_KEY = "bunpou_studio_progress_v1";
export const FURIGANA_STORAGE_KEY = "bunpou_studio_furigana_v1";
export const LANG_STORAGE_KEY = "bunpou_studio_lang_v1";
export const SELECTED_RULES_STORAGE_KEY = "bunpou_studio_selected_rules_v1";
export const THEME_STORAGE_KEY = "nihongo_studio_theme_v2";

export const DEFAULT_MAIN_CORE: MainCoreSettings = {
  palette: "amethyst",
  glowColor: "slate",
  washiTexture: true,
  sunlightShadow: true,
  monochromeMedia: true,
  cardDensity: "comfortable",
  speechRate: 0.92,
  fontStyle: "editorial",
  transitionSpeed: "smooth",
  skipIntroOnStart: false,
};

export interface AccentPalette {
  lightBtn: string;
  lightHover: string;
  lightText: string;
  darkBtn: string;
  darkHover: string;
  darkText: string;
}

export const ACCENT_PALETTES: Record<AccentTheme, AccentPalette> = {
  shu: {
    lightBtn: "#B9382C",
    lightHover: "#9E2E24",
    lightText: "#B9382C",
    darkBtn: "#D44D40",
    darkHover: "#E06357",
    darkText: "#E86F68",
  },
  aizome: {
    lightBtn: "#1D3557",
    lightHover: "#152844",
    lightText: "#1D3557",
    darkBtn: "#4E7AC7",
    darkHover: "#648ED8",
    darkText: "#7AA7F9",
  },
  matcha: {
    lightBtn: "#2A6B4E",
    lightHover: "#21553D",
    lightText: "#2A6B4E",
    darkBtn: "#3FA375",
    darkHover: "#4CC38A",
    darkText: "#4CC38A",
  },
  kintsugi: {
    lightBtn: "#9A6715",
    lightHover: "#7D520E",
    lightText: "#8E5B13",
    darkBtn: "#C9963B",
    darkHover: "#E6B85C",
    darkText: "#E6B85C",
  },
};

export const ACCENT_THEME_OPTIONS: Array<{
  id: AccentTheme;
  label: string;
  jpLabel: string;
  swatch: string;
}> = [
  { id: "shu", label: "Vermilion Torii", jpLabel: "朱色", swatch: "#B9382C" },
  { id: "aizome", label: "Indigo Ink", jpLabel: "藍染", swatch: "#1D3557" },
  { id: "matcha", label: "Matcha Pine", jpLabel: "抹茶", swatch: "#2A6B4E" },
  { id: "kintsugi", label: "Kintsugi Gold", jpLabel: "金継ぎ", swatch: "#B88228" },
];

const CORNER_MAP: Record<CornerStyle, { card: string; control: string }> = {
  sharp: { card: "8px", control: "6px" },
  classic: { card: "16px", control: "12px" },
  soft: { card: "24px", control: "16px" },
};

const SHADOW_MAP: Record<ShadowDepth, { light: string; dark: string }> = {
  flat: { light: "none", dark: "none" },
  subtle: {
    light: "0 8px 28px rgba(15, 23, 42, 0.08)",
    dark: "0 8px 32px rgba(0, 0, 0, 0.36)",
  },
  elevated: {
    light: "0 16px 42px rgba(15, 23, 42, 0.12)",
    dark: "0 16px 46px rgba(0, 0, 0, 0.52)",
  },
};

const JP_SCALE_MAP: Record<JpTextSize, string> = {
  compact: "0.92",
  standard: "1",
  large: "1.12",
  xlarge: "1.24",
};

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
        ? parsed.bookmarkedIds
        : [],
      practicedCounts:
        parsed.practicedCounts && typeof parsed.practicedCounts === "object"
          ? parsed.practicedCounts
          : {},
      totalQuizzesCompleted:
        typeof parsed.totalQuizzesCompleted === "number"
          ? parsed.totalQuizzesCompleted
          : 0,
      bestStreak:
        typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function loadMainCoreSettings(): MainCoreSettings {
  try {
    const raw = localStorage.getItem(MAIN_CORE_KEY);
    if (!raw) return DEFAULT_MAIN_CORE;
    const p = JSON.parse(raw);
    return {
      palette:
        p.palette === "amethyst" ||
        p.palette === "indigo" ||
        p.palette === "matcha" ||
        p.palette === "kintsugi" ||
        p.palette === "sakura" ||
        p.palette === "sumi"
          ? p.palette
          : "amethyst",
      glowColor:
        p.glowColor === "slate" ||
        p.glowColor === "blue" ||
        p.glowColor === "violet" ||
        p.glowColor === "teal" ||
        p.glowColor === "amber"
          ? p.glowColor
          : DEFAULT_MAIN_CORE.glowColor,
      washiTexture:
        typeof p.washiTexture === "boolean"
          ? p.washiTexture
          : DEFAULT_MAIN_CORE.washiTexture,
      sunlightShadow:
        typeof p.sunlightShadow === "boolean"
          ? p.sunlightShadow
          : DEFAULT_MAIN_CORE.sunlightShadow,
      monochromeMedia:
        typeof p.monochromeMedia === "boolean"
          ? p.monochromeMedia
          : DEFAULT_MAIN_CORE.monochromeMedia,
      cardDensity:
        p.cardDensity === "compact" ||
        p.cardDensity === "comfortable" ||
        p.cardDensity === "spacious"
          ? p.cardDensity
          : DEFAULT_MAIN_CORE.cardDensity,
      speechRate:
        typeof p.speechRate === "number" && Number.isFinite(p.speechRate)
          ? p.speechRate
          : DEFAULT_MAIN_CORE.speechRate,
      fontStyle:
        p.fontStyle === "editorial" ||
        p.fontStyle === "modern" ||
        p.fontStyle === "serif"
          ? p.fontStyle
          : DEFAULT_MAIN_CORE.fontStyle,
      transitionSpeed:
        p.transitionSpeed === "snappy" ||
        p.transitionSpeed === "smooth" ||
        p.transitionSpeed === "cinematic"
          ? p.transitionSpeed
          : DEFAULT_MAIN_CORE.transitionSpeed,
      skipIntroOnStart:
        typeof p.skipIntroOnStart === "boolean"
          ? p.skipIntroOnStart
          : DEFAULT_MAIN_CORE.skipIntroOnStart,
    };
  } catch {
    return DEFAULT_MAIN_CORE;
  }
}

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      glassPreset:
        parsed.glassPreset === "soft-shoji" ||
        parsed.glassPreset === "crystal-clear" ||
        parsed.glassPreset === "deep-frosted" ||
        parsed.glassPreset === "solid-washi" ||
        parsed.glassPreset === "custom"
          ? parsed.glassPreset
          : DEFAULT_APP_SETTINGS.glassPreset,
      glassBlur:
        typeof parsed.glassBlur === "number"
          ? clamp(parsed.glassBlur, 0, 28)
          : DEFAULT_APP_SETTINGS.glassBlur,
      glassOpacity:
        typeof parsed.glassOpacity === "number"
          ? clamp(parsed.glassOpacity, 20, 96)
          : DEFAULT_APP_SETTINGS.glassOpacity,
      glassBorderOpacity:
        typeof parsed.glassBorderOpacity === "number"
          ? clamp(parsed.glassBorderOpacity, 0, 100)
          : DEFAULT_APP_SETTINGS.glassBorderOpacity,
      glassSaturation:
        typeof parsed.glassSaturation === "number"
          ? clamp(parsed.glassSaturation, 80, 180)
          : DEFAULT_APP_SETTINGS.glassSaturation,
      cornerStyle:
        parsed.cornerStyle === "sharp" ||
        parsed.cornerStyle === "classic" ||
        parsed.cornerStyle === "soft"
          ? parsed.cornerStyle
          : DEFAULT_APP_SETTINGS.cornerStyle,
      shadowDepth:
        parsed.shadowDepth === "flat" ||
        parsed.shadowDepth === "subtle" ||
        parsed.shadowDepth === "elevated"
          ? parsed.shadowDepth
          : DEFAULT_APP_SETTINGS.shadowDepth,
      showBgImage:
        typeof parsed.showBgImage === "boolean"
          ? parsed.showBgImage
          : DEFAULT_APP_SETTINGS.showBgImage,
      bgVisibility:
        typeof parsed.bgVisibility === "number"
          ? clamp(parsed.bgVisibility, 15, 100)
          : DEFAULT_APP_SETTINGS.bgVisibility,
      bgBlur:
        typeof parsed.bgBlur === "number"
          ? clamp(parsed.bgBlur, 0, 12)
          : DEFAULT_APP_SETTINGS.bgBlur,
      bgWashOpacity:
        typeof parsed.bgWashOpacity === "number"
          ? clamp(parsed.bgWashOpacity, 0, 65)
          : DEFAULT_APP_SETTINGS.bgWashOpacity,
      accentTheme:
        parsed.accentTheme === "shu" ||
        parsed.accentTheme === "aizome" ||
        parsed.accentTheme === "matcha" ||
        parsed.accentTheme === "kintsugi"
          ? parsed.accentTheme
          : DEFAULT_APP_SETTINGS.accentTheme,
      showRomaji:
        typeof parsed.showRomaji === "boolean"
          ? parsed.showRomaji
          : DEFAULT_APP_SETTINGS.showRomaji,
      jpTextSize:
        parsed.jpTextSize === "compact" ||
        parsed.jpTextSize === "standard" ||
        parsed.jpTextSize === "large" ||
        parsed.jpTextSize === "xlarge"
          ? parsed.jpTextSize
          : DEFAULT_APP_SETTINGS.jpTextSize,
      reducedMotion:
        typeof parsed.reducedMotion === "boolean"
          ? parsed.reducedMotion
          : DEFAULT_APP_SETTINGS.reducedMotion,
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function applySettingsToDocument(
  settings: AppSettings,
  isDark: boolean
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const style = root.style;

  const opacity = clamp(settings.glassOpacity, 20, 96) / 100;
  const borderRatio = clamp(settings.glassBorderOpacity, 0, 100) / 100;
  const blur = clamp(settings.glassBlur, 0, 28);
  const blurSm = Math.round(blur * 0.55);
  const sat = clamp(settings.glassSaturation, 80, 180);

  style.setProperty("--glass-blur", `${blur}px`);
  style.setProperty("--glass-blur-sm", `${blurSm}px`);
  style.setProperty("--glass-saturate", `${sat}%`);

  const corners = CORNER_MAP[settings.cornerStyle];
  style.setProperty("--glass-radius", corners.card);
  style.setProperty("--glass-control-radius", corners.control);

  const shadow = SHADOW_MAP[settings.shadowDepth];
  style.setProperty("--glass-shadow", isDark ? shadow.dark : shadow.light);

  if (!isDark) {
    style.setProperty(
      "--glass-card-bg",
      `rgba(255, 255, 255, ${opacity.toFixed(3)})`
    );
    style.setProperty(
      "--glass-bar-bg",
      `rgba(255, 255, 255, ${Math.min(0.98, opacity + 0.04).toFixed(3)})`
    );
    style.setProperty(
      "--glass-control-bg",
      `rgba(248, 250, 252, ${Math.max(0.24, opacity * 0.88).toFixed(3)})`
    );
    style.setProperty(
      "--glass-control-hover-bg",
      `rgba(241, 245, 249, ${Math.min(0.98, opacity + 0.16).toFixed(3)})`
    );
    style.setProperty(
      "--glass-subbox-bg",
      `rgba(248, 250, 252, ${Math.max(0.2, opacity * 0.82).toFixed(3)})`
    );
    style.setProperty(
      "--glass-pattern-bg",
      `rgba(255, 255, 255, ${Math.max(0.24, opacity * 0.92).toFixed(3)})`
    );
    style.setProperty(
      "--glass-track-bg",
      `rgba(241, 245, 249, ${Math.max(0.22, opacity * 0.86).toFixed(3)})`
    );
    style.setProperty(
      "--glass-band-bg",
      `rgba(241, 245, 249, ${Math.max(0.24, opacity * 0.9).toFixed(3)})`
    );
    style.setProperty(
      "--glass-unit-bg",
      `rgba(241, 245, 249, ${Math.max(0.22, opacity * 0.84).toFixed(3)})`
    );
    style.setProperty(
      "--glass-tab-active-bg",
      `rgba(255, 255, 255, ${Math.min(0.98, opacity + 0.22).toFixed(3)})`
    );
    style.setProperty(
      "--glass-row-selected-bg",
      `rgba(245, 243, 255, ${Math.max(0.26, opacity * 0.82).toFixed(3)})`
    );
    style.setProperty(
      "--glass-row-hover-bg",
      `rgba(248, 250, 252, ${Math.max(0.18, opacity * 0.6).toFixed(3)})`
    );
    style.setProperty(
      "--glass-border",
      `rgba(226, 232, 240, ${Math.min(1, Math.max(0.45, borderRatio)).toFixed(3)})`
    );
    style.setProperty(
      "--glass-border-strong",
      `rgba(203, 213, 225, ${Math.min(1, Math.max(0.55, borderRatio * 1.05)).toFixed(3)})`
    );
    style.setProperty(
      "--glass-border-subtle",
      `rgba(226, 232, 240, ${Math.min(1, Math.max(0.35, borderRatio * 0.85)).toFixed(3)})`
    );
  } else {
    style.setProperty(
      "--glass-card-bg",
      `rgba(26, 6, 64, ${opacity.toFixed(3)})`
    );
    style.setProperty(
      "--glass-bar-bg",
      `rgba(16, 0, 43, ${Math.min(0.98, opacity + 0.04).toFixed(3)})`
    );
    style.setProperty(
      "--glass-control-bg",
      `rgba(36, 10, 84, ${Math.max(0.2, opacity * 0.88).toFixed(3)})`
    );
    style.setProperty(
      "--glass-control-hover-bg",
      `rgba(48, 16, 106, ${Math.min(0.96, opacity + 0.16).toFixed(3)})`
    );
    style.setProperty(
      "--glass-subbox-bg",
      `rgba(36, 10, 84, ${Math.max(0.18, opacity * 0.8).toFixed(3)})`
    );
    style.setProperty(
      "--glass-pattern-bg",
      `rgba(21, 4, 54, ${Math.max(0.22, opacity * 0.88).toFixed(3)})`
    );
    style.setProperty(
      "--glass-track-bg",
      `rgba(36, 10, 84, ${Math.max(0.18, opacity * 0.8).toFixed(3)})`
    );
    style.setProperty(
      "--glass-band-bg",
      `rgba(21, 4, 54, ${Math.max(0.22, opacity * 0.88).toFixed(3)})`
    );
    style.setProperty(
      "--glass-unit-bg",
      `rgba(36, 10, 84, ${Math.max(0.18, opacity * 0.8).toFixed(3)})`
    );
    style.setProperty(
      "--glass-tab-active-bg",
      `rgba(52, 23, 110, ${Math.min(0.96, opacity + 0.24).toFixed(3)})`
    );
    style.setProperty(
      "--glass-row-selected-bg",
      `rgba(52, 23, 110, ${Math.min(0.9, opacity * 0.95).toFixed(3)})`
    );
    style.setProperty(
      "--glass-row-hover-bg",
      `rgba(36, 10, 84, ${Math.max(0.16, opacity * 0.72).toFixed(3)})`
    );
    style.setProperty(
      "--glass-border",
      `rgba(167, 139, 250, ${(borderRatio * 0.28).toFixed(3)})`
    );
    style.setProperty(
      "--glass-border-strong",
      `rgba(167, 139, 250, ${(borderRatio * 0.36).toFixed(3)})`
    );
    style.setProperty(
      "--glass-border-subtle",
      `rgba(167, 139, 250, ${(borderRatio * 0.2).toFixed(3)})`
    );
  }

  const bgVis = clamp(settings.bgVisibility, 15, 100) / 100;
  const wash = clamp(settings.bgWashOpacity, 0, 65) / 100;
  style.setProperty(
    "--bg-photo-opacity",
    isDark ? Math.max(0.12, bgVis * 0.75).toFixed(3) : bgVis.toFixed(3)
  );
  style.setProperty("--bg-photo-blur", `${clamp(settings.bgBlur, 0, 12)}px`);

  if (!isDark) {
    style.setProperty(
      "--bg-wash-top",
      `rgba(255, 255, 255, ${wash.toFixed(3)})`
    );
    style.setProperty(
      "--bg-wash-mid",
      `rgba(255, 255, 255, ${(wash * 0.36).toFixed(3)})`
    );
    style.setProperty(
      "--bg-wash-bot",
      `rgba(255, 255, 255, ${Math.min(0.88, wash * 1.25).toFixed(3)})`
    );
  } else {
    style.setProperty(
      "--bg-wash-top",
      `rgba(16, 0, 43, ${Math.min(0.9, wash * 1.35).toFixed(3)})`
    );
    style.setProperty(
      "--bg-wash-mid",
      `rgba(16, 0, 43, ${(wash * 0.54).toFixed(3)})`
    );
    style.setProperty(
      "--bg-wash-bot",
      `rgba(16, 0, 43, ${Math.min(0.94, wash * 1.55).toFixed(3)})`
    );
  }

  const accent = ACCENT_PALETTES[settings.accentTheme];
  style.setProperty("--accent-btn", isDark ? accent.darkBtn : accent.lightBtn);
  style.setProperty(
    "--accent-btn-hover",
    isDark ? accent.darkHover : accent.lightHover
  );
  style.setProperty(
    "--accent-text",
    isDark ? accent.darkText : accent.lightText
  );
  style.setProperty("--jp-font-scale", JP_SCALE_MAP[settings.jpTextSize]);
  root.classList.toggle("reduced-motion", settings.reducedMotion);
}
