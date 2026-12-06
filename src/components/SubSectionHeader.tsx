import { ArrowLeft } from "lucide-react";
import type { StudioSectionId } from "../types/studio";

interface SubSectionHeaderProps {
  section: Exclude<StudioSectionId, "jft">;
  onBackToBunpo?: () => void;
}

export function SubSectionHeader({
  section,
  onBackToBunpo,
}: SubSectionHeaderProps) {
  if (section === "bunpo") {
    return (
      <div className="lj-section-head">
        <p className="lj-section-eyebrow">
          一歩ずつ、文法を極める · Choose Your Grammar Studio
        </p>
        <h1 className="lj-section-title">BUNPO · 文法</h1>
      </div>
    );
  }

  if (section === "tango") {
    return (
      <div className="lj-section-head">
        <p className="lj-section-eyebrow">
          一歩ずつ、単語を極める · Choose Your Study Studio
        </p>
        <h1 className="lj-section-title">TANGO · 単語</h1>
      </div>
    );
  }

  if (section === "choukai") {
    return (
      <div className="lj-container" style={{ marginBottom: "1.5rem" }}>
        <div>
          <div className="lj-section-eyebrow">
            聴解 · Listening Tracks, Subtitles &amp; Video Studio
          </div>
          <h1 className="lj-section-title mt-1">CHOUKAI · 聴解</h1>
        </div>
      </div>
    );
  }

  if (section === "mocktest") {
    return (
      <div className="lj-container" style={{ marginBottom: "1.5rem" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="lj-section-eyebrow">
              模擬試験 · Bunpo Grammar Mock Test (EN / UR)
            </div>
            <h1 className="lj-section-title mt-1">
              GRAMMAR MOCK TEST · 模擬試験
            </h1>
          </div>
          {onBackToBunpo && (
            <button
              type="button"
              onClick={onBackToBunpo}
              className="lj-tab-btn text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Bunpo</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (section === "books") {
    return (
      <div className="lj-container" style={{ marginBottom: "1.5rem" }}>
        <div>
          <div className="lj-section-eyebrow">
            書籍 · Shin Kanzen Master N4 Textbook Reader
          </div>
          <h1 className="lj-section-title mt-1">BOOK READING · 書籍読解</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="lj-container" style={{ marginBottom: "1.5rem" }}>
      <div>
        <div className="lj-section-eyebrow">読解 · Graded Reading N5–N3</div>
        <h1 className="lj-section-title mt-1">DOKKAI STORIES · 読解</h1>
      </div>
    </div>
  );
}
