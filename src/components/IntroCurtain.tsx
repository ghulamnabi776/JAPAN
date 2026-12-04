import { ArrowRight, SkipForward, Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import type { BunpoView } from "../types/studio";
import { getPS5AudioEngine } from "../utils/audioEngine";
import { type IntroMilestone, StudioCreationCanvas } from "./intro/StudioCreationCanvas";

interface IntroCurtainProps {
  isDark?: boolean;
  reducedMotion: boolean;
  onStartEnter: () => void;
  onComplete: () => void;
  onNavigate?: (view: BunpoView) => void;
}

interface CaptionBeat {
  start: number;
  end: number;
  durationSec: number;
  topText?: string;
  mainText: string;
  align: "left" | "center" | "right";
  topPct: string;
}

const CAPTION_BEATS: CaptionBeat[] = [
  {
    start: 0.15,
    end: 2.65,
    durationSec: 2.5,
    mainText: "IT STARTED WITH AN IDEA",
    align: "left",
    topPct: "top-[55%]",
  },
  {
    start: 2.68,
    end: 5.15,
    durationSec: 2.47,
    topText: "A SIMPLE",
    mainText: "THOUGHT",
    align: "center",
    topPct: "top-[51%]",
  },
  {
    start: 5.18,
    end: 8.95,
    durationSec: 3.77,
    topText: "WHICH EVOLVED",
    mainText: "INTO MANY",
    align: "center",
    topPct: "top-[53%]",
  },
  {
    start: 9.0,
    end: 12.95,
    durationSec: 3.95,
    topText: "AND WENT",
    mainText: "VIRAL",
    align: "left",
    topPct: "top-[52%]",
  },
  {
    start: 13.0,
    end: 15.05,
    durationSec: 2.05,
    mainText: "ALL OVER THE WEB",
    align: "right",
    topPct: "top-[49%]",
  },
];

const NIHONGO_LETTERS = ["N", "I", "H", "O", "N", "G", "O"];

function NihongoLetterCell({
  char,
  index,
  mirrored,
  glitchActive,
  variant = "main",
}: {
  char: string;
  index: number;
  mirrored: boolean;
  glitchActive: boolean;
  variant?: "main" | "sliceA" | "sliceB";
}) {
  const isSlice = variant !== "main";
  const strokeColor =
    variant === "sliceA"
      ? "#BAE6FD"
      : variant === "sliceB"
      ? "#FDBA74"
      : "#FFFDF8";
  const fillColor = isSlice
    ? "transparent"
    : mirrored
    ? "rgba(255, 242, 224, 0.28)"
    : "rgba(255, 246, 234, 0.88)";

  const widthClass =
    char === "I"
      ? "w-[5.2vw] max-w-[34px] sm:w-[4.4vw] sm:max-w-[40px]"
      : "w-[11vw] max-w-[76px] sm:w-[9.5vw] sm:max-w-[82px]";
  const viewBoxW = char === "I" ? 56 : 104;

  return (
    <span
      className={`relative inline-block ${widthClass} ${
        glitchActive && !isSlice ? `ns-letter-glitch-${index}` : ""
      }`}
    >
      <svg
        viewBox={`0 0 ${viewBoxW} 136`}
        aria-hidden={mirrored || isSlice}
        className="block h-auto w-full select-none"
        style={{
          filter:
            !isSlice && !mirrored
              ? "drop-shadow(0 0 8px rgba(255, 244, 228, 0.45))"
              : undefined,
        }}
      >
        <text
          x={viewBoxW / 2}
          y="104"
          textAnchor="middle"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={isSlice ? "2.1" : "2.4"}
          strokeLinejoin="round"
          className={!isSlice && !mirrored ? "ns-nihongo-stroke" : ""}
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Oswald', system-ui, sans-serif",
            fontSize: "96px",
            fontWeight: 700,
            animationDelay:
              !isSlice && !mirrored ? `${index * 85}ms` : undefined,
          }}
        >
          {char}
        </text>
      </svg>
    </span>
  );
}

function NihongoOutlineWordmark({
  mirrored = false,
  glitchActive = false,
}: {
  mirrored?: boolean;
  glitchActive?: boolean;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center gap-1 sm:gap-2.5 ${
        glitchActive ? "ns-nihongo-glitch-base" : ""
      }`}
      aria-label={mirrored ? undefined : "NIHONGO"}
    >
      {NIHONGO_LETTERS.map((ch, idx) => (
        <NihongoLetterCell
          key={`m-${idx}`}
          char={ch}
          index={idx}
          mirrored={mirrored}
          glitchActive={glitchActive}
          variant="main"
        />
      ))}

      {glitchActive && (
        <>
          <div
            aria-hidden="true"
            className="ns-nihongo-glitch-slice-a pointer-events-none absolute inset-0 inline-flex items-center justify-center gap-1 sm:gap-2.5"
          >
            {NIHONGO_LETTERS.map((ch, idx) => (
              <NihongoLetterCell
                key={`a-${idx}`}
                char={ch}
                index={idx}
                mirrored={mirrored}
                glitchActive={false}
                variant="sliceA"
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="ns-nihongo-glitch-slice-b pointer-events-none absolute inset-0 inline-flex items-center justify-center gap-1 sm:gap-2.5"
          >
            {NIHONGO_LETTERS.map((ch, idx) => (
              <NihongoLetterCell
                key={`b-${idx}`}
                char={ch}
                index={idx}
                mirrored={mirrored}
                glitchActive={false}
                variant="sliceB"
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function IntroCurtain({
  isDark = true,
  reducedMotion,
  onStartEnter,
  onComplete,
}: IntroCurtainProps) {
  const [milestone, setMilestone] = useState<IntroMilestone>(() =>
    reducedMotion
      ? { captionIdx: -1, isFinale: true, showEnter: true, glitchActive: false }
      : { captionIdx: -1, isFinale: false, showEnter: false, glitchActive: false }
  );
  const [exiting, setExiting] = useState(false);
  const [audioMuted, setAudioMuted] = useState(() => {
    const eng = getPS5AudioEngine();
    return eng ? eng.isMuted() : false;
  });

  const exitingRef = useRef(false);
  const exitTimerRef = useRef(0);
  const startedAtRef = useRef(performance.now());
  const onStartEnterRef = useRef(onStartEnter);
  const onCompleteRef = useRef(onComplete);
  onStartEnterRef.current = onStartEnter;
  onCompleteRef.current = onComplete;

  const { captionIdx, isFinale, showEnter, glitchActive } = milestone;

  const handleEnter = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);

    const eng = getPS5AudioEngine();
    eng?.playEnterPortal();
    onStartEnterRef.current();

    window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(
      () => {
        onCompleteRef.current();
      },
      reducedMotion ? 140 : 1080
    );
  }, [reducedMotion]);

  useEffect(() => {
    startedAtRef.current = performance.now();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const eng = getPS5AudioEngine();
    if (eng && !reducedMotion) {
      eng.resetIntroCues();
      eng.startIntro(0, true).catch(() => {});
    }

    const unlockAudio = () => {
      if (exitingRef.current || reducedMotion || !eng || eng.isMuted()) return;
      if (eng.getState() !== "running") {
        const elapsed = (performance.now() - startedAtRef.current) / 1000;
        eng.startIntro(elapsed).catch(() => {});
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      unlockAudio();
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        handleEnter();
      }
    };

    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(exitTimerRef.current);
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", onKeyDown);
      eng?.stopAmbient();
    };
  }, [handleEnter, reducedMotion]);

  useEffect(() => {
    if (!glitchActive || exiting) return;
    const id = window.setInterval(() => {
      const eng = getPS5AudioEngine();
      if (eng && !eng.isMuted()) {
        eng.playGlitchPulse();
      }
    }, 6400);
    return () => window.clearInterval(id);
  }, [glitchActive, exiting]);

  const toggleAudio = useCallback(() => {
    const eng = getPS5AudioEngine();
    if (!eng) return;
    const nextMuted = !audioMuted;
    setAudioMuted(nextMuted);
    const elapsed = (performance.now() - startedAtRef.current) / 1000;
    eng.setMuted(nextMuted, true, elapsed);
  }, [audioMuted]);

  const activeCaption = captionIdx >= 0 ? CAPTION_BEATS[captionIdx] : undefined;

  const renderCaptionBlock = (beat: CaptionBeat, mirrored: boolean) => (
    <div className="inline-block leading-tight">
      {beat.topText && (
        <div
          className={`text-[11px] font-normal tracking-[0.44em] uppercase sm:text-xs ${
            mirrored
              ? "text-[#FBE9D4]/32"
              : "text-[#FFF6EA]/82 drop-shadow-[0_0_8px_rgba(255,245,232,0.45)]"
          }`}
        >
          {beat.topText}
        </div>
      )}
      <div
        className={`text-sm font-normal tracking-[0.44em] uppercase sm:text-xl md:text-2xl ${
          beat.topText ? "mt-0.5 sm:pl-6" : ""
        } ${
          mirrored
            ? "text-[#FBE9D4]/36"
            : "text-white drop-shadow-[0_0_12px_rgba(255,248,238,0.55)]"
        }`}
      >
        {beat.mainText}
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nihongo Studio Opening Sequence"
      className={`fixed inset-0 z-[85] overflow-hidden text-white select-none ${
        exiting
          ? "ns-enter-curtain-exit pointer-events-none bg-transparent"
          : "bg-[#160A04]"
      }`}
    >
      {exiting && !reducedMotion && (
        <>
          <div className="ns-enter-wing-left" aria-hidden="true" />
          <div className="ns-enter-wing-right" aria-hidden="true" />
          <div className="ns-enter-seam" aria-hidden="true" />
        </>
      )}

      {/* 60FPS Warm Bronze/Espresso Light-Trail, Fountain Ribbons, Wireframe Lattice, Vertical Rays & Warp Burst */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <StudioCreationCanvas
          exiting={exiting}
          isDarkTarget={isDark}
          reducedMotion={reducedMotion}
          onMilestoneChange={setMilestone}
        />
      </div>

      {/* Top-Right Sound Control Only (Replay removed per user request) */}
      <div
        className={`fixed top-5 right-5 z-30 flex items-center gap-2 transition-all duration-500 ${
          exiting ? "-translate-y-2 opacity-0" : "opacity-100"
        }`}
      >
        <button
          type="button"
          data-audio-toggle="true"
          onClick={toggleAudio}
          aria-label={audioMuted ? "Unmute sound" : "Mute sound"}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F5D6B3]/25 bg-[#1B0C05]/85 px-3.5 font-mono text-[11px] font-semibold tracking-wider text-[#FFF4E6] uppercase transition-colors hover:border-[#F5D6B3]/60 hover:bg-[#2C1408]"
        >
          {audioMuted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#F6D3AA]" />
          )}
          <span>{audioMuted ? "Sound Off" : "Sound On"}</span>
        </button>
      </div>

      {/* Kinetic Sequence Captions with Glossy Floor Reflection */}
      {!isFinale && activeCaption && (
        <div
          key={activeCaption.mainText}
          className={`pointer-events-none absolute inset-x-6 ${activeCaption.topPct} z-20 mx-auto max-w-4xl transition-all duration-500 sm:inset-x-14 ${
            activeCaption.align === "left"
              ? "text-left"
              : activeCaption.align === "right"
              ? "text-right"
              : "text-center"
          } ${exiting ? "opacity-0" : "opacity-100"}`}
        >
          <div
            className="ns-kinetic-caption inline-block"
            style={{ "--ns-cap-dur": `${activeCaption.durationSec}s` } as CSSProperties}
          >
            {renderCaptionBlock(activeCaption, false)}
            <div
              aria-hidden="true"
              className="mt-[2px] origin-top -scale-y-100 blur-[0.65px]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.52), transparent 78%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.52), transparent 78%)",
              }}
            >
              {renderCaptionBlock(activeCaption, true)}
            </div>
          </div>
        </div>
      )}

      {/* Grand Finale Brand Lockup: Per-letter Outline "NIHONGO" + Slow Disappear Glitch + Floor Reflection */}
      {isFinale && (
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pb-4 ${
            exiting ? "ns-enter-lockup-exit" : ""
          }`}
        >
          <div className="ns-finale-lockup flex flex-col items-center">
            <NihongoOutlineWordmark glitchActive={!exiting && glitchActive} />
            <div
              aria-hidden="true"
              className="-mt-4 origin-top -scale-y-100 opacity-38 blur-[1px] sm:-mt-5"
              style={{
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.68), transparent 72%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.68), transparent 72%)",
              }}
            >
              <NihongoOutlineWordmark mirrored glitchActive={!exiting && glitchActive} />
            </div>
            <p className="ns-finale-sub mt-1 text-center text-[11px] font-normal tracking-[0.46em] text-[#FFF6EA]/88 uppercase sm:text-xs">
              BUNPO · TANGO · DOKKAI · CHOUKAI
            </p>
          </div>
        </div>
      )}

      {/* Starting Skip Intro Button: Available immediately before Enter appears */}
      {!showEnter && !exiting && (
        <div className="ns-enter-btn-appear fixed bottom-6 left-6 z-30 sm:bottom-8 sm:left-8">
          <button
            type="button"
            onClick={handleEnter}
            aria-label="Skip intro animation"
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F5D6B3]/30 bg-[#1B0C05]/85 px-4 py-2 text-[11px] font-semibold tracking-[0.2em] text-[#FFF4E6]/90 uppercase transition-all duration-200 hover:border-[#FFF5E8]/70 hover:bg-[#2C1408] hover:text-white"
          >
            <span>Skip</span>
            <SkipForward className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      )}

      {/* Lower-Left Corner Enter Button: Revealed smoothly on finale */}
      {showEnter && (
        <div
          className={`ns-enter-btn-appear fixed bottom-6 left-6 z-30 transition-all duration-700 sm:bottom-8 sm:left-8 ${
            exiting ? "translate-y-3 scale-95 opacity-0" : "opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={handleEnter}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#FFF5E8]/75 bg-[#2A1308]/88 px-6 py-3 text-xs font-semibold tracking-[0.22em] text-white uppercase shadow-[0_0_28px_rgba(246,198,146,0.38)] transition-all duration-300 hover:scale-[1.04] hover:bg-white hover:text-[#1C0B04] hover:shadow-[0_0_38px_rgba(255,245,232,0.65)] active:scale-[0.98] sm:px-7 sm:py-3.5 sm:text-sm"
          >
            <span>Enter</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      )}
    </div>
  );
}
