import { Moon, Sun, Volume2, VolumeX } from "lucide-react";
import type { MouseEvent, RefObject } from "react";
import { ANIME_THUMB_DATA_URIS, SECTION_MEDIA } from "../data/scenes";
import { HERO_SLIDES } from "../data/studyContent";
import type { BunpoView, StudioSectionId, TangoSubAppId } from "../types/studio";

interface HeroSectionProps {
  heroRef: RefObject<HTMLElement | null>;
  heroSlideIdx: number;
  reducedMotion: boolean;
  totalRulesCount: number;
  isDark: boolean;
  uiMuted: boolean;
  onToggleTheme: () => void;
  onToggleAudio: () => void;
  onOpenSection: (
    sectionId: StudioSectionId,
    bunpoView?: BunpoView,
    ev?: MouseEvent<HTMLElement>
  ) => void;
  onOpenTangoSubApp: (
    subId: TangoSubAppId,
    ev?: MouseEvent<HTMLElement>
  ) => void;
}

const DIAL_TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

const QUICK_MEDALLIONS: Array<{
  kanji: string;
  label: string;
  action: "bunpo" | "tango" | "kanjikaku" | "dokkai" | "books" | "choukai" | "jft" | "mocktest";
}> = [
  { kanji: "文", label: "Bunpo", action: "bunpo" },
  { kanji: "単", label: "Tango", action: "tango" },
  { kanji: "漢", label: "Kanji", action: "kanjikaku" },
  { kanji: "読", label: "Dokkai", action: "dokkai" },
  { kanji: "書", label: "Books", action: "books" },
  { kanji: "聴", label: "Choukai", action: "choukai" },
  { kanji: "検", label: "JFT", action: "jft" },
  { kanji: "試", label: "Mock", action: "mocktest" },
];

export function HeroSection({
  heroRef,
  heroSlideIdx,
  reducedMotion,
  totalRulesCount,
  isDark,
  uiMuted,
  onToggleTheme,
  onToggleAudio,
  onOpenSection,
  onOpenTangoSubApp,
}: HeroSectionProps) {
  const heroSlide = HERO_SLIDES[heroSlideIdx] || HERO_SLIDES[0];

  const handleMedallionClick = (
    action: (typeof QUICK_MEDALLIONS)[number]["action"],
    e: MouseEvent<HTMLButtonElement>
  ) => {
    if (action === "kanjikaku") {
      onOpenTangoSubApp("kanjikaku", e);
    } else if (action === "bunpo") {
      onOpenSection("bunpo", "directory", e);
    } else {
      onOpenSection(action, undefined, e);
    }
  };

  return (
    <section ref={heroRef} id="hero-top" className="lj-hero">
      <div className="lj-container space-y-5">
        {/* Top Row Bento Card: Circular Dial + Stacked Stat Cards + Dual Vertical Sliders */}
        <div className="lj-neu-bento-hero lj-hero-enter">
          <div className="lj-hero-bento-row">
            {/* Left: Circular Matte Clock/Scene Dial */}
            <div className="lj-hero-dial-wrap">
              <div className="lj-neu-dial-ring">
                <svg
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {DIAL_TICKS.map((deg) => (
                    <line
                      key={deg}
                      x1="60"
                      y1="7"
                      x2="60"
                      y2={deg % 90 === 0 ? "13" : "10.5"}
                      stroke="currentColor"
                      strokeWidth={deg % 90 === 0 ? "1.6" : "1"}
                      strokeLinecap="round"
                      transform={`rotate(${deg} 60 60)`}
                      className="text-[var(--lj-muted)] opacity-55"
                    />
                  ))}
                </svg>

                <div
                  className="lj-neu-dial-core"
                  data-reduced-motion={reducedMotion ? "true" : undefined}
                >
                  <img
                    src={heroSlide.image}
                    alt={heroSlide.label}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (
                        e.currentTarget.src !== SECTION_MEDIA.toriiMistLake &&
                        !e.currentTarget.dataset.fb1
                      ) {
                        e.currentTarget.dataset.fb1 = "1";
                        e.currentTarget.src = SECTION_MEDIA.toriiMistLake;
                      } else if (
                        e.currentTarget.src !==
                        ANIME_THUMB_DATA_URIS.shrineFestival
                      ) {
                        e.currentTarget.src =
                          ANIME_THUMB_DATA_URIS.shrineFestival;
                      }
                    }}
                    className="lj-neu-mono-img h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Center: Condensed Title + Two Stacked Tactile Bento Tiles */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="lj-hero-title">
                  NIHONGO <span className="opacity-70">STUDIO</span>
                </h1>
                <span className="text-[11px] font-semibold tracking-[0.16em] text-[var(--lj-muted)] uppercase">
                  日本語学習
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={(e) => onOpenSection("bunpo", "directory", e)}
                  className="lj-neu-tile-btn"
                >
                  <span className="lj-neu-tile-num tabular-nums">
                    {totalRulesCount}
                  </span>
                  <div className="min-w-0 text-left">
                    <div className="text-xs font-bold tracking-wide text-[var(--lj-text)] uppercase">
                      Bunpo Grammar
                    </div>
                    <div className="text-[11px] text-[var(--lj-muted)]">
                      JLPT N5 &amp; N4
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(e) => onOpenSection("dokkai", undefined, e)}
                  className="lj-neu-tile-btn"
                >
                  <span className="lj-neu-tile-num tabular-nums">300</span>
                  <div className="min-w-0 text-left">
                    <div className="text-xs font-bold tracking-wide text-[var(--lj-text)] uppercase">
                      Dokkai Stories
                    </div>
                    <div className="text-[11px] text-[var(--lj-muted)]">
                      N5 · N4 · N3 Deck
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Right: Dual Vertical Pill Sliders (Theme & Sound) */}
            <div className="lj-neu-vsliders">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  isDark
                    ? "Switch to Light Silver Matte"
                    : "Switch to Dark Amethyst"
                }
                title={
                  isDark ? "Light Silver Matte Mode" : "Dark Amethyst Mode"
                }
                className="lj-neu-vslider-track"
              >
                <span
                  className="lj-neu-vslider-fill"
                  style={{ height: isDark ? "44%" : "74%" }}
                >
                  {isDark ? (
                    <Moon className="h-3.5 w-3.5" />
                  ) : (
                    <Sun className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              <button
                type="button"
                data-audio-toggle="true"
                onClick={onToggleAudio}
                aria-label={uiMuted ? "Turn sound on" : "Turn sound off"}
                title={uiMuted ? "Sound Off" : "Sound On"}
                className="lj-neu-vslider-track"
              >
                <span
                  className="lj-neu-vslider-fill"
                  style={{ height: uiMuted ? "36%" : "74%" }}
                >
                  {uiMuted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Recessed Capsule Bar with 5 Circular Embossed Study Medallions */}
        <div className="lj-neu-capsule-strip">
          <div className="lj-neu-capsule-well">
            {QUICK_MEDALLIONS.map((item) => (
              <button
                key={item.action}
                type="button"
                onClick={(e) => handleMedallionClick(item.action, e)}
                title={`Open ${item.label}`}
                aria-label={`Open ${item.label}`}
                className="lj-neu-capsule-disc"
              >
                <span className="font-[var(--font-jp)] text-base font-bold leading-none">
                  {item.kanji}
                </span>
                <span className="mt-0.5 text-[9px] font-semibold tracking-wider uppercase opacity-75">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
