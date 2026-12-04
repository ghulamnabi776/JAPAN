import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MOCK_GRAMMAR_QUESTIONS } from "../data/mockGrammarTest";
import type { ExplanationLang } from "../types/grammar";
import type {
  ErrorSpotQuestion,
  FormChangeQuestion,
  MockGrammarQuestion,
  MockMeaningLang,
  MockQuestionKind,
  MockScriptMode,
  MockTestMode,
  OrderChunk,
  ParticleFillQuestion,
  SentenceOrderQuestion,
} from "../types/mockTest";
import { speakJapanese, stopJapaneseSpeech } from "../utils/speech";
import { RubyText } from "./RubyText";

interface GrammarMockTestStudioProps {
  showFurigana: boolean;
  showRomaji: boolean;
  explanationLang: ExplanationLang;
}

interface QueueEntry {
  instanceId: string;
  question: MockGrammarQuestion;
  isRetest: boolean;
  retestSourceRule?: string;
}

interface AnswerRecord {
  questionId: string;
  kind: MockQuestionKind;
  ruleKey: string;
  ruleTitle: string;
  isCorrect: boolean;
  isRetest: boolean;
  retestScheduled: boolean;
}

interface ActiveEvaluation {
  isCorrect: boolean;
  userAnswerSummary: string;
  correctAnswerSummary: string;
  retestScheduled: boolean;
}

const MODE_OPTIONS: Array<{
  id: MockTestMode;
  label: string;
  jp: string;
  desc: string;
}> = [
  { id: "mixed", label: "Mixed Mock Test", jp: "総合", desc: "All 4 grammar modes" },
  { id: "particle", label: "1. Particle Fill-in", jp: "助詞", desc: "wa, ga, ni, de, o, mo" },
  { id: "form", label: "2. Form Change", jp: "活用", desc: "te, past, neg, -tai" },
  { id: "order", label: "3. Sentence Order", jp: "語順", desc: "Arrange word chunks" },
  { id: "error", label: "4. Error Spot", jp: "誤文訂正", desc: "Find & fix 1 mistake" },
];

const KIND_LABELS: Record<MockQuestionKind, { label: string; jp: string }> = {
  particle: { label: "Particle Fill-in", jp: "助詞" },
  form: { label: "Form Change", jp: "活用変化" },
  order: { label: "Sentence Order", jp: "語順並べ替え" },
  error: { label: "Error Spot", jp: "誤り訂正" },
};

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildShuffledChunks(q: SentenceOrderQuestion): OrderChunk[] {
  const firstValid = q.validOrders[0]?.join("|") || "";
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = shuffleList(q.chunks);
    if (candidate.map((c) => c.id).join("|") !== firstValid || q.chunks.length <= 1) {
      return candidate;
    }
  }
  return [...q.chunks].reverse();
}

function buildInitialQueue(
  mode: MockTestMode,
  levelFilter: "ALL" | "N5" | "N4",
  targetCount: number
): QueueEntry[] {
  const pool = MOCK_GRAMMAR_QUESTIONS.filter((q) => {
    const modeOk = mode === "mixed" || q.kind === mode;
    const lvlOk = levelFilter === "ALL" || q.level === levelFilter;
    return modeOk && lvlOk;
  });

  // Pick 1 random starter sentence per ruleKey so sibling variants remain unseen for mistake retesting
  const byRule = new Map<string, MockGrammarQuestion[]>();
  for (const q of pool) {
    const arr = byRule.get(q.ruleKey) || [];
    arr.push(q);
    byRule.set(q.ruleKey, arr);
  }

  const starters: MockGrammarQuestion[] = [];
  for (const group of byRule.values()) {
    const picked = group[Math.floor(Math.random() * group.length)];
    starters.push(picked);
  }

  let ordered = shuffleList(starters);

  // If user requested more questions than unique ruleKeys in a single-mode filter, draw extra distinct variants
  if (ordered.length < targetCount) {
    const usedIds = new Set(ordered.map((q) => q.id));
    const extras = shuffleList(pool.filter((q) => !usedIds.has(q.id)));
    ordered = [...ordered, ...extras];
  }

  const sliced = ordered.slice(0, Math.min(targetCount, ordered.length));
  return sliced.map((question, idx) => ({
    instanceId: `init-${idx}-${question.id}`,
    question,
    isRetest: false,
  }));
}

export function GrammarMockTestStudio({
  showFurigana,
  showRomaji,
  explanationLang,
}: GrammarMockTestStudioProps) {
  // Quiz session config
  const [mode, setMode] = useState<MockTestMode>("mixed");
  const [levelFilter, setLevelFilter] = useState<"ALL" | "N5" | "N4">("ALL");
  const [questionLimit, setQuestionLimit] = useState<8 | 12 | 18>(8);

  // Live visibility controls (Romaji, Kana/Kanji, English/Urdu meaning)
  const [showRomajiLocal, setShowRomajiLocal] = useState<boolean>(showRomaji);
  const [scriptMode, setScriptMode] = useState<MockScriptMode>(
    showFurigana ? "furigana" : "kanji"
  );
  const [showJpScript, setShowJpScript] = useState<boolean>(true);
  const [showMeaning, setShowMeaning] = useState<boolean>(true);
  const [meaningLang, setMeaningLang] = useState<MockMeaningLang>(
    explanationLang === "ur" ? "ur" : explanationLang === "en" ? "en" : "both"
  );

  // Session state
  const [sessionNum, setSessionNum] = useState(1);
  const [queue, setQueue] = useState<QueueEntry[]>(() =>
    buildInitialQueue("mixed", "ALL", 8)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [evaluation, setEvaluation] = useState<ActiveEvaluation | null>(null);
  const [whyExpanded, setWhyExpanded] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Mode-specific interaction states
  const [selectedParticle, setSelectedParticle] = useState<string | null>(null);
  const [selectedFormIdx, setSelectedFormIdx] = useState<number | null>(null);
  const [shuffledChunks, setShuffledChunks] = useState<OrderChunk[]>([]);
  const [placedChunkIds, setPlacedChunkIds] = useState<string[]>([]);
  const [selectedErrorSegId, setSelectedErrorSegId] = useState<string | null>(null);
  const [selectedFixIdx, setSelectedFixIdx] = useState<number | null>(null);

  const isCompleted = currentIdx >= queue.length && queue.length > 0;
  const activeEntry = !isCompleted ? queue[currentIdx] : null;
  const activeQuestion = activeEntry?.question ?? null;

  useEffect(() => {
    setShowRomajiLocal(showRomaji);
  }, [showRomaji]);

  useEffect(() => {
    setScriptMode(showFurigana ? "furigana" : "kanji");
  }, [showFurigana]);

  useEffect(() => {
    if (explanationLang === "ur") setMeaningLang("ur");
    else if (explanationLang === "en") setMeaningLang("en");
    else setMeaningLang("both");
  }, [explanationLang]);

  useEffect(() => {
    return () => stopJapaneseSpeech();
  }, []);

  const resetInteractionState = useCallback((q: MockGrammarQuestion | null) => {
    setEvaluation(null);
    setWhyExpanded(true);
    setSelectedParticle(null);
    setSelectedFormIdx(null);
    setPlacedChunkIds([]);
    setSelectedErrorSegId(null);
    setSelectedFixIdx(null);
    if (q && q.kind === "order") {
      setShuffledChunks(buildShuffledChunks(q));
    } else {
      setShuffledChunks([]);
    }
  }, []);

  // Initialize shuffled chunks whenever activeQuestion changes
  useEffect(() => {
    if (activeQuestion && activeQuestion.kind === "order") {
      setShuffledChunks(buildShuffledChunks(activeQuestion));
    }
  }, [activeEntry?.instanceId, activeQuestion]);

  const startSession = useCallback(
    (
      nextMode: MockTestMode = mode,
      nextLevel: "ALL" | "N5" | "N4" = levelFilter,
      nextLimit: 8 | 12 | 18 = questionLimit,
      customQueue?: QueueEntry[]
    ) => {
      stopJapaneseSpeech();
      const nextQ = customQueue ?? buildInitialQueue(nextMode, nextLevel, nextLimit);
      setQueue(nextQ);
      setCurrentIdx(0);
      setSeenIds(new Set());
      setRecords([]);
      setSessionNum((s) => s + 1);
      resetInteractionState(nextQ[0]?.question ?? null);
    },
    [mode, levelFilter, questionLimit, resetInteractionState]
  );

  const handleChangeMode = (nextMode: MockTestMode) => {
    setMode(nextMode);
    startSession(nextMode, levelFilter, questionLimit);
  };

  const handleChangeLevel = (nextLevel: "ALL" | "N5" | "N4") => {
    setLevelFilter(nextLevel);
    startSession(mode, nextLevel, questionLimit);
  };

  const handleChangeLimit = (nextLimit: 8 | 12 | 18) => {
    setQuestionLimit(nextLimit);
    startSession(mode, levelFilter, nextLimit);
  };

  // Render helper respecting scriptMode (furigana | kanji | kana)
  const renderJp = (rubyStr: string, kanaStr: string, className = "") => {
    if (!showJpScript) {
      return (
        <span className={`italic text-[var(--lj-muted)] text-sm ${className}`}>
          [JP hidden — use Audio or Meaning]
        </span>
      );
    }
    if (scriptMode === "kana") {
      return <span className={`font-[var(--font-jp)] jp-scaled ${className}`}>{kanaStr}</span>;
    }
    return (
      <RubyText
        text={rubyStr}
        showFurigana={scriptMode === "furigana"}
        className={className}
      />
    );
  };

  // Core evaluation & adaptive mistake re-test scheduler
  const finalizeAnswer = (
    question: MockGrammarQuestion,
    isRetestEntry: boolean,
    isCorrect: boolean,
    userSummary: string,
    correctSummary: string
  ) => {
    const nextSeen = new Set(seenIds);
    nextSeen.add(question.id);
    setSeenIds(nextSeen);

    let retestScheduled = false;

    if (!isCorrect) {
      // Find a DIFFERENT unseen sentence sharing the same ruleKey
      const candidates = MOCK_GRAMMAR_QUESTIONS.filter(
        (candidate) =>
          candidate.ruleKey === question.ruleKey &&
          candidate.id !== question.id &&
          !nextSeen.has(candidate.id) &&
          !queue.slice(currentIdx + 1).some((entry) => entry.question.id === candidate.id)
      );

      // Prefer same mode if multiple exist, otherwise any unseen variant for this rule
      const sameModeCandidate = candidates.find((c) => c.kind === question.kind);
      const picked =
        sameModeCandidate ||
        (candidates.length > 0
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : null);

      if (picked) {
        retestScheduled = true;
        const insertOffset = Math.min(queue.length, currentIdx + 3);
        const retestEntry: QueueEntry = {
          instanceId: `retest-${sessionNum}-${currentIdx}-${picked.id}`,
          question: picked,
          isRetest: true,
          retestSourceRule: question.why.ruleTitle,
        };
        setQueue((prev) => {
          const copy = [...prev];
          copy.splice(insertOffset, 0, retestEntry);
          return copy;
        });
      }
    }

    setEvaluation({
      isCorrect,
      userAnswerSummary: userSummary,
      correctAnswerSummary: correctSummary,
      retestScheduled,
    });

    setRecords((prev) => [
      ...prev,
      {
        questionId: question.id,
        kind: question.kind,
        ruleKey: question.ruleKey,
        ruleTitle: question.why.ruleTitle,
        isCorrect,
        isRetest: isRetestEntry,
        retestScheduled,
      },
    ]);
  };

  // Mode 1: Particle submission
  const handleSelectParticle = (q: ParticleFillQuestion, particleVal: string) => {
    if (evaluation) return;
    setSelectedParticle(particleVal);
    const chosen = q.options.find((o) => o.value === particleVal);
    const correct = q.options.find((o) => o.value === q.correctValue);
    finalizeAnswer(
      q,
      Boolean(activeEntry?.isRetest),
      particleVal === q.correctValue,
      `${chosen?.value || particleVal} (${chosen?.romaji || ""})`,
      `${correct?.value || q.correctValue} (${correct?.romaji || ""})`
    );
  };

  // Mode 2: Form Change submission
  const handleSelectFormOption = (q: FormChangeQuestion, idx: number) => {
    if (evaluation) return;
    setSelectedFormIdx(idx);
    const chosen = q.options[idx];
    const correct = q.options[q.correctIndex];
    finalizeAnswer(
      q,
      Boolean(activeEntry?.isRetest),
      idx === q.correctIndex,
      `${chosen.kana} (${chosen.romaji})`,
      `${correct.kana} (${correct.romaji})`
    );
  };

  // Mode 3: Sentence Order submission
  const handleSubmitOrder = (q: SentenceOrderQuestion) => {
    if (evaluation || placedChunkIds.length !== q.chunks.length) return;
    const isCorrect = q.validOrders.some(
      (valid) =>
        valid.length === placedChunkIds.length &&
        valid.every((id, i) => id === placedChunkIds[i])
    );
    const chunkMap = new Map(q.chunks.map((c) => [c.id, c]));
    const userStr = placedChunkIds.map((id) => chunkMap.get(id)?.kana || "").join(" ");
    const correctStr = (q.validOrders[0] || [])
      .map((id) => chunkMap.get(id)?.kana || "")
      .join(" ");

    finalizeAnswer(q, Boolean(activeEntry?.isRetest), isCorrect, userStr, correctStr);
  };

  // Mode 4: Error Spot submission
  const handleSubmitErrorFix = (q: ErrorSpotQuestion) => {
    if (evaluation || !selectedErrorSegId || selectedFixIdx === null) return;
    const isCorrect =
      selectedErrorSegId === q.wrongSegmentId && selectedFixIdx === q.correctFixIndex;
    const pickedSeg = q.segments.find((s) => s.id === selectedErrorSegId);
    const wrongSeg = q.segments.find((s) => s.id === q.wrongSegmentId);
    const pickedFix = q.fixOptions[selectedFixIdx];
    const rightFix = q.fixOptions[q.correctFixIndex];

    finalizeAnswer(
      q,
      Boolean(activeEntry?.isRetest),
      isCorrect,
      `${pickedSeg?.kana || ""} → ${pickedFix?.kana || ""}`,
      `${wrongSeg?.kana || ""} → ${rightFix?.kana || ""}`
    );
  };

  const handleNext = () => {
    stopJapaneseSpeech();
    setIsSpeaking(false);
    const nextIdx = currentIdx + 1;
    setCurrentIdx(nextIdx);
    const nextQ = queue[nextIdx]?.question ?? null;
    resetInteractionState(nextQ);
  };

  const handleSpeakSentence = (jpText: string) => {
    if (isSpeaking) {
      stopJapaneseSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakJapanese(jpText, undefined, () => setIsSpeaking(false));
  };

  // Stats for Summary Screen
  const summaryStats = useMemo(() => {
    const total = records.length;
    const correct = records.filter((r) => r.isCorrect).length;
    const retests = records.filter((r) => r.isRetest);
    const retestsPassed = retests.filter((r) => r.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const byKind = (["particle", "form", "order", "error"] as MockQuestionKind[]).map(
      (k) => {
        const sub = records.filter((r) => r.kind === k);
        const subCorrect = sub.filter((r) => r.isCorrect).length;
        return {
          kind: k,
          label: KIND_LABELS[k].label,
          jp: KIND_LABELS[k].jp,
          total: sub.length,
          correct: subCorrect,
        };
      }
    );

    const missedRuleKeys = Array.from(
      new Set(records.filter((r) => !r.isCorrect).map((r) => r.ruleKey))
    );

    return {
      total,
      correct,
      accuracy,
      retestsTotal: retests.length,
      retestsPassed,
      byKind,
      missedRuleKeys,
    };
  }, [records]);

  const handlePracticeMissedRules = () => {
    if (summaryStats.missedRuleKeys.length === 0) {
      startSession();
      return;
    }
    const missedPool = MOCK_GRAMMAR_QUESTIONS.filter(
      (q) => summaryStats.missedRuleKeys.includes(q.ruleKey) && !seenIds.has(q.id)
    );
    const fallbackPool =
      missedPool.length > 0
        ? missedPool
        : MOCK_GRAMMAR_QUESTIONS.filter((q) =>
            summaryStats.missedRuleKeys.includes(q.ruleKey)
          );
    const entries: QueueEntry[] = shuffleList(fallbackPool).map((question, i) => ({
      instanceId: `retry-${sessionNum}-${i}-${question.id}`,
      question,
      isRetest: true,
      retestSourceRule: question.why.ruleTitle,
    }));
    startSession(mode, levelFilter, questionLimit, entries);
  };

  const progressPct =
    queue.length > 0
      ? Math.round(
          (Math.min(currentIdx + (evaluation ? 1 : 0), queue.length) / queue.length) * 100
        )
      : 0;

  return (
    <div className="lj-container space-y-5">
      {/* Mode Selector + Visibility Controls Card */}
      <section className="lj-neu-card p-4 sm:p-5 space-y-4">
        {/* Quiz Mode Strip */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lj-muted)]">
              Quiz Modes
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["ALL", "N5", "N4"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleChangeLevel(lvl)}
                  className={`lj-seg-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    levelFilter === lvl ? "is-active" : ""
                  }`}
                >
                  {lvl === "ALL" ? "All (N5+N4)" : lvl}
                </button>
              ))}
              <span className="mx-1 text-[var(--lj-muted)] opacity-40">|</span>
              {([8, 12, 18] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => handleChangeLimit(cnt)}
                  className={`lj-seg-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    questionLimit === cnt ? "is-active" : ""
                  }`}
                >
                  {cnt === 18 ? "Full" : `${cnt} Qs`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {MODE_OPTIONS.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleChangeMode(m.id)}
                  className={`lj-drawer-card flex flex-col items-start gap-0.5 px-3 py-2.5 text-left cursor-pointer ${
                    active ? "is-active" : ""
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--lj-text)]">
                      {m.label}
                    </span>
                    <span className="font-[var(--font-jp)] text-[10px] font-semibold text-[var(--lj-accent)]">
                      {m.jp}
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--lj-muted)] leading-tight">
                    {m.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Display Visibility Toggles: Romaji, Kana/Kanji, English/Urdu Meaning */}
        <div className="lj-neu-well rounded-[18px] p-3 sm:p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* 1. Romaji Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={showRomajiLocal}
              onClick={() => setShowRomajiLocal((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--lj-text)] cursor-pointer transition-colors hover:border-[var(--lj-accent)]"
            >
              {showRomajiLocal ? (
                <Eye className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 text-[var(--lj-muted)]" />
              )}
              <span>Romaji: {showRomajiLocal ? "On" : "Off"}</span>
            </button>

            {/* 2. Kana / Kanji Script Selector + Visibility Toggle */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={showJpScript}
                onClick={() => setShowJpScript((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--lj-text)] cursor-pointer hover:border-[var(--lj-accent)]"
                title="Show or hide Japanese Kana/Kanji text"
              >
                {showJpScript ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[var(--lj-muted)]" />
                )}
                <span>Kana/Kanji</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] p-0.5">
                {(
                  [
                    { id: "furigana", label: "漢字+かな" },
                    { id: "kanji", label: "Kanji" },
                    { id: "kana", label: "Kana" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!showJpScript}
                    onClick={() => setScriptMode(opt.id)}
                    className={`lj-seg-btn px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-45 ${
                      scriptMode === opt.id ? "is-active" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. English / Urdu Meaning Toggle + Language Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={showMeaning}
                onClick={() => setShowMeaning((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--lj-text)] cursor-pointer hover:border-[var(--lj-accent)]"
              >
                {showMeaning ? (
                  <Eye className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[var(--lj-muted)]" />
                )}
                <span>Meaning: {showMeaning ? "On" : "Off"}</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] p-0.5">
                {(
                  [
                    { id: "en", label: "EN" },
                    { id: "ur", label: "اردو" },
                    { id: "both", label: "EN+UR" },
                  ] as const
                ).map((lng) => (
                  <button
                    key={lng.id}
                    type="button"
                    disabled={!showMeaning}
                    onClick={() => setMeaningLang(lng.id)}
                    className={`lj-seg-btn px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-45 ${
                      meaningLang === lng.id ? "is-active" : ""
                    }`}
                  >
                    {lng.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Progress Bar */}
      {!isCompleted && activeQuestion && (
        <div className="lj-neu-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="font-[var(--font-mono)] text-xs font-bold text-[var(--lj-accent)] tabular-nums shrink-0">
              Q{currentIdx + 1} / {queue.length}
            </span>
            <div className="ns-progress-track flex-1 max-w-md">
              <div
                className="ns-progress-fill-blue"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[var(--lj-muted)] tabular-nums">
              Score:{" "}
              <strong className="text-[var(--lj-text)]">
                {records.filter((r) => r.isCorrect).length}/{records.length}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => startSession()}
              className="lj-tab-btn text-[11px] py-1 px-2.5"
              title="Restart mock test"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Restart</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Question Stage */}
      {!isCompleted && activeQuestion && activeEntry && (
        <section className="lj-neu-card p-5 sm:p-7 space-y-5">
          {/* Card Top Metadata & Audio Button */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-[var(--lj-border)] bg-[var(--lj-inset)] px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase text-[var(--lj-accent)]">
                {KIND_LABELS[activeQuestion.kind].label} ·{" "}
                <span className="font-[var(--font-jp)]">
                  {KIND_LABELS[activeQuestion.kind].jp}
                </span>
              </span>
              <span className="rounded-lg border border-[var(--lj-border)] px-2 py-1 text-[11px] font-bold text-[var(--lj-muted)]">
                JLPT {activeQuestion.level}
              </span>
              {activeEntry.isRetest && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/12 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  <span>Adaptive Re-test · New Sentence</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleSpeakSentence(activeQuestion.fullJpSpeech)}
              className="lj-tab-btn text-xs py-1.5 px-3"
              aria-label="Listen to Japanese sentence"
            >
              <Volume2 className={`h-3.5 w-3.5 ${isSpeaking ? "text-[var(--lj-accent)]" : ""}`} />
              <span>{isSpeaking ? "Speaking..." : "Listen"}</span>
            </button>
          </div>

          {/* ============================================================== */}
          {/* MODE 1: PARTICLE FILL-IN                                        */}
          {/* ============================================================== */}
          {activeQuestion.kind === "particle" && (
            <div className="space-y-5">
              <div className="lj-neu-well rounded-[20px] p-5 sm:p-6 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Fill in the missing particle
                </div>
                <div className="text-xl sm:text-2xl font-medium leading-relaxed text-[var(--lj-text)]">
                  {renderJp(activeQuestion.beforeRuby, activeQuestion.beforeKana)}
                  <span
                    className={`mx-1.5 inline-flex min-w-[3rem] items-center justify-center rounded-xl border-2 px-3 py-0.5 font-[var(--font-jp)] text-lg sm:text-xl font-bold align-middle transition-colors ${
                      evaluation
                        ? evaluation.isCorrect
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "border-dashed border-[var(--lj-accent)] bg-[var(--lj-surface)] text-[var(--lj-accent)]"
                    }`}
                  >
                    {selectedParticle || "___"}
                  </span>
                  {renderJp(activeQuestion.afterRuby, activeQuestion.afterKana)}
                </div>

                {showRomajiLocal && (
                  <div className="text-sm font-medium text-[var(--lj-accent)]">
                    {evaluation
                      ? activeQuestion.romaji
                      : "Select the matching particle chip below"}
                  </div>
                )}

                {showMeaning && (
                  <div className="pt-2 border-t border-[var(--lj-border)] space-y-1">
                    {(meaningLang === "en" || meaningLang === "both") && (
                      <div className="text-sm text-[var(--lj-text)]">
                        {activeQuestion.en}
                      </div>
                    )}
                    {(meaningLang === "ur" || meaningLang === "both") && (
                      <div
                        dir="rtl"
                        className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                      >
                        {activeQuestion.ur}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {activeQuestion.options.map((opt) => {
                  const isPicked = selectedParticle === opt.value;
                  const isRight = opt.value === activeQuestion.correctValue;
                  let btnState =
                    "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                  if (evaluation) {
                    if (isRight) {
                      btnState =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                    } else if (isPicked && !isRight) {
                      btnState =
                        "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                    } else {
                      btnState = "border-[var(--lj-border)] opacity-55";
                    }
                  }
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => handleSelectParticle(activeQuestion, opt.value)}
                      className={`cursor-pointer rounded-2xl border-2 px-3 py-3.5 text-center transition-all ${btnState}`}
                    >
                      <div className="font-[var(--font-jp)] text-xl font-bold">
                        {opt.value}
                      </div>
                      {showRomajiLocal && (
                        <div className="mt-0.5 text-[11px] font-semibold text-[var(--lj-muted)]">
                          {opt.romaji}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 2: FORM CHANGE (te-form, past, negative, -tai)            */}
          {/* ============================================================== */}
          {activeQuestion.kind === "form" && (
            <div className="space-y-5">
              <div className="lj-neu-well rounded-[20px] p-5 sm:p-6 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--lj-accent)]/12 px-2.5 py-1 text-xs font-bold text-[var(--lj-accent)]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>{activeQuestion.targetFormLabel}</span>
                  </span>

                  <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--lj-border)] bg-[var(--lj-surface)] px-3 py-1.5 text-xs">
                    <span className="text-[var(--lj-muted)] font-semibold">Base:</span>
                    <span className="font-bold text-[var(--lj-text)]">
                      {renderJp(activeQuestion.baseRuby, activeQuestion.baseKana)}
                    </span>
                    {showRomajiLocal && (
                      <span className="text-[var(--lj-accent)]">
                        ({activeQuestion.baseRomaji})
                      </span>
                    )}
                    <span className="text-[var(--lj-muted)]">
                      — {activeQuestion.baseMeaningEn}
                    </span>
                  </div>
                </div>

                <div className="text-xl sm:text-2xl font-medium leading-relaxed text-[var(--lj-text)]">
                  {renderJp(
                    activeQuestion.contextBeforeRuby,
                    activeQuestion.contextBeforeKana
                  )}
                  <span
                    className={`mx-1.5 inline-flex min-w-[5rem] items-center justify-center rounded-xl border-2 px-3 py-0.5 font-[var(--font-jp)] text-lg sm:text-xl font-bold align-middle ${
                      evaluation
                        ? evaluation.isCorrect
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "border-dashed border-[var(--lj-accent)] bg-[var(--lj-surface)] text-[var(--lj-accent)]"
                    }`}
                  >
                    {selectedFormIdx !== null
                      ? renderJp(
                          activeQuestion.options[selectedFormIdx].jpRuby,
                          activeQuestion.options[selectedFormIdx].kana
                        )
                      : "______"}
                  </span>
                  {renderJp(
                    activeQuestion.contextAfterRuby,
                    activeQuestion.contextAfterKana
                  )}
                </div>

                {showRomajiLocal && evaluation && (
                  <div className="text-sm font-medium text-[var(--lj-accent)]">
                    {activeQuestion.romaji}
                  </div>
                )}

                {showMeaning && (
                  <div className="pt-2 border-t border-[var(--lj-border)] space-y-1">
                    {(meaningLang === "en" || meaningLang === "both") && (
                      <div className="text-sm text-[var(--lj-text)]">
                        {activeQuestion.en}
                      </div>
                    )}
                    {(meaningLang === "ur" || meaningLang === "both") && (
                      <div
                        dir="rtl"
                        className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                      >
                        {activeQuestion.ur}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeQuestion.options.map((opt, idx) => {
                  const isPicked = selectedFormIdx === idx;
                  const isRight = idx === activeQuestion.correctIndex;
                  let cls =
                    "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                  if (evaluation) {
                    if (isRight) {
                      cls =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                    } else if (isPicked && !isRight) {
                      cls =
                        "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                    } else {
                      cls = "border-[var(--lj-border)] opacity-55";
                    }
                  }
                  return (
                    <button
                      key={`${opt.kana}-${idx}`}
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => handleSelectFormOption(activeQuestion, idx)}
                      className={`cursor-pointer flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${cls}`}
                    >
                      <span className="text-lg font-bold">
                        {renderJp(opt.jpRuby, opt.kana)}
                      </span>
                      {showRomajiLocal && (
                        <span className="text-xs font-semibold text-[var(--lj-muted)]">
                          {opt.romaji}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 3: SENTENCE ORDER                                          */}
          {/* ============================================================== */}
          {activeQuestion.kind === "order" && (
            <div className="space-y-4">
              <div className="lj-neu-well rounded-[20px] p-5 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Arrange shuffled chunks into valid Japanese word order
                </div>
                <div className="text-sm font-semibold text-[var(--lj-text)]">
                  {activeQuestion.promptEn}
                </div>

                {showMeaning && (meaningLang === "ur" || meaningLang === "both") && (
                  <div
                    dir="rtl"
                    className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                  >
                    {activeQuestion.ur}
                  </div>
                )}

                {/* Sentence Assembly Tray */}
                <div
                  className={`min-h-[68px] rounded-2xl border-2 p-3 flex flex-wrap items-center gap-2 transition-colors ${
                    evaluation
                      ? evaluation.isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/10"
                        : "border-rose-500/60 bg-rose-500/10"
                      : "border-dashed border-[var(--lj-border)] bg-[var(--lj-surface)]"
                  }`}
                >
                  {placedChunkIds.length === 0 ? (
                    <span className="text-xs text-[var(--lj-muted)]">
                      Tap the Japanese word chunks below in order...
                    </span>
                  ) : (
                    placedChunkIds.map((cid, pos) => {
                      const chunk = activeQuestion.chunks.find((c) => c.id === cid);
                      if (!chunk) return null;
                      return (
                        <button
                          key={`${cid}-${pos}`}
                          type="button"
                          disabled={Boolean(evaluation)}
                          onClick={() =>
                            setPlacedChunkIds((prev) =>
                              prev.filter((_, i) => i !== pos)
                            )
                          }
                          className="cursor-pointer rounded-xl border border-[var(--lj-accent)]/45 bg-[var(--lj-accent)]/12 px-3 py-2 text-left transition-transform hover:-translate-y-0.5"
                        >
                          <div className="text-base font-bold text-[var(--lj-text)]">
                            {renderJp(chunk.jpRuby, chunk.kana)}
                          </div>
                          {showRomajiLocal && (
                            <div className="text-[10px] font-semibold text-[var(--lj-accent)]">
                              {chunk.romaji}
                            </div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Shuffled Chunk Bank */}
              <div className="flex flex-wrap items-center gap-2.5">
                {shuffledChunks.map((chunk) => {
                  const isPlaced = placedChunkIds.includes(chunk.id);
                  return (
                    <button
                      key={chunk.id}
                      type="button"
                      disabled={isPlaced || Boolean(evaluation)}
                      onClick={() =>
                        setPlacedChunkIds((prev) => [...prev, chunk.id])
                      }
                      className={`cursor-pointer rounded-xl border-2 px-3.5 py-2.5 text-left transition-all ${
                        isPlaced
                          ? "border-dashed border-[var(--lj-border)] opacity-30 cursor-default"
                          : "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)] hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="text-base font-bold text-[var(--lj-text)]">
                        {renderJp(chunk.jpRuby, chunk.kana)}
                      </div>
                      {showRomajiLocal && (
                        <div className="text-[11px] font-medium text-[var(--lj-muted)]">
                          {chunk.romaji}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {!evaluation && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPlacedChunkIds([])}
                    disabled={placedChunkIds.length === 0}
                    className="lj-tab-btn text-xs py-2 px-3 disabled:opacity-45"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear Order</span>
                  </button>

                  <button
                    type="button"
                    disabled={placedChunkIds.length !== activeQuestion.chunks.length}
                    onClick={() => handleSubmitOrder(activeQuestion)}
                    className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Check className="h-4 w-4" />
                    <span>Check Sentence Order</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* MODE 4: ERROR SPOT (Find & Fix 1 Mistake)                       */}
          {/* ============================================================== */}
          {activeQuestion.kind === "error" && (
            <div className="space-y-4">
              <div className="lj-neu-well rounded-[20px] p-5 sm:p-6 space-y-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Step 1 · Tap the part with an intentional grammar or particle mistake
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeQuestion.segments.map((seg) => {
                    const isPicked = selectedErrorSegId === seg.id;
                    const isActualWrong = seg.id === activeQuestion.wrongSegmentId;

                    let segStyle =
                      "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                    if (evaluation) {
                      if (isActualWrong) {
                        segStyle =
                          "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                      } else if (isPicked && !isActualWrong) {
                        segStyle =
                          "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                      }
                    } else if (isPicked) {
                      segStyle =
                        "border-amber-500 bg-amber-500/15 ring-2 ring-amber-400/30";
                    }

                    return (
                      <button
                        key={seg.id}
                        type="button"
                        disabled={Boolean(evaluation)}
                        onClick={() => setSelectedErrorSegId(seg.id)}
                        className={`cursor-pointer rounded-xl border-2 px-3.5 py-2 text-left transition-all ${segStyle}`}
                      >
                        <div className="text-lg sm:text-xl font-bold">
                          {renderJp(seg.jpRuby, seg.kana)}
                        </div>
                        {showRomajiLocal && (
                          <div className="text-[11px] font-medium text-[var(--lj-muted)]">
                            {seg.romaji}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {showMeaning && (
                  <div className="pt-2 border-t border-[var(--lj-border)] space-y-1">
                    {(meaningLang === "en" || meaningLang === "both") && (
                      <div className="text-sm text-[var(--lj-text)]">
                        Intended meaning: {activeQuestion.en}
                      </div>
                    )}
                    {(meaningLang === "ur" || meaningLang === "both") && (
                      <div
                        dir="rtl"
                        className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)]"
                      >
                        {activeQuestion.ur}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Step 2: Replacement Fix Choices */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Step 2 · Choose the correct replacement fix
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {activeQuestion.fixOptions.map((fix, idx) => {
                    const isPicked = selectedFixIdx === idx;
                    const isRight = idx === activeQuestion.correctFixIndex;
                    let fixCls =
                      "border-[var(--lj-border)] bg-[var(--lj-surface)] hover:border-[var(--lj-accent)]";
                    if (evaluation) {
                      if (isRight) {
                        fixCls =
                          "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                      } else if (isPicked && !isRight) {
                        fixCls =
                          "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                      } else {
                        fixCls = "border-[var(--lj-border)] opacity-55";
                      }
                    } else if (isPicked) {
                      fixCls =
                        "border-[var(--lj-accent)] bg-[var(--lj-accent)]/14 ring-2 ring-[var(--lj-accent)]/25";
                    }

                    return (
                      <button
                        key={`${fix.kana}-${idx}`}
                        type="button"
                        disabled={Boolean(evaluation)}
                        onClick={() => setSelectedFixIdx(idx)}
                        className={`cursor-pointer rounded-xl border-2 px-3.5 py-3 text-left transition-all ${fixCls}`}
                      >
                        <div className="text-base font-bold">
                          {renderJp(fix.jpRuby, fix.kana)}
                        </div>
                        {showRomajiLocal && (
                          <div className="text-[11px] font-medium text-[var(--lj-muted)]">
                            {fix.romaji}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!evaluation && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={!selectedErrorSegId || selectedFixIdx === null}
                    onClick={() => handleSubmitErrorFix(activeQuestion)}
                    className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Check className="h-4 w-4" />
                    <span>Submit Error Fix</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* POST-ANSWER FEEDBACK + "WHY?" EXPLANATION CARD                  */}
          {/* ============================================================== */}
          {evaluation && (
            <div className="space-y-4 pt-2 border-t border-[var(--lj-border)]">
              <div
                className={`rounded-2xl border p-4 space-y-2 ${
                  evaluation.isCorrect
                    ? "border-emerald-500/45 bg-emerald-500/10"
                    : "border-rose-500/45 bg-rose-500/10"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {evaluation.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    )}
                    <span
                      className={
                        evaluation.isCorrect
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-rose-700 dark:text-rose-300"
                      }
                    >
                      {evaluation.isCorrect
                        ? "Correct! Great grammar."
                        : "Not quite — review the rule below."}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-[var(--lj-muted)]">
                    Answer:{" "}
                    <strong className="text-[var(--lj-text)]">
                      {evaluation.correctAnswerSummary}
                    </strong>
                  </span>
                </div>

                {!evaluation.isCorrect && evaluation.retestScheduled && (
                  <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/12 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>
                      Mistake logged: You&apos;ll be re-tested on{" "}
                      <strong>{activeQuestion.why.ruleTitle}</strong> later using a
                      brand-new sentence!
                    </span>
                  </div>
                )}
              </div>

              {/* "Why?" Rule & Wrong Choices Explanation Box */}
              <div className="rounded-2xl border border-[var(--lj-border)] bg-[var(--lj-surface)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setWhyExpanded((w) => !w)}
                  className="cursor-pointer w-full flex items-center justify-between gap-3 px-4 py-3 text-left bg-[var(--lj-inset)]/60 hover:bg-[var(--lj-inset)] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-[var(--lj-accent)]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--lj-text)]">
                      Why? · {activeQuestion.why.ruleTitle}
                    </span>
                    <span className="rounded-md bg-[var(--lj-accent)]/12 px-2 py-0.5 text-[10px] font-bold text-[var(--lj-accent)]">
                      {activeQuestion.why.rulePattern}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--lj-muted)]">
                    {whyExpanded ? "Hide" : "Show"}
                  </span>
                </button>

                {whyExpanded && (
                  <div className="p-4 space-y-3.5 text-xs sm:text-sm">
                    <div className="space-y-1.5">
                      {(meaningLang === "en" || meaningLang === "both") && (
                        <p className="text-[var(--lj-text)] leading-relaxed">
                          {activeQuestion.why.summaryEn}
                        </p>
                      )}
                      {(meaningLang === "ur" || meaningLang === "both") && (
                        <p
                          dir="rtl"
                          className="font-['Noto_Naskh_Arabic',sans-serif] text-base text-[var(--lj-muted)] leading-relaxed"
                        >
                          {activeQuestion.why.summaryUr}
                        </p>
                      )}
                    </div>

                    {activeQuestion.why.wrongReasons.length > 0 && (
                      <div className="pt-2.5 border-t border-[var(--lj-border)] space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                          Why other choices don&apos;t work
                        </div>
                        <div className="space-y-2">
                          {activeQuestion.why.wrongReasons.map((wr, idx) => (
                            <div
                              key={`${wr.choice}-${idx}`}
                              className="rounded-xl border border-[var(--lj-border)] bg-[var(--lj-inset)]/45 p-2.5 space-y-1"
                            >
                              <div className="font-bold text-xs text-rose-700 dark:text-rose-300">
                                ✕ {wr.choice}
                              </div>
                              {(meaningLang === "en" || meaningLang === "both") && (
                                <div className="text-xs text-[var(--lj-text)]">
                                  {wr.reasonEn}
                                </div>
                              )}
                              {(meaningLang === "ur" || meaningLang === "both") && (
                                <div
                                  dir="rtl"
                                  className="font-['Noto_Naskh_Arabic',sans-serif] text-sm text-[var(--lj-muted)]"
                                >
                                  {wr.reasonUr}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-wider"
                >
                  <span>
                    {currentIdx + 1 >= queue.length
                      ? "Finish & View Results"
                      : "Next Question"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ============================================================== */}
      {/* MOCK TEST SUMMARY VIEW                                         */}
      {/* ============================================================== */}
      {isCompleted && (
        <section className="lj-neu-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--lj-border)] pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--lj-accent)]/15 text-[var(--lj-accent)]">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lj-muted)]">
                  Grammar Mock Test Complete
                </div>
                <h2 className="font-[var(--font-display)] text-2xl font-bold text-[var(--lj-text)]">
                  {summaryStats.correct} / {summaryStats.total} Correct (
                  {summaryStats.accuracy}%)
                </h2>
              </div>
            </div>

            {summaryStats.retestsTotal > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/12 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
                Adaptive Re-tests Passed:{" "}
                <strong>
                  {summaryStats.retestsPassed} / {summaryStats.retestsTotal}
                </strong>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summaryStats.byKind.map((row) => (
              <div
                key={row.kind}
                className="lj-neu-well rounded-2xl p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--lj-text)]">
                    {row.label}
                  </span>
                  <span className="font-[var(--font-jp)] text-xs text-[var(--lj-accent)]">
                    {row.jp}
                  </span>
                </div>
                <div className="font-[var(--font-mono)] text-xl font-bold text-[var(--lj-text)] tabular-nums">
                  {row.total > 0 ? `${row.correct} / ${row.total}` : "—"}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {summaryStats.missedRuleKeys.length > 0 && (
              <button
                type="button"
                onClick={handlePracticeMissedRules}
                className="lj-tab-btn py-2.5 px-4 text-xs font-bold"
              >
                <Sparkles className="h-4 w-4 text-[var(--lj-accent)]" />
                <span>
                  Practice {summaryStats.missedRuleKeys.length} Missed Rule
                  {summaryStats.missedRuleKeys.length > 1 ? "s" : ""} (New Sentences)
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => startSession()}
              className="accent-primary-btn cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Start Fresh Mock Test</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
