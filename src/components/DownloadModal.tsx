import {
  BookOpen,
  CircleCheck,
  CodeXml,
  Download,
  FileCode2,
  FileJson,
  FileText,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { EnrichedGrammarRule } from "../types/grammar";
import type { StudyProgress } from "../types/progress";
import type { ChoukaiTrack, DokkaiPassage } from "../types/studio";
import {
  downloadFullWebBackupJson,
  downloadOfflineInteractiveHtmlApp,
  downloadOfflineStudyBook,
  downloadProgramPackageZip,
  parseAndRestoreFullWebBackupJson,
} from "../utils/exportProgram";

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: EnrichedGrammarRule[];
  passages: DokkaiPassage[];
  tracks: ChoukaiTrack[];
  progress: StudyProgress;
  selectedPracticeRuleIds: string[];
  isDark: boolean;
  onRestoredBackup: (
    nextProgress: StudyProgress,
    nextSelectedIds: string[]
  ) => void;
}

export function DownloadModal({
  isOpen,
  onClose,
  rules,
  passages,
  tracks,
  progress,
  selectedPracticeRuleIds,
  isDark,
  onRestoredBackup,
}: DownloadModalProps) {
  const [downloadingOfflineHtml, setDownloadingOfflineHtml] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedRules = rules.filter((r) =>
    selectedPracticeRuleIds.includes(r.id)
  );

  const handleDownloadOfflineHtmlApp = async () => {
    setDownloadingOfflineHtml(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const msg = await downloadOfflineInteractiveHtmlApp({
        rules,
        passages,
        tracks,
        progress,
        selectedPracticeRuleIds,
        isDark,
      });
      setStatusMessage(msg);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Export failed. Please try again."
      );
    } finally {
      setDownloadingOfflineHtml(false);
    }
  };

  const handleDownloadProgramZip = async () => {
    setDownloadingZip(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const msg = await downloadProgramPackageZip(
        rules,
        passages,
        tracks,
        progress,
        selectedPracticeRuleIds,
        isDark
      );
      setStatusMessage(msg);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Download failed. Please try again."
      );
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDownloadOfflineBook = () => {
    setErrorMessage(null);
    downloadOfflineStudyBook(rules);
    setStatusMessage(
      "Offline Grammar Book downloaded (bunpou-studio-grammar-book.html)."
    );
  };

  const handleDownloadMyPractice = () => {
    if (selectedRules.length === 0) return;
    setErrorMessage(null);
    downloadOfflineStudyBook(
      selectedRules,
      "Bunpou Studio — My Practice Selected Rules",
      "bunpou-studio-my-practice.html"
    );
    setStatusMessage(
      `My Practice study guide downloaded (${selectedRules.length} rules).`
    );
  };

  const handleDownloadJson = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const info = await downloadFullWebBackupJson(
        rules,
        progress,
        selectedPracticeRuleIds
      );
      setStatusMessage(
        `Complete web progress backup downloaded (${info.trackedKeys} studio stores, ${info.ankiCards} custom/dictionary Anki cards).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not export backup JSON."
      );
    }
  };

  const handleRestoreBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const text = await file.text();
      const restored = await parseAndRestoreFullWebBackupJson(text);
      onRestoredBackup(restored.progress, restored.selectedPracticeRuleIds);
      const extras = [
        restored.restoredKeysCount > 0
          ? `${restored.restoredKeysCount} studio stores`
          : null,
        restored.restoredAnki ? "Anki collection" : null,
      ].filter(Boolean);
      setStatusMessage(
        `Backup restored (${restored.progress.masteredIds.length} mastered, ${restored.selectedPracticeRuleIds.length} in My Practice${extras.length ? `, ${extras.join(" + ")}` : ""}).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not read backup JSON file."
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 dark:bg-[#090018]/80"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop max-h-[90vh] w-full max-w-[620px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-[#34176E] dark:bg-[#1A0640]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4 dark:border-[#34176E] dark:bg-[#150436]">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-[#C4B5FD]">
              Export &amp; Offline Browser Use
            </p>
            <h2
              id="download-modal-title"
              className="mt-0.5 font-[var(--font-display)] text-xl font-semibold text-slate-900 dark:text-[#F5F3FF]"
            >
              Download Program &amp; Offline HTML
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#C4B5FD] dark:hover:text-[#F5F3FF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-6">
          <div className="flex flex-col gap-3 rounded-xl border border-[#6D28D9]/30 bg-[#6D28D9]/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#A78BFA]/35 dark:bg-[#8B5CF6]/15">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6D28D9]/25 bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA]/35 dark:bg-[#8B5CF6]/20 dark:text-[#C4B5FD]">
                <FileCode2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#F5F3FF]">
                  Full Offline Interactive App (.html)
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C4B5FD]/85">
                  Single self-contained HTML file with all {rules.length} rules,
                  Quiz, Flashcards, Dokkai &amp; Choukai for offline browsers.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={downloadingOfflineHtml}
              onClick={handleDownloadOfflineHtmlApp}
              className="accent-primary-btn cursor-pointer inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors disabled:cursor-wait disabled:opacity-60 whitespace-nowrap"
            >
              {downloadingOfflineHtml ? (
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>
                {downloadingOfflineHtml ? "Saving..." : "Download HTML"}
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#34176E] dark:bg-[#150436]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#6D28D9]/20 bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA]/30 dark:bg-[#8B5CF6]/15 dark:text-[#C4B5FD]">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#F5F3FF]">
                  Printable Grammar Book (.html)
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C4B5FD]/85">
                  Clean readable document of all {rules.length} N5 &amp; N4
                  rules with English, Urdu, Sindhi &amp; examples.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadOfflineBook}
              className="cursor-pointer inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#F5F3FF] dark:hover:bg-[#34176E]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save Book</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#34176E] dark:bg-[#150436]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-600/20 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                <CodeXml className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#F5F3FF]">
                  Complete Categorized Package (.zip)
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C4B5FD]/85">
                  Categorized index.html, css/studio.css, js/studio.js plus
                  Bunpo, KanjiKaku, Core 2000, Grammar Book &amp; JSON backup.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={downloadingZip}
              onClick={handleDownloadProgramZip}
              className="cursor-pointer inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60 whitespace-nowrap dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#F5F3FF] dark:hover:bg-[#34176E]"
            >
              {downloadingZip ? (
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{downloadingZip ? "Packaging..." : "Download ZIP"}</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#34176E] dark:bg-[#150436]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-600/20 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#F5F3FF]">
                  My Practice Selected Rules ({selectedRules.length})
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C4B5FD]/85">
                  {selectedRules.length > 0
                    ? "Save only the grammar rules you added to My Practice for offline study."
                    : "Add rules to My Practice inside Bunpo Studio to export a custom study sheet."}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={selectedRules.length === 0}
              onClick={handleDownloadMyPractice}
              className="cursor-pointer inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#F5F3FF] dark:hover:bg-[#34176E]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save Selected</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#34176E] dark:bg-[#150436]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-600/20 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300">
                <FileJson className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-[#F5F3FF]">
                  Full Web Progress Backup (.json)
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C4B5FD]/85">
                  Export or restore all studios: Anki decks, Dictionary, Dokkai,
                  Choukai, Mock Test, KanjiKaku, Core 2000 &amp; Bunpo.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="cursor-pointer inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#F5F3FF] dark:hover:bg-[#34176E]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-[#34176E] dark:bg-[#240A54] dark:text-[#F5F3FF] dark:hover:bg-[#34176E]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Restore</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleRestoreBackupFile}
                className="hidden"
              />
            </div>
          </div>

          {statusMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-300">
              <CircleCheck className="h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-400/35 dark:bg-rose-400/10 dark:text-rose-300">
              {errorMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
