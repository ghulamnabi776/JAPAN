import { Search, X } from "lucide-react";
import { useEffect } from "react";
import type { EnrichedGrammarRule } from "../types/grammar";
import { formatCleanPattern } from "../utils/speech";

interface QuickSearchModalProps {
  isOpen: boolean;
  query: string;
  results: EnrichedGrammarRule[];
  onChangeQuery: (value: string) => void;
  onSelectRule: (ruleId: string) => void;
  onClose: () => void;
}

export function QuickSearchModal({
  isOpen,
  query,
  results,
  onChangeQuery,
  onSelectRule,
  onClose,
}: QuickSearchModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search grammar rules"
      className="lj-search-backdrop"
      onClick={onClose}
    >
      <div className="lj-search-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.9rem 1.1rem",
            borderBottom: "1px solid var(--lj-border)",
          }}
        >
          <Search
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--lj-accent)" }}
          />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="Quick jump to any JLPT N5 / N4 grammar rule..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "var(--lj-text)",
              fontSize: "0.9rem",
            }}
          />
          <button
            type="button"
            onClick={onClose}
            className="lj-icon-btn"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: "0.65rem" }}>
          {results.length === 0 ? (
            <div
              className="py-8 text-center text-xs"
              style={{ color: "var(--lj-muted)" }}
            >
              No matching grammar rules found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((rule) => (
              <button
                key={rule.id}
                type="button"
                onClick={() => onSelectRule(rule.id)}
                className="transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                style={{
                  cursor: "pointer",
                  width: "100%",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  padding: "0.7rem 0.85rem",
                  borderRadius: "0.6rem",
                  color: "var(--lj-text)",
                }}
              >
                <div>
                  <div
                    className="text-sm font-semibold"
                    style={{ color: "var(--lj-text)" }}
                  >
                    {formatCleanPattern(rule.pattern)}
                  </div>
                  <div className="text-xs" style={{ color: "var(--lj-muted)" }}>
                    {rule.meaning}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "var(--lj-accent)",
                  }}
                >
                  {rule.level}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
