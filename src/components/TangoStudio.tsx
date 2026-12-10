import type { MouseEvent } from "react";
import { ANIME_THUMB_DATA_URIS, SECTION_MEDIA } from "../data/scenes";
import { TANGO_SUBAPPS } from "../data/studyContent";
import type { TangoSubAppId } from "../types/studio";

interface TangoStudioProps {
  onOpenSubApp: (
    subId: TangoSubAppId,
    event: MouseEvent<HTMLButtonElement>
  ) => void;
}

export function TangoStudio({ onOpenSubApp }: TangoStudioProps) {
  return (
    <div className="lj-container">
      <div className="lj-pillar-grid mx-auto">
        {TANGO_SUBAPPS.map((card, idx) => (
          <button
            key={card.id}
            type="button"
            onClick={(e) => onOpenSubApp(card.id, e)}
            className={`lj-pillar-card ${idx === 0 || card.id === "anki" ? "lj-pillar-card--active" : ""}`}
          >
            <div className="lj-pillar-art-well">
              <img
                src={card.image}
                alt={card.title}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const primaryFallback = SECTION_MEDIA.toriiMistLake;
                  if (
                    e.currentTarget.src !== primaryFallback &&
                    !e.currentTarget.dataset.fb1
                  ) {
                    e.currentTarget.dataset.fb1 = "1";
                    e.currentTarget.src = primaryFallback;
                  } else if (
                    e.currentTarget.src !== ANIME_THUMB_DATA_URIS.schoolCourtyard
                  ) {
                    e.currentTarget.src = ANIME_THUMB_DATA_URIS.schoolCourtyard;
                  }
                }}
                className="lj-pillar-card-img lj-neu-mono-img"
              />
            </div>

            <div className="lj-pillar-card-body">
              <div className="flex w-full items-center justify-between gap-2">
                <span className="lj-pillar-card-title">{card.title}</span>
                <span className="lj-neu-medallion lj-neu-medallion--sm">
                  0{idx + 1}
                </span>
              </div>
              <div className="lj-pillar-card-jp">{card.jp}</div>
              <div className="lj-pillar-card-sub">{card.subtitle}</div>
              <div className="lj-pillar-bar-well">
                <span
                  className="lj-pillar-card-bar"
                  style={{
                    width: idx === 0 ? "68%" : idx === 1 ? "54%" : "78%",
                    backgroundColor:
                      idx === 0 || card.id === "anki"
                        ? "var(--lj-accent)"
                        : "var(--lj-muted)",
                  }}
                />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
