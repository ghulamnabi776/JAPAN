import {
  Check,
  FileUp,
  Globe,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { lookupBuiltInWord } from "../data/dokkaiDictionary";
import {
  lookupWordOnline,
  parseBulkWordListText,
  type ParsedBulkWordRow,
} from "../utils/onlineDictionaryLookup";

interface BulkImportWordsModalProps {
  open: boolean;
  onClose: () => void;
  onImportWords: (rows: ParsedBulkWordRow[]) => number;
  sourceTitle?: string;
}

export function BulkImportWordsModal({
  open,
  onClose,
  onImportWords,
  sourceTitle = "Imported Word List",
}: BulkImportWordsModalProps) {
  const [draft, setDraft] = useState("");
  const [autoFillMissingOnline, setAutoFillMissingOnline] = useState(true);
  const [importing, setImporting] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setError("");
    setProgressText("");
    setImporting(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !importing) onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, importing]);

  const parsedRows = useMemo(() => parseBulkWordListText(draft), [draft]);

  const enrichedPreview = useMemo(() => {
    return parsedRows.map((row) => {
      if (row.meaning) return row;
      const builtIn = lookupBuiltInWord(row.word);
      if (builtIn) {
        return {
          ...row,
          reading: row.reading !== row.word ? row.reading : builtIn.reading,
          romaji: builtIn.romaji || row.romaji,
          meaning: builtIn.meaning,
          urduMeaning: row.urduMeaning || builtIn.urduMeaning,
          sindhiMeaning: row.sindhiMeaning || builtIn.sindhiMeaning,
        };
      }
      return row;
    });
  }, [parsedRows]);

  const missingCount = useMemo(
    () => enrichedPreview.filter((r) => !r.meaning.trim()).length,
    [enrichedPreview]
  );

  if (!open || typeof document === "undefined") return null;

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setDraft(String(ev.target?.result || ""));
      setError("");
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!enrichedPreview.length) {
      setError("Paste words or upload a .txt / .csv / .tsv / .json file first.");
      return;
    }

    setImporting(true);
    setError("");
    let finalRows = [...enrichedPreview];

    if (autoFillMissingOnline && missingCount > 0) {
      let done = 0;
      const toLookup = finalRows
        .map((r, idx) => ({ r, idx }))
        .filter(({ r }) => !r.meaning.trim());

      for (const item of toLookup) {
        done += 1;
        setProgressText(
          `Looking up ${done}/${toLookup.length}: ${item.r.word}...`
        );
        const res = await lookupWordOnline(item.r.word, {
          includeUrdu: true,
          includeSindhi: true,
        });
        if (res?.entry.meaning) {
          finalRows[item.idx] = {
            ...item.r,
            reading:
              item.r.reading !== item.r.word
                ? item.r.reading
                : res.entry.reading,
            romaji: res.entry.romaji || item.r.romaji,
            meaning: res.entry.meaning,
            urduMeaning: item.r.urduMeaning || res.entry.urduMeaning,
            sindhiMeaning: item.r.sindhiMeaning || res.entry.sindhiMeaning,
          };
        }
      }
    }

    const readyRows = finalRows.filter((r) => Boolean(r.word.trim()));
    onImportWords(
      readyRows.map((r) => ({
        ...r,
        meaning: r.meaning.trim() || r.reading || r.word,
      }))
    );
    setImporting(false);
    setProgressText("");
    setDraft("");
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4"
      style={{
        background: "rgba(6, 8, 18, 0.62)",
        backdropFilter: "blur(6px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !importing) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Bulk Import Vocabulary List"
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border p-5 sm:p-6 space-y-4"
        style={{
          borderColor: "var(--lj-border)",
          background: "var(--lj-surface)",
          color: "var(--lj-text)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b pb-3.5"
          style={{ borderColor: "var(--lj-border)" }}
        >
          <div>
            <div
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: "var(--lj-accent)" }}
            >
              Bulk Import · 一括インポート ({sourceTitle})
            </div>
            <h3 className="mt-0.5 text-lg font-bold">
              Import Word List (CSV / TSV / Text)
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: "var(--lj-muted)" }}>
              Paste lines like{" "}
              <code className="font-mono">秘密 | ひみつ | secret | خفیہ</code>{" "}
              or just one Japanese word per line to auto-fill meanings online.
            </p>
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={onClose}
            aria-label="Close bulk import modal"
            className="ns-mini-btn shrink-0 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Upload Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.csv,.tsv,.json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="lj-tab-btn text-xs whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload .txt / .csv / .tsv / .json</span>
          </button>

          <span className="text-xs font-semibold" style={{ color: "var(--lj-accent)" }}>
            {enrichedPreview.length} words detected
            {missingCount > 0 ? ` (${missingCount} without meanings)` : ""}
          </span>
        </div>

        {/* Paste Box */}
        <textarea
          rows={6}
          disabled={importing}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError("");
          }}
          placeholder={`秘密 | ひみつ | secret | خفیہ\n確認 | かくにん | confirmation | تصدیق\nスマホ\nヤバい`}
          className="w-full rounded-xl border p-3 font-[var(--font-jp)] text-sm outline-none"
          style={{
            borderColor: "var(--lj-border)",
            background: "var(--lj-inset)",
            color: "var(--lj-text)",
          }}
        />

        {/* Online Auto-Fill Option */}
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={autoFillMissingOnline}
            disabled={importing}
            onChange={(e) => setAutoFillMissingOnline(e.target.checked)}
            className="h-4 w-4 accent-purple-600"
          />
          <Globe className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--lj-accent)" }} />
          <span>
            Auto-fill missing meanings online (Reading + English + Urdu + Sindhi)
          </span>
        </label>

        {/* Preview chips */}
        {enrichedPreview.length > 0 && (
          <div
            className="max-h-36 overflow-y-auto rounded-xl border p-2.5 space-y-1.5"
            style={{
              borderColor: "var(--lj-border)",
              background: "var(--lj-inset)",
            }}
          >
            {enrichedPreview.slice(0, 20).map((row) => (
              <div
                key={row.word}
                className="flex flex-wrap items-center justify-between gap-2 text-xs border-b last:border-b-0 pb-1 last:pb-0"
                style={{ borderColor: "var(--lj-border)" }}
              >
                <div className="font-[var(--font-jp)] font-bold">
                  {row.word}
                  {row.reading && row.reading !== row.word ? (
                    <span className="ml-1.5 font-normal" style={{ color: "var(--lj-muted)" }}>
                      ({row.reading})
                    </span>
                  ) : null}
                </div>
                <div className="truncate max-w-[60%]" style={{ color: row.meaning ? "var(--lj-text)" : "var(--lj-muted)" }}>
                  {row.meaning || "Will auto-fill online"}
                  {row.urduMeaning ? ` · ${row.urduMeaning}` : ""}
                </div>
              </div>
            ))}
            {enrichedPreview.length > 20 && (
              <div className="text-[11px] font-medium pt-1" style={{ color: "var(--lj-muted)" }}>
                +{enrichedPreview.length - 20} more words...
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500">
            {error}
          </div>
        )}

        {/* Actions */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
          style={{ borderColor: "var(--lj-border)" }}
        >
          <div className="flex items-center gap-2 text-xs font-medium" style={{ color: "var(--lj-accent)" }}>
            {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{progressText}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={importing}
              onClick={onClose}
              className="lj-tab-btn text-xs whitespace-nowrap disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={importing || !enrichedPreview.length}
              onClick={handleImport}
              className="lj-cta-btn text-xs whitespace-nowrap disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : enrichedPreview.length > 0 ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <FileUp className="h-3.5 w-3.5" />
              )}
              <span>
                {importing
                  ? "Importing..."
                  : `Import ${enrichedPreview.length} Words`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
