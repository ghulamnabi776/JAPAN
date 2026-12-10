import { ArrowLeft } from "lucide-react";
import { useMemo } from "react";
import type {
  AnkiCard,
  AnkiDeckMeta,
  AnkiDeckStats,
  AnkiStore,
} from "../../types/anki";

interface AnkiStatsScreenProps {
  decks: AnkiDeckMeta[];
  allCards: AnkiCard[];
  deckStatsMap: Record<string, AnkiDeckStats>;
  store: AnkiStore;
  totalDueCount: number;
  onBack: () => void;
}

export function AnkiStatsScreen({
  decks,
  allCards,
  deckStatsMap,
  store,
  totalDueCount,
  onBack,
}: AnkiStatsScreenProps) {
  const studiedToday = store.dailyStats.studiedCount;
  const studiedMinutes = store.dailyStats.totalStudyMs / 60000;

  const stats = useMemo(() => {
    const now = Date.now();
    const ONE_DAY = 24 * 60 * 60 * 1000;
    let newCount = 0;
    let learningCount = 0;
    let youngCount = 0;
    let matureCount = 0;
    let suspendedCount = 0;
    let buriedCount = 0;
    const forecastDays = Array.from({ length: 14 }, (_, idx) => ({
      dayOffset: idx,
      label: idx === 0 ? "Today" : `+${idx}d`,
      count: 0,
    }));

    for (let i = 0; i < allCards.length; i += 1) {
      const p = store.progressByCardId[allCards[i].id];
      if (!p || p.state === "new") {
        newCount += 1;
      } else if (p.state === "suspended") {
        suspendedCount += 1;
      } else if (p.state === "buried") {
        buriedCount += 1;
      } else if (p.state === "learning" || p.state === "relearning") {
        learningCount += 1;
        forecastDays[0].count += 1;
      } else if (p.state === "review") {
        if (p.intervalDays >= 21) matureCount += 1;
        else youngCount += 1;

        const diffDays = Math.max(
          0,
          Math.floor((p.dueAt - now) / ONE_DAY)
        );
        if (diffDays < 14) {
          forecastDays[diffDays].count += 1;
        }
      }
    }

    const total = allCards.length || 1;
    const retention =
      studiedToday > 0
        ? Math.round((store.dailyStats.correctCount / studiedToday) * 100)
        : 100;
    const maxForecast = Math.max(
      1,
      ...forecastDays.map((f) => f.count)
    );

    return {
      total: allCards.length,
      newCount,
      learningCount,
      youngCount,
      matureCount,
      suspendedCount,
      buriedCount,
      retention,
      maturePct: Math.round((matureCount / total) * 100),
      youngPct: Math.round((youngCount / total) * 100),
      forecastDays,
      maxForecast,
    };
  }, [allCards, store.progressByCardId, store.dailyStats.correctCount, studiedToday]);

  return (
    <div className="flex-1 flex flex-col w-full">
      <header className="mx-auto flex h-14 w-full max-w-3xl items-center gap-2 border-b border-white/[0.08] px-2 sm:px-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Decks"
          className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h1 className="text-lg font-semibold text-white">Statistics</h1>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-6 space-y-6 pb-16">
        {/* Today Summary */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0D1016] p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9AA0A6]">
            Today&apos;s Study
          </h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl font-bold text-[#4FA3E3] tabular-nums">
                {studiedToday}
              </div>
              <div className="text-xs text-[#9AA0A6] mt-0.5">Cards studied</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white tabular-nums">
                {studiedMinutes.toFixed(1)}m
              </div>
              <div className="text-xs text-[#9AA0A6] mt-0.5">Time spent</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#57B864] tabular-nums">
                {stats.retention}%
              </div>
              <div className="text-xs text-[#9AA0A6] mt-0.5">Pass rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white tabular-nums">
                {totalDueCount}
              </div>
              <div className="text-xs text-[#9AA0A6] mt-0.5">Remaining due</div>
            </div>
          </div>
        </section>

        {/* Future Due 14-Day Forecast */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0D1016] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9AA0A6]">
              Future Due (Next 14 Days)
            </h2>
            <span className="text-xs text-[#4FA3E3] tabular-nums">
              {stats.forecastDays.reduce((s, d) => s + d.count, 0)} scheduled
            </span>
          </div>

          <div className="mt-5 flex items-end gap-1.5 h-28">
            {stats.forecastDays.map((d) => {
              const hPct =
                d.count > 0
                  ? Math.max(10, Math.round((d.count / stats.maxForecast) * 100))
                  : 4;
              return (
                <div
                  key={d.dayOffset}
                  className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                >
                  {d.count > 0 && (
                    <span className="text-[10px] text-[#CBD5E1] tabular-nums">
                      {d.count}
                    </span>
                  )}
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      d.count > 0
                        ? d.dayOffset === 0
                          ? "bg-[#57B864]"
                          : "bg-[#4FA3E3]"
                        : "bg-[#1C212A]"
                    }`}
                    style={{ height: `${hPct}%` }}
                  />
                  <span className="text-[9px] text-[#6B7280] tabular-nums">
                    {d.dayOffset === 0 || d.dayOffset % 3 === 0 ? d.label : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Card Maturity Breakdown */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0D1016] p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9AA0A6]">
            Card Counts ({stats.total.toLocaleString()} total)
          </h2>
          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#1C212A] flex">
            <div
              style={{ width: `${stats.maturePct}%` }}
              className="bg-[#57B864]"
            />
            <div
              style={{ width: `${stats.youngPct}%` }}
              className="bg-[#84CC16]"
            />
            <div
              style={{
                width: `${Math.round(
                  (stats.learningCount / Math.max(1, stats.total)) * 100
                )}%`,
              }}
              className="bg-[#E05252]"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-sm tabular-nums">
            <div className="rounded-xl bg-[#141820] p-3">
              <div className="text-xs text-[#9AA0A6]">New</div>
              <div className="mt-1 font-bold text-[#4FA3E3]">
                {stats.newCount.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl bg-[#141820] p-3">
              <div className="text-xs text-[#9AA0A6]">Learning</div>
              <div className="mt-1 font-bold text-[#E05252]">
                {stats.learningCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#141820] p-3">
              <div className="text-xs text-[#9AA0A6]">Young</div>
              <div className="mt-1 font-bold text-[#84CC16]">
                {stats.youngCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#141820] p-3">
              <div className="text-xs text-[#9AA0A6]">Mature</div>
              <div className="mt-1 font-bold text-[#57B864]">
                {stats.matureCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#141820] p-3">
              <div className="text-xs text-[#9AA0A6]">Buried</div>
              <div className="mt-1 font-bold text-[#F59E0B]">
                {stats.buriedCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#141820] p-3">
              <div className="text-xs text-[#9AA0A6]">Suspended</div>
              <div className="mt-1 font-bold text-[#9AA0A6]">
                {stats.suspendedCount}
              </div>
            </div>
          </div>
        </section>

        {/* Per-Deck Completion */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#0D1016] p-5 space-y-3.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9AA0A6]">
            Decks Progress
          </h2>
          {decks.map((d) => {
            const st = deckStatsMap[d.id];
            if (!st) return null;
            const started = Math.max(0, st.totalCards - st.totalNew);
            const pct =
              st.totalCards > 0
                ? Math.round((started / st.totalCards) * 100)
                : 0;
            return (
              <div key={d.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-white truncate pr-2">
                    {d.name}
                  </span>
                  <span className="text-xs text-[#9AA0A6] tabular-nums shrink-0">
                    {started}/{st.totalCards} started ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#1C212A] overflow-hidden">
                  <div
                    className="h-full bg-[#4FA3E3] rounded-full transition-all"
                    style={{
                      width: `${Math.max(pct, started > 0 ? 3 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
