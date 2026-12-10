import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  MoreVertical,
  Music,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  AnkiCard,
  AnkiCardTemplate,
  AnkiDeckMeta,
  AnkiMediaItem,
  AnkiNote,
  AnkiNoteType,
} from "../../types/anki";
import {
  extractClozeOrdinals,
  renderClozeText,
  renderMustacheTemplate,
} from "../../utils/ankiTemplateEngine";
import { buildEditableFieldsForCard } from "../../utils/ankiStorage";
import { AnkiHtmlRenderer } from "./AnkiHtmlRenderer";

interface AnkiNoteEditorModalProps {
  decks: AnkiDeckMeta[];
  noteTypes: AnkiNoteType[];
  mediaLibrary: AnkiMediaItem[];
  initialDeckId: string;
  initialNoteTypeId?: string;
  initialTemplatesOpen?: boolean;
  editingNote?: AnkiNote | null;
  editingCard?: AnkiCard | null;
  onSaveNewNote: (params: {
    noteTypeId: string;
    deckId: string;
    fields: Record<string, string>;
    tags: string[];
    mediaIds: string[];
  }) => void;
  onUpdateNote: (
    noteId: string,
    patch: {
      deckId: string;
      fields: Record<string, string>;
      tags: string[];
      mediaIds: string[];
    }
  ) => void;
  onUpdateBuiltInCard?: (
    card: AnkiCard,
    patch: {
      noteTypeId: string;
      deckId: string;
      fields: Record<string, string>;
      tags: string[];
      mediaIds: string[];
    }
  ) => void;
  onAddMediaItem: (item: AnkiMediaItem) => void;
  onUpdateNoteType: (updated: AnkiNoteType) => void;
  onOpenNoteTypeManager?: () => void;
  onClose: () => void;
}

const HIGHLIGHT_COLORS = [
  { label: "Blue", hex: "#4FA3E3" },
  { label: "Red", hex: "#E05252" },
  { label: "Green", hex: "#57B864" },
  { label: "Gold", hex: "#F59E0B" },
];

/* Exact AnkiDroid solid eye icon with dark pupil & white inner dot */
function AnkiPreviewEyeIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
    </svg>
  );
}

/* Exact horizontal rounded AnkiDroid paperclip icon */
function AnkiPaperclipIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16.5 7.5H7a4.5 4.5 0 0 0 0 9h10.5a3 3 0 0 0 0-6H8.5a1.5 1.5 0 0 0 0 3H16" />
    </svg>
  );
}

/* Exact Σ+ MathJax toolbar icon */
function AnkiSigmaPlusIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M15.5 6.5H7.2l4.8 5.2-4.8 5.3h8.3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="17.5" r="4" fill="#1F2125" stroke="currentColor" strokeWidth="1.4" />
      <path d="M17.5 15.6v3.8M15.6 17.5h3.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/* Rounded square [?] Front template icon */
function AnkiFrontCardIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="15"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9.8 9.6a2.3 2.3 0 0 1 4.4.7c0 1.4-2.2 1.8-2.2 3.1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16" r="1" fill="currentColor" />
    </svg>
  );
}

/* Rounded square [!] Back template icon */
function AnkiBackCardIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="15"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 8.2v5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="12" cy="15.8" r="1.05" fill="currentColor" />
    </svg>
  );
}

function resolveInitialNoteTypeId(
  noteTypes: AnkiNoteType[],
  editingNote?: AnkiNote | null,
  editingCard?: AnkiCard | null,
  initialNoteTypeId?: string
): string {
  if (initialNoteTypeId && noteTypes.some((m) => m.id === initialNoteTypeId)) {
    return initialNoteTypeId;
  }
  if (editingNote?.noteTypeId) return editingNote.noteTypeId;
  if (editingCard?.noteTypeId) return editingCard.noteTypeId;
  if (editingCard) {
    if (
      editingCard.deckId === "core-2000" ||
      editingCard.id.startsWith("core2000-")
    ) {
      const coreType = noteTypes.find((m) => m.id === "model-core2000");
      if (coreType) return coreType.id;
    }
    const jpType = noteTypes.find((m) => m.id === "model-japanese");
    if (jpType) return jpType.id;
  }
  return noteTypes[0]?.id || "model-core2000";
}

export function AnkiNoteEditorModal({
  decks,
  noteTypes,
  mediaLibrary,
  initialDeckId,
  initialNoteTypeId,
  initialTemplatesOpen = false,
  editingNote,
  editingCard,
  onSaveNewNote,
  onUpdateNote,
  onUpdateBuiltInCard,
  onAddMediaItem,
  onUpdateNoteType,
  onOpenNoteTypeManager,
  onClose,
}: AnkiNoteEditorModalProps) {
  const isEditingExisting = Boolean(editingNote || editingCard);

  const [selectedTypeId, setSelectedTypeId] = useState<string>(() =>
    resolveInitialNoteTypeId(
      noteTypes,
      editingNote,
      editingCard,
      initialNoteTypeId
    )
  );
  const [selectedDeckId, setSelectedDeckId] = useState<string>(
    editingNote?.deckId ||
      editingCard?.deckId ||
      initialDeckId ||
      decks[0]?.id ||
      ""
  );

  const activeNoteType = useMemo(
    () => noteTypes.find((m) => m.id === selectedTypeId) || noteTypes[0],
    [noteTypes, selectedTypeId]
  );

  const [fields, setFields] = useState<Record<string, string>>(() => {
    if (editingNote) return { ...editingNote.fields };
    if (editingCard) {
      return buildEditableFieldsForCard(editingCard, activeNoteType);
    }
    const init: Record<string, string> = {};
    for (const f of activeNoteType.fields) init[f] = "";
    return init;
  });

  const [collapsedFields, setCollapsedFields] = useState<Record<string, boolean>>({});
  const [tags, setTags] = useState<string[]>(
    editingNote?.tags || editingCard?.tags || []
  );
  const [tagInput, setTagInput] = useState("");
  const [tagsModalOpen, setTagsModalOpen] = useState(false);

  const [attachedMediaIds, setAttachedMediaIds] = useState<string[]>(
    editingNote?.mediaIds || editingCard?.mediaIds || []
  );
  const [focusedField, setFocusedField] = useState<string>(
    activeNoteType.fields[0] || "Front"
  );
  const [attachMenuField, setAttachMenuField] = useState<string | null>(null);
  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewBack, setPreviewBack] = useState(false);
  const [previewFromDraft, setPreviewFromDraft] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(initialTemplatesOpen);
  const [editorToast, setEditorToast] = useState<string | null>(null);

  // Card types editor draft state
  const [draftTemplates, setDraftTemplates] = useState<AnkiCardTemplate[]>(() =>
    initialTemplatesOpen ? activeNoteType.templates.map((t) => ({ ...t })) : []
  );
  const [draftTplIdx, setDraftTplIdx] = useState(0);
  const [draftCss, setDraftCss] = useState(() =>
    initialTemplatesOpen ? activeNoteType.css || "" : ""
  );
  const [templateTab, setTemplateTab] = useState<"front" | "back" | "styling">(
    "front"
  );
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);
  const [renameTplModalOpen, setRenameTplModalOpen] = useState(false);
  const [renameTplInput, setRenameTplInput] = useState("");

  const fieldRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetFieldRef = useRef<string | null>(null);

  const nonFilteredDecks = useMemo(
    () => decks.filter((d) => !d.isFiltered),
    [decks]
  );

  const selectedDeck = useMemo(
    () =>
      nonFilteredDecks.find((d) => d.id === selectedDeckId) ||
      nonFilteredDecks[0],
    [nonFilteredDecks, selectedDeckId]
  );

  const notifyLocal = (msg: string) => {
    setEditorToast(msg);
    window.setTimeout(() => setEditorToast(null), 2200);
  };

  // Auto-size visible textareas so values match AnkiDroid's crisp underlined inputs
  useEffect(() => {
    for (const f of activeNoteType.fields) {
      if (collapsedFields[f]) continue;
      const el = fieldRefs.current[f];
      if (!el) continue;
      el.style.height = "auto";
      el.style.height = `${Math.max(34, el.scrollHeight)}px`;
    }
  }, [fields, activeNoteType.fields, collapsedFields]);

  const handleNoteTypeChange = (nextId: string) => {
    setSelectedTypeId(nextId);
    const nextModel = noteTypes.find((m) => m.id === nextId);
    if (nextModel) {
      setFocusedField(nextModel.fields[0] || "Front");
      setFields((prev) => {
        if (editingCard && !editingCard.fields) {
          return buildEditableFieldsForCard(editingCard, nextModel);
        }
        const next: Record<string, string> = {};
        for (const f of nextModel.fields) {
          next[f] = prev[f] || "";
        }
        return next;
      });
    }
  };

  const wrapSelectionWith = (before: string, after: string) => {
    const fieldName = focusedField || activeNoteType.fields[0];
    const el = fieldRefs.current[fieldName];
    const curVal = fields[fieldName] || "";
    if (!el) {
      setFields((prev) => ({
        ...prev,
        [fieldName]: `${curVal}${before}${after}`,
      }));
      return;
    }
    const start = el.selectionStart ?? curVal.length;
    const end = el.selectionEnd ?? curVal.length;
    const selected = curVal.slice(start, end);
    const insertion = selected ? `${before}${selected}${after}` : `${before}${after}`;
    const nextVal = `${curVal.slice(0, start)}${insertion}${curVal.slice(end)}`;
    setFields((prev) => ({ ...prev, [fieldName]: nextVal }));
    window.requestAnimationFrame(() => {
      el.focus();
      const caret = start + before.length + selected.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const handleInsertCloze = (explicitNum?: number) => {
    const fieldName = focusedField || activeNoteType.fields[0];
    const curVal = fields[fieldName] || "";
    const existing = extractClozeOrdinals(curVal);
    const nextOrd =
      explicitNum || (existing.length > 0 ? Math.max(...existing) + 1 : 1);
    wrapSelectionWith(`{{c${nextOrd}::`, "}}");
  };

  const handleAddTag = () => {
    const tokens = tagInput
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    setTags((prev) => Array.from(new Set([...prev, ...tokens])));
    setTagInput("");
  };

  const handleFileUpload = (
    file: File | undefined,
    kind: "image" | "audio"
  ) => {
    if (!file) return;
    const targetField =
      uploadTargetFieldRef.current || focusedField || activeNoteType.fields[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const item: AnkiMediaItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: file.name,
        mimeType: file.type || (kind === "image" ? "image/png" : "audio/mpeg"),
        kind,
        dataUrl: reader.result,
        sizeBytes: file.size,
        createdAt: Date.now(),
      };
      onAddMediaItem(item);
      setAttachedMediaIds((prev) => [...prev, item.id]);
      if (targetField) {
        const tagText =
          kind === "audio" ? `[sound:${file.name}]` : `<img src="${file.name}">`;
        setFields((prev) => ({
          ...prev,
          [targetField]: prev[targetField]
            ? `${prev[targetField]}\n${tagText}`
            : tagText,
        }));
      }
      notifyLocal(`Attached ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const openTemplateEditor = () => {
    setDraftTemplates(activeNoteType.templates.map((t) => ({ ...t })));
    setDraftTplIdx(0);
    setDraftCss(activeNoteType.css || "");
    setTemplateTab("front");
    setTemplateMenuOpen(false);
    setTemplatesOpen(true);
  };

  const handleSaveTemplates = () => {
    onUpdateNoteType({
      ...activeNoteType,
      templates: draftTemplates.map((t) => ({ ...t })),
      css: draftCss,
      customized: true,
    });
    if (initialTemplatesOpen) {
      onClose();
      return;
    }
    setTemplatesOpen(false);
    notifyLocal("Saved card types & CSS");
  };

  const previewQuestion = useMemo(() => {
    const tpl =
      previewFromDraft && draftTemplates[draftTplIdx]
        ? draftTemplates[draftTplIdx]
        : activeNoteType.templates[0];
    if (!tpl) return "";
    if (activeNoteType.kind === "cloze") {
      return renderClozeText(fields.Text || "", 1, false).trim();
    }
    return renderMustacheTemplate(tpl.qfmt, fields, {
      deckName: selectedDeck?.name || "Deck",
      tags,
    }).trim();
  }, [
    activeNoteType,
    draftTemplates,
    draftTplIdx,
    previewFromDraft,
    fields,
    selectedDeck,
    tags,
  ]);

  const previewAnswer = useMemo(() => {
    const tpl =
      previewFromDraft && draftTemplates[draftTplIdx]
        ? draftTemplates[draftTplIdx]
        : activeNoteType.templates[0];
    if (!tpl) return "";
    if (activeNoteType.kind === "cloze") {
      const text = renderClozeText(fields.Text || "", 1, true);
      const extra = fields["Back Extra"] ? `\n\n${fields["Back Extra"]}` : "";
      return `${text}${extra}`.trim();
    }
    return renderMustacheTemplate(tpl.afmt, fields, {
      deckName: selectedDeck?.name || "Deck",
      tags,
      frontSide: previewQuestion,
    }).trim();
  }, [
    activeNoteType,
    draftTemplates,
    draftTplIdx,
    previewFromDraft,
    fields,
    selectedDeck,
    tags,
    previewQuestion,
  ]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const firstNonEmpty = Object.values(fields).some((v) => v.trim().length > 0);
    if (!firstNonEmpty) {
      notifyLocal("First field cannot be empty");
      return;
    }

    if (editingNote) {
      onUpdateNote(editingNote.id, {
        deckId: selectedDeckId,
        fields,
        tags,
        mediaIds: attachedMediaIds,
      });
    } else if (editingCard && onUpdateBuiltInCard) {
      onUpdateBuiltInCard(editingCard, {
        noteTypeId: activeNoteType.id,
        deckId: selectedDeckId,
        fields,
        tags,
        mediaIds: attachedMediaIds,
      });
    } else {
      onSaveNewNote({
        noteTypeId: activeNoteType.id,
        deckId: selectedDeckId,
        fields,
        tags,
        mediaIds: attachedMediaIds,
      });
    }
    onClose();
  };

  const attachedMedia = mediaLibrary.filter((m) =>
    attachedMediaIds.includes(m.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#000000] text-[#F3F4F6]">
      {/* Hidden file inputs for paperclip media attachments */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFileUpload(e.target.files?.[0], "image");
          e.target.value = "";
        }}
      />
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          handleFileUpload(e.target.files?.[0], "audio");
          e.target.value = "";
        }}
      />

      {/* Exact AnkiDroid Top Bar */}
      <header className="flex h-[56px] shrink-0 items-center justify-between bg-[#000000] px-1.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <ArrowLeft className="h-[22px] w-[22px]" />
          </button>
          <h2 className="truncate text-[20px] font-normal tracking-normal text-[#F3F4F6]">
            {isEditingExisting ? "Edit note" : "Add note"}
          </h2>
        </div>

        <div className="relative flex items-center">
          <button
            type="button"
            onClick={() => handleSubmit()}
            aria-label="Save note"
            title="Save"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <Check className="h-[23px] w-[23px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setPreviewFromDraft(false);
              setPreviewBack(false);
              setPreviewOpen(true);
            }}
            aria-label="Preview"
            title="Preview"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <AnkiPreviewEyeIcon className="h-[22px] w-[22px]" />
          </button>

          <button
            type="button"
            onClick={() => setTopMenuOpen((v) => !v)}
            aria-label="More options"
            className="flex h-11 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <MoreVertical className="h-[21px] w-[21px]" />
          </button>

          {topMenuOpen && (
            <>
              <div
                onClick={() => setTopMenuOpen(false)}
                className="fixed inset-0 z-30"
              />
              <div className="absolute right-1 top-1 z-40 w-[215px] rounded-[6px] bg-[#202124] py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.88)]">
                <button
                  type="button"
                  onClick={() => {
                    setTopMenuOpen(false);
                    if (onOpenNoteTypeManager) onOpenNoteTypeManager();
                    else openTemplateEditor();
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Manage note types
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTopMenuOpen(false);
                    openTemplateEditor();
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Card types &amp; CSS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTopMenuOpen(false);
                    const text = activeNoteType.fields
                      .map((f) => `${f}: ${fields[f] || ""}`)
                      .join("\n");
                    navigator.clipboard?.writeText(text).catch(() => {});
                    notifyLocal("Copied fields to clipboard");
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Copy fields
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTopMenuOpen(false);
                    onClose();
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                >
                  Discard changes
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Scrollable Note Body (Edge-to-Edge AnkiDroid Pure Black) */}
      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto px-4 pt-2 pb-6"
      >
        {/* Type & Deck Spinner Rows */}
        <div className="space-y-3.5 pb-4">
          {/* Type: row */}
          <div className="relative flex items-center">
            <span className="w-[58px] shrink-0 text-[13.5px] font-normal text-[#E5E7EB]">
              Type:
            </span>
            <div className="relative flex flex-1 items-center justify-between pr-1">
              <span
                className={`truncate text-[15.5px] font-normal ${
                  editingNote ? "text-[#9AA0A6]" : "text-white"
                }`}
              >
                {activeNoteType.name}
              </span>
              <span aria-hidden="true" className="text-[10px] text-[#E5E7EB]">
                ▼
              </span>
              <select
                aria-label="Note type"
                value={activeNoteType.id}
                disabled={Boolean(editingNote)}
                onChange={(e) => handleNoteTypeChange(e.target.value)}
                className="absolute inset-0 h-full w-full opacity-0 cursor-pointer disabled:cursor-default"
              >
                {noteTypes.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#202124] text-white">
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Deck: row */}
          <div className="relative flex items-center">
            <span className="w-[58px] shrink-0 text-[13.5px] font-normal text-[#E5E7EB]">
              Deck:
            </span>
            <div className="relative flex flex-1 items-center justify-between pr-1">
              <span className="truncate text-[15.5px] font-normal text-white">
                {selectedDeck?.name || "Core 2000"}
              </span>
              <span aria-hidden="true" className="text-[10px] text-[#E5E7EB]">
                ▼
              </span>
              <select
                aria-label="Deck"
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
                className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
              >
                {nonFilteredDecks.map((d) => (
                  <option key={d.id} value={d.id} className="bg-[#202124] text-white">
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Fields List (exact underlined AnkiDroid layout) */}
        <div className="space-y-3">
          {activeNoteType.fields.map((fieldName) => {
            const isFocused = focusedField === fieldName;
            const isCollapsed = Boolean(collapsedFields[fieldName]);
            const isAttachOpen = attachMenuField === fieldName;

            return (
              <div key={fieldName} className="relative">
                {/* Field Header Line: Name left, Paperclip + Chevron right */}
                <div className="flex items-center justify-between py-0.5">
                  <label
                    htmlFor={`anki-field-${fieldName}`}
                    onClick={() => {
                      if (isCollapsed) {
                        setCollapsedFields((prev) => ({
                          ...prev,
                          [fieldName]: false,
                        }));
                      }
                      setFocusedField(fieldName);
                    }}
                    className="text-[13.5px] font-normal text-[#E5E7EB] cursor-pointer"
                  >
                    {fieldName}
                  </label>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setAttachMenuField((cur) =>
                          cur === fieldName ? null : fieldName
                        )
                      }
                      title={`Attach media to ${fieldName}`}
                      aria-label={`Attach media to ${fieldName}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#D1D5DB] hover:bg-white/[0.08] hover:text-white cursor-pointer"
                    >
                      <AnkiPaperclipIcon className="h-[19px] w-[19px]" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedFields((prev) => ({
                          ...prev,
                          [fieldName]: !prev[fieldName],
                        }))
                      }
                      aria-label={
                        isCollapsed ? `Expand ${fieldName}` : `Collapse ${fieldName}`
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#D1D5DB] hover:bg-white/[0.08] hover:text-white cursor-pointer"
                    >
                      {isCollapsed ? (
                        <ChevronDown className="h-[18px] w-[18px]" />
                      ) : (
                        <ChevronUp className="h-[18px] w-[18px]" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Inline Paperclip Attach Popover */}
                {isAttachOpen && (
                  <>
                    <div
                      onClick={() => setAttachMenuField(null)}
                      className="fixed inset-0 z-20"
                    />
                    <div className="absolute right-8 top-7 z-30 w-48 rounded-[6px] bg-[#202124] py-1 shadow-[0_8px_24px_rgba(0,0,0,0.85)]">
                      <button
                        type="button"
                        onClick={() => {
                          uploadTargetFieldRef.current = fieldName;
                          setAttachMenuField(null);
                          imageInputRef.current?.click();
                        }}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[14px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                      >
                        <ImageIcon className="h-4 w-4 text-[#57B864]" />
                        <span>Add image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          uploadTargetFieldRef.current = fieldName;
                          setAttachMenuField(null);
                          audioInputRef.current?.click();
                        }}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[14px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                      >
                        <Music className="h-4 w-4 text-[#F59E0B]" />
                        <span>Add audio</span>
                      </button>
                    </div>
                  </>
                )}

                {/* Underlined Field Input */}
                {!isCollapsed && (
                  <textarea
                    id={`anki-field-${fieldName}`}
                    ref={(el) => {
                      fieldRefs.current[fieldName] = el;
                    }}
                    rows={1}
                    value={fields[fieldName] || ""}
                    onFocus={() => setFocusedField(fieldName)}
                    onChange={(e) =>
                      setFields((prev) => ({
                        ...prev,
                        [fieldName]: e.target.value,
                      }))
                    }
                    className={`w-full resize-none overflow-hidden bg-transparent px-0 pt-0.5 pb-1.5 text-[17.5px] leading-[1.42] text-white placeholder-[#5A6270] focus:outline-none ${
                      isFocused
                        ? "border-b-[2px] border-[#4FA3E3]"
                        : "border-b border-[#8C8F94]"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Attached Media Chips (only visible when user attaches media files) */}
        {attachedMedia.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {attachedMedia.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-2 rounded-[6px] bg-[#202124] px-2.5 py-1.5 text-xs"
              >
                {m.kind === "image" ? (
                  <img
                    src={m.dataUrl}
                    alt={m.name}
                    className="h-6 w-6 rounded object-cover"
                  />
                ) : (
                  <Music className="h-4 w-4 text-[#F59E0B]" />
                )}
                <span className="max-w-[140px] truncate text-[#E5E7EB]">
                  {m.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachedMediaIds((prev) =>
                      prev.filter((id) => id !== m.id)
                    )
                  }
                  className="text-[#E05252] hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Tappable Bars: Tags & Cards (Exact match to Screenshot 2) */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => setTagsModalOpen(true)}
            className="w-full rounded-[6px] bg-[#282A2E] px-4 py-3.5 text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-[#323439] transition-colors cursor-pointer"
          >
            {tags.length > 0 ? `Tags: ${tags.join(" ")}` : "Tags:"}
          </button>

          <button
            type="button"
            onClick={openTemplateEditor}
            className="w-full rounded-[6px] bg-[#282A2E] px-4 py-3.5 text-left text-[15.5px] font-normal text-[#E8EAED] hover:bg-[#323439] transition-colors cursor-pointer"
          >
            Cards: {activeNoteType.templates.map((t) => t.name).join(", ")}
          </button>
        </div>
      </form>

      {/* Color / Plus Popovers above Toolbar */}
      {showColorMenu && (
        <div className="flex items-center justify-center gap-3 border-t border-white/10 bg-[#1B1D21] px-4 py-2">
          <span className="text-xs text-[#9AA0A6]">Text color:</span>
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                setShowColorMenu(false);
                wrapSelectionWith(`<span style="color:${c.hex}">`, "</span>");
              }}
              title={c.label}
              className="h-6 w-6 rounded-full border border-white/30 cursor-pointer"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      )}

      {showPlusMenu && (
        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/10 bg-[#1B1D21] px-3 py-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setShowPlusMenu(false);
              handleInsertCloze(1);
            }}
            className="rounded-md bg-[#2A2D34] px-2.5 py-1.5 text-[#E8EAED] hover:bg-[#363A43] cursor-pointer"
          >
            Cloze [c1]
          </button>
          <button
            type="button"
            onClick={() => {
              setShowPlusMenu(false);
              handleInsertCloze();
            }}
            className="rounded-md bg-[#2A2D34] px-2.5 py-1.5 text-[#E8EAED] hover:bg-[#363A43] cursor-pointer"
          >
            Cloze [+c]
          </button>
          <button
            type="button"
            onClick={() => {
              setShowPlusMenu(false);
              wrapSelectionWith("[", "]");
            }}
            className="rounded-md bg-[#2A2D34] px-2.5 py-1.5 text-[#E8EAED] hover:bg-[#363A43] cursor-pointer"
          >
            Furigana [ ]
          </button>
          <button
            type="button"
            onClick={() => {
              setShowPlusMenu(false);
              uploadTargetFieldRef.current =
                focusedField || activeNoteType.fields[0];
              imageInputRef.current?.click();
            }}
            className="rounded-md bg-[#2A2D34] px-2.5 py-1.5 text-[#E8EAED] hover:bg-[#363A43] cursor-pointer"
          >
            Image
          </button>
          <button
            type="button"
            onClick={() => {
              setShowPlusMenu(false);
              uploadTargetFieldRef.current =
                focusedField || activeNoteType.fields[0];
              audioInputRef.current?.click();
            }}
            className="rounded-md bg-[#2A2D34] px-2.5 py-1.5 text-[#E8EAED] hover:bg-[#363A43] cursor-pointer"
          >
            Audio
          </button>
        </div>
      )}

      {/* Exact Sticky Bottom Formatting Toolbar (B  I  U  —  T  Tt  Σ+  [+]) */}
      <footer className="flex h-[48px] shrink-0 items-center justify-around bg-[#1F2125] px-1 text-[#E5E7EB]">
        <button
          type="button"
          onClick={() => wrapSelectionWith("<b>", "</b>")}
          title="Bold"
          className="flex h-10 w-10 items-center justify-center rounded text-[18px] font-bold hover:bg-white/[0.08] cursor-pointer"
        >
          B
        </button>

        <button
          type="button"
          onClick={() => wrapSelectionWith("<i>", "</i>")}
          title="Italic"
          className="flex h-10 w-10 items-center justify-center rounded font-serif text-[19px] italic hover:bg-white/[0.08] cursor-pointer"
        >
          I
        </button>

        <button
          type="button"
          onClick={() => wrapSelectionWith("<u>", "</u>")}
          title="Underline"
          className="flex h-10 w-10 items-center justify-center rounded text-[18px] font-medium underline underline-offset-2 hover:bg-white/[0.08] cursor-pointer"
        >
          U
        </button>

        <button
          type="button"
          onClick={() => wrapSelectionWith("<hr>", "")}
          title="Horizontal line"
          className="flex h-10 w-10 items-center justify-center rounded hover:bg-white/[0.08] cursor-pointer"
        >
          <span className="block h-[2px] w-4 bg-current" />
        </button>

        <button
          type="button"
          onClick={() => {
            setShowPlusMenu(false);
            setShowColorMenu((v) => !v);
          }}
          title="Text color / style"
          className={`flex h-10 w-10 items-center justify-center rounded text-[18px] font-medium hover:bg-white/[0.08] cursor-pointer ${
            showColorMenu ? "text-[#4FA3E3]" : ""
          }`}
        >
          T
        </button>

        <button
          type="button"
          onClick={() =>
            wrapSelectionWith('<span style="font-size:1.25em">', "</span>")
          }
          title="Font size"
          className="flex h-10 w-10 items-center justify-center rounded hover:bg-white/[0.08] cursor-pointer"
        >
          <span className="inline-flex items-baseline leading-none">
            <span className="text-[18px] font-medium">T</span>
            <span className="text-[13px] font-medium -ml-0.5">T</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (activeNoteType.kind === "cloze") {
              handleInsertCloze();
            } else {
              wrapSelectionWith("\\(", "\\)");
            }
          }}
          title="MathJax / Cloze"
          className="flex h-10 w-10 items-center justify-center rounded hover:bg-white/[0.08] cursor-pointer"
        >
          <AnkiSigmaPlusIcon className="h-[22px] w-[22px]" />
        </button>

        <button
          type="button"
          onClick={() => {
            setShowColorMenu(false);
            setShowPlusMenu((v) => !v);
          }}
          title="More formatting & Cloze"
          className="flex h-10 w-10 items-center justify-center rounded hover:bg-white/[0.08] cursor-pointer"
        >
          <span
            className={`flex h-[20px] w-[20px] items-center justify-center rounded-[3px] border-[1.75px] ${
              showPlusMenu
                ? "border-[#4FA3E3] text-[#4FA3E3]"
                : "border-current"
            }`}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
          </span>
        </button>
      </footer>

      {/* Editor Toast */}
      {editorToast && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#2A2C30] px-4 py-2 text-xs font-medium text-white shadow-lg">
          {editorToast}
        </div>
      )}

      {/* Tags Editor Dialog (opened by tapping Tags: bar) */}
      {tagsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-medium text-white">Edit tags</h3>
              <button
                type="button"
                onClick={() => setTagsModalOpen(false)}
                className="rounded-full p-1 text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-[#2C2F36] px-2.5 py-1 text-xs text-[#E8EAED]"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTags((prev) => prev.filter((item) => item !== t))
                      }
                      className="text-[#9AA0A6] hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#9AA0A6]">No tags assigned yet.</p>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                autoFocus
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag (space-separated)..."
                className="flex-1 border-b-2 border-[#4FA3E3] bg-transparent py-1.5 text-[15px] text-white placeholder-[#606368] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 text-[14px] font-medium text-[#4FA3E3] cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setTagsModalOpen(false)}
                className="rounded-lg px-4 py-1.5 text-[14px] font-medium text-[#4FA3E3] hover:bg-white/[0.06] cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen AnkiDroid Card Types Screen (when tapping Cards: bar) */}
      {templatesOpen && (
        <div className="fixed inset-0 z-[55] flex flex-col bg-[#000000] text-[#F3F4F6]">
          {/* Top Bar: ←  Card types / Core 2000   ✓  👁  ⋮ */}
          <header className="flex h-[56px] shrink-0 items-center justify-between bg-[#000000] px-1.5">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (initialTemplatesOpen) {
                    onClose();
                  } else {
                    setTemplatesOpen(false);
                  }
                }}
                aria-label="Back from Card types"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <ArrowLeft className="h-[22px] w-[22px]" />
              </button>
              <div className="min-w-0">
                <h3 className="truncate text-[19px] font-normal leading-tight text-[#F3F4F6]">
                  Card types
                </h3>
                <p className="truncate text-[13.5px] font-normal text-[#E5E7EB]">
                  {activeNoteType.name}
                </p>
              </div>
            </div>

            <div className="relative flex items-center">
              <button
                type="button"
                onClick={handleSaveTemplates}
                aria-label="Save card types"
                title="Save"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <Check className="h-[23px] w-[23px]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreviewFromDraft(true);
                  setPreviewBack(templateTab === "back");
                  setPreviewOpen(true);
                }}
                aria-label="Preview card template"
                title="Preview"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <AnkiPreviewEyeIcon className="h-[22px] w-[22px]" />
              </button>

              <button
                type="button"
                onClick={() => setTemplateMenuOpen((v) => !v)}
                aria-label="Card type options"
                className="flex h-11 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <MoreVertical className="h-[21px] w-[21px]" />
              </button>

              {templateMenuOpen && (
                <>
                  <div
                    onClick={() => setTemplateMenuOpen(false)}
                    className="fixed inset-0 z-30"
                  />
                  <div className="absolute right-1 top-1 z-40 w-[210px] rounded-[6px] bg-[#202124] py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.88)]">
                    <button
                      type="button"
                      onClick={() => {
                        setTemplateMenuOpen(false);
                        const nextIdx = draftTemplates.length;
                        setDraftTemplates((prev) => [
                          ...prev,
                          {
                            id: `tpl-${Date.now()}`,
                            name: `Card ${nextIdx + 1}`,
                            qfmt: prev[0]?.qfmt || "{{Front}}",
                            afmt: prev[0]?.afmt || "{{FrontSide}}\n<hr id=answer>\n{{Back}}",
                          },
                        ]);
                        setDraftTplIdx(nextIdx);
                      }}
                      className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTemplateMenuOpen(false);
                        setRenameTplInput(
                          draftTemplates[draftTplIdx]?.name || ""
                        );
                        setRenameTplModalOpen(true);
                      }}
                      className="w-full px-4 py-2.5 text-left text-[15px] text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      disabled={draftTemplates.length <= 1}
                      onClick={() => {
                        setTemplateMenuOpen(false);
                        if (draftTemplates.length <= 1) return;
                        setDraftTemplates((prev) =>
                          prev.filter((_, i) => i !== draftTplIdx)
                        );
                        setDraftTplIdx(0);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-[15px] ${
                        draftTemplates.length > 1
                          ? "text-[#E8EAED] hover:bg-white/[0.06] cursor-pointer"
                          : "text-[#606368] cursor-default"
                      }`}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </header>

          {/* Horizontal Template Name Tab Strip (e.g. Recognition) */}
          <div className="flex shrink-0 items-center gap-6 overflow-x-auto border-b border-[#2D3035] px-4 pt-1.5">
            {draftTemplates.map((t, idx) => {
              const isSelected = idx === draftTplIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDraftTplIdx(idx)}
                  className={`shrink-0 border-b-[2px] pb-2.5 pt-1 text-[14.5px] transition-colors cursor-pointer ${
                    isSelected
                      ? "border-white font-medium text-white"
                      : "border-transparent font-normal text-[#9AA0A6] hover:text-white"
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          {/* Code Editor Surface with Blue Bottom Focus Line */}
          <div className="flex flex-1 flex-col px-4 pt-4 pb-3 min-h-0">
            <textarea
              aria-label={
                templateTab === "front"
                  ? "Front template HTML"
                  : templateTab === "back"
                    ? "Back template HTML"
                    : "Card CSS styling"
              }
              value={
                templateTab === "front"
                  ? draftTemplates[draftTplIdx]?.qfmt || ""
                  : templateTab === "back"
                    ? draftTemplates[draftTplIdx]?.afmt || ""
                    : draftCss
              }
              onChange={(e) => {
                const val = e.target.value;
                if (templateTab === "styling") {
                  setDraftCss(val);
                  return;
                }
                setDraftTemplates((prev) =>
                  prev.map((tpl, idx) =>
                    idx === draftTplIdx
                      ? {
                          ...tpl,
                          qfmt: templateTab === "front" ? val : tpl.qfmt,
                          afmt: templateTab === "back" ? val : tpl.afmt,
                        }
                      : tpl
                  )
                );
              }}
              spellCheck={false}
              className="flex-1 w-full resize-none border-b-[2px] border-[#4FA3E3] bg-transparent pb-2 text-[17px] leading-[1.45] text-[#E8EAED] focus:outline-none"
            />
          </div>

          {/* Bottom 3-Tab Bar: Front [?] · Back [!] · Styling CSS */}
          <nav
            aria-label="Template sections"
            className="grid h-[68px] shrink-0 grid-cols-3 items-center bg-[#0B0D10]"
          >
            <button
              type="button"
              onClick={() => setTemplateTab("front")}
              className="flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer"
            >
              <span
                className={`flex h-[30px] w-[58px] items-center justify-center rounded-full transition-colors ${
                  templateTab === "front" ? "bg-[#19232E]" : "bg-transparent"
                }`}
              >
                <AnkiFrontCardIcon className="h-[21px] w-[21px] text-[#4FA3E3]" />
              </span>
              <span className="text-[12.5px] font-medium text-[#4FA3E3]">
                Front
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTemplateTab("back")}
              className="flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer"
            >
              <span
                className={`flex h-[30px] w-[58px] items-center justify-center rounded-full transition-colors ${
                  templateTab === "back" ? "bg-[#19232E]" : "bg-transparent"
                }`}
              >
                <AnkiBackCardIcon className="h-[21px] w-[21px] text-[#4FA3E3]" />
              </span>
              <span className="text-[12.5px] font-medium text-[#4FA3E3]">
                Back
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTemplateTab("styling")}
              className="flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer"
            >
              <span
                className={`flex h-[30px] w-[58px] items-center justify-center rounded-full transition-colors ${
                  templateTab === "styling" ? "bg-[#19232E]" : "bg-transparent"
                }`}
              >
                <span className="text-[12px] font-bold tracking-tight text-[#4FA3E3]">
                  CSS
                </span>
              </span>
              <span className="text-[12.5px] font-medium text-[#4FA3E3]">
                Styling
              </span>
            </button>
          </nav>
        </div>
      )}

      {/* Rename Card Type Modal */}
      {renameTplModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = renameTplInput.trim();
              if (!clean) return;
              setDraftTemplates((prev) =>
                prev.map((tpl, i) =>
                  i === draftTplIdx ? { ...tpl, name: clean } : tpl
                )
              );
              setRenameTplModalOpen(false);
            }}
            className="w-full max-w-xs rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl"
          >
            <h4 className="text-[18px] font-medium text-white">
              Rename card type
            </h4>
            <input
              type="text"
              autoFocus
              value={renameTplInput}
              onChange={(e) => setRenameTplInput(e.target.value)}
              className="w-full border-b-2 border-[#4FA3E3] bg-transparent py-1.5 text-[16px] text-white focus:outline-none"
            />
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setRenameTplModalOpen(false)}
                className="px-3 py-1.5 text-[14px] font-medium text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-[14px] font-medium text-[#4FA3E3] cursor-pointer"
              >
                OK
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Live HTML + Scoped CSS Card Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#11151C] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">
                Card Preview ({activeNoteType.name})
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-full p-1 text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-[180px] max-h-[60vh] overflow-y-auto rounded-xl border border-white/10 bg-[#000000] p-5 flex flex-col items-center justify-center text-center">
              <AnkiHtmlRenderer
                html={
                  previewBack
                    ? previewAnswer || "(Empty)"
                    : previewQuestion || "(Empty)"
                }
                css={previewFromDraft ? draftCss : activeNoteType.css}
                mediaLibrary={mediaLibrary}
                className="w-full"
              />
            </div>
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setPreviewBack((v) => !v)}
                className="rounded-xl bg-[#4FA3E3] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {previewBack ? "Show Front" : "Show Back"}
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-xl px-4 py-2 text-xs text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
