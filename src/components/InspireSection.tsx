import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { MouseEvent } from "react";
import { ANIME_THUMB_DATA_URIS, SECTION_MEDIA } from "../data/scenes";
import { HERO_SLIDES } from "../data/studyContent";
import type { BunpoView, StudioSectionId, TangoSubAppId } from "../types/studio";

interface InspireSectionProps {
  heroSlideIdx: number;
  inspirePlaying: boolean;
  onChangeSlide: (nextIdx: number) => void;
  onToggleInspirePlay: () => void;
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

export function InspireSection({
  heroSlideIdx,
  inspirePlaying,
  onChangeSlide,
  onToggleInspirePlay,
  onOpenSection,
  onOpenTangoSubApp,
}: InspireSectionProps) {
  const slide = HERO_SLIDES[heroSlideIdx] || HERO_SLIDES[0];

  return (
    <section id="inspire-section" className="lj-inspire-section">
      <div className="lj-container">
        <div className="lj-inspire-bento-grid">
          {/* Left Card: Embossed Number Medallions Deck inside Recessed Tray */}
          <div className="lj-neu-card p-6 sm:p-7">
            <div className="text-center">
              <h2 className="lj-bento-card-heading">STUDY DECKS</h2>
              <p className="mt-0.5 text-xs font-medium text-[var(--lj-muted)]">
                Quick Module Launch
              </p>
            </div>

            <div className="lj-neu-well mt-5 space-y-3 rounded-[22px] p-4">
              <div className="text-center text-[11px] font-semibold tracking-wider text-[var(--lj-muted)] uppercase">
                Core Practice Tracks
              </div>

              <button
                type="button"
                onClick={(e) => onOpenTangoSubApp("core2000", e)}
                className="lj-neu-list-row"
              >
                <span className="lj-neu-medallion">01</span>
                <span className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-[var(--lj-text)]">
                  Core 2000 Vocabulary
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => onOpenTangoSubApp("kanjikaku", e)}
                className="lj-neu-list-row"
              >
                <span className="lj-neu-medallion">02</span>
                <span className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-[var(--lj-text)]">
                  Kanji Kaku Stroke Order
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => onOpenSection("dokkai", undefined, e)}
                className="lj-neu-list-row"
              >
                <span className="lj-neu-medallion">03</span>
                <span className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-[var(--lj-text)]">
                  300 Dokkai Stories (N5–N3)
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => onOpenSection("choukai", undefined, e)}
                className="lj-neu-list-row"
              >
                <span className="lj-neu-medallion">04</span>
                <span className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-[var(--lj-text)]">
                  Choukai · Video &amp; Subtitles
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => onOpenSection("mocktest", undefined, e)}
                className="lj-neu-list-row"
              >
                <span className="lj-neu-medallion">05</span>
                <span className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-[var(--lj-text)]">
                  Grammar Mock Test · 4 Quiz Modes
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => onOpenSection("jft", undefined, e)}
                className="lj-neu-list-row"
              >
                <span className="lj-neu-medallion">06</span>
                <span className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-[var(--lj-text)]">
                  JFT-Basic Exam · 50-Q CBT Mock
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Circular Monochrome Scene Orb + Transport Control Pad */}
          <div className="flex flex-col justify-between gap-5">
            <div className="lj-neu-card flex flex-col items-center justify-center p-6 sm:p-7">
              <div className="lj-neu-orb-frame lj-neu-orb-frame--compact">
                <div className="lj-neu-orb-inner">
                  <img
                    src={slide.image}
                    alt={slide.label}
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
                        ANIME_THUMB_DATA_URIS.starryObservatory
                      ) {
                        e.currentTarget.src =
                          ANIME_THUMB_DATA_URIS.starryObservatory;
                      }
                    }}
                    className="lj-neu-mono-img h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            <div className="lj-neu-card flex flex-col items-center gap-3 p-5">
              <div className="text-xs font-semibold tracking-wider text-[var(--lj-muted)] uppercase">
                {slide.num} · {slide.label}
              </div>

              <div className="lj-neu-transport-pad">
                <button
                  type="button"
                  onClick={() =>
                    onChangeSlide(
                      (heroSlideIdx - 1 + HERO_SLIDES.length) %
                        HERO_SLIDES.length
                    )
                  }
                  aria-label="Previous Kyoto backdrop"
                  className="lj-neu-transport-btn"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={onToggleInspirePlay}
                  aria-label={
                    inspirePlaying
                      ? "Stop Japanese audio"
                      : "Play Japanese audio"
                  }
                  className="lj-neu-transport-btn lj-neu-transport-btn--center"
                >
                  {inspirePlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onChangeSlide((heroSlideIdx + 1) % HERO_SLIDES.length)
                  }
                  aria-label="Next Kyoto backdrop"
                  className="lj-neu-transport-btn"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
