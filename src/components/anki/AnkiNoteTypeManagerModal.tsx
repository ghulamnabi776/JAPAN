import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Code2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { DEFAULT_ANKI_CARD_CSS } from "../../data/ankiNoteTypes";
import type { AnkiNoteModelKind, AnkiNoteType } from "../../types/anki";

interface AnkiNoteTypeManagerModalProps {
  noteTypes: AnkiNoteType[];
  noteCountByType: Record<string, number>;
  onAddNoteType: (created: AnkiNoteType) => void;
  onUpdateNoteType: (updated: AnkiNoteType) => void;
  onDeleteNoteType: (noteTypeId: string) => void;
  onOpenCardTypesEditor: (noteTypeId: string) => void;
  onClose: () => void;
}

export function AnkiNoteTypeManagerModal({
  noteTypes,
  noteCountByType,
  onAddNoteType,
  onUpdateNoteType,
  onDeleteNoteType,
  onOpenCardTypesEditor,
  onClose,
}: AnkiNoteTypeManagerModalProps) {
  const [selectedId, setSelectedId] = useState<string>(noteTypes[0]?.id || "");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [cloneSourceId, setCloneSourceId] = useState<string>(
    noteTypes.find((m) => m.id === "model-basic")?.id || noteTypes[0]?.id || ""
  );
  const [newKind, setNewKind] = useState<AnkiNoteModelKind>("basic");
  const [newFieldInput, setNewFieldInput] = useState("");
  const [renameFieldIdx, setRenameFieldIdx] = useState<number | null>(null);
  const [renameFieldText, setRenameFieldText] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const active = noteTypes.find((m) => m.id === selectedId) || noteTypes[0];

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleCreateNoteType = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const base = noteTypes.find((m) => m.id === cloneSourceId);
    const now = Date.now();
    const created: AnkiNoteType = base
      ? {
          ...base,
          id: `model-custom-${now}`,
          name: clean,
          isBuiltIn: false,
          customized: true,
          fields: [...base.fields],
          templates: base.templates.map((t, idx) => ({
            ...t,
            id: `tpl-${now}-${idx}`,
          })),
        }
      : {
          id: `model-custom-${now}`,
          name: clean,
          kind: newKind,
          isBuiltIn: false,
          customized: true,
          fields: newKind === "cloze" ? ["Text", "Back Extra"] : ["Front", "Back"],
          templates: [
            {
              id: `tpl-${now}-0`,
              name: "Card 1",
              qfmt: newKind === "cloze" ? "{{cloze:Text}}" : "{{Front}}",
              afmt:
                newKind === "cloze"
                  ? "{{cloze:Text}}<br>{{Back Extra}}"
                  : "{{FrontSide}}\n<hr id=answer>\n{{Back}}",
            },
          ],
          css: DEFAULT_ANKI_CARD_CSS,
        };
    onAddNoteType(created);
    setSelectedId(created.id);
    setNewName("");
    setAddModalOpen(false);
    notify(`Created "${clean}"`);
  };

  const handleAddField = () => {
    if (!active) return;
    const clean = newFieldInput.trim();
    if (!clean) return;
    if (active.fields.includes(clean)) {
      notify("Field already exists");
      return;
    }
    onUpdateNoteType({
      ...active,
      fields: [...active.fields, clean],
      customized: true,
    });
    setNewFieldInput("");
    notify(`Added field "${clean}"`);
  };

  const handleMoveField = (idx: number, dir: -1 | 1) => {
    if (!active) return;
    const target = idx + dir;
    if (target < 0 || target >= active.fields.length) return;
    const copy = [...active.fields];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    onUpdateNoteType({ ...active, fields: copy, customized: true });
  };

  const handleRemoveField = (idx: number) => {
    if (!active || active.fields.length <= 1) return;
    const copy = active.fields.filter((_, i) => i !== idx);
    onUpdateNoteType({ ...active, fields: copy, customized: true });
  };

  return (
    <div className="fixed inset-0 z-[58] flex flex-col bg-[#000000] text-[#F3F4F6]">
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#26292E] bg-[#000000] px-1.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <ArrowLeft className="h-[22px] w-[22px]" />
          </button>
          <h2 className="truncate text-[20px] font-normal text-white">
            Manage note types
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="mr-2 inline-flex items-center gap-1.5 rounded-full bg-[#4FA3E3] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#5DB0EC] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 max-w-2xl w-full mx-auto">
        {/* Note Types List */}
        <section className="space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#9AA0A6] px-1">
            Note Types ({noteTypes.length})
          </div>
          <div className="divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-[#0B0D11] overflow-hidden">
            {noteTypes.map((nt) => {
              const isSelected = active?.id === nt.id;
              const notesCount = noteCountByType[nt.id] || 0;
              return (
                <button
                  key={nt.id}
                  type="button"
                  onClick={() => setSelectedId(nt.id)}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#19232E] text-white"
                      : "hover:bg-white/[0.04] text-[#E5E7EB]"
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <div className="truncate text-[15.5px] font-medium">
                      {nt.name}
                    </div>
                    <div className="text-[12px] text-[#9AA0A6] mt-0.5">
                      {nt.fields.length} field(s) • {nt.templates.length} card
                      template(s) • {notesCount} note(s)
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-[#4FA3E3]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Note Type Details: Rename, Edit Cards/CSS, Fields */}
        {active && (
          <section className="space-y-4 rounded-xl border border-white/10 bg-[#0B0D11] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <label className="block text-[11px] uppercase tracking-wider text-[#9AA0A6] mb-1">
                  Note Type Name
                </label>
                <input
                  type="text"
                  value={active.name}
                  onChange={(e) =>
                    onUpdateNoteType({
                      ...active,
                      name: e.target.value,
                      customized: true,
                    })
                  }
                  className="w-full border-b border-[#8C8F94] focus:border-[#4FA3E3] bg-transparent py-1 text-[16px] text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-3 sm:pt-0">
                <button
                  type="button"
                  onClick={() => onOpenCardTypesEditor(active.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#19232E] border border-[#4FA3E3]/40 px-3.5 py-2 text-xs font-semibold text-[#4FA3E3] hover:bg-[#213040] cursor-pointer"
                >
                  <Code2 className="h-4 w-4" />
                  <span>Cards &amp; CSS</span>
                </button>

                {!active.isBuiltIn && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteNoteType(active.id);
                      setSelectedId(noteTypes[0]?.id || "");
                      notify(`Deleted "${active.name}"`);
                    }}
                    title="Delete custom note type"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E05252]/40 text-[#FCA5A5] hover:bg-[#E05252]/15 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Fields Management */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#4FA3E3]">
                Fields
              </div>
              <div className="space-y-1.5">
                {active.fields.map((fieldName, idx) => (
                  <div
                    key={`${fieldName}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#14171D] px-3 py-2"
                  >
                    {renameFieldIdx === idx ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const clean = renameFieldText.trim();
                          if (clean) {
                            const nextFields = active.fields.map((f, i) =>
                              i === idx ? clean : f
                            );
                            onUpdateNoteType({
                              ...active,
                              fields: nextFields,
                              customized: true,
                            });
                          }
                          setRenameFieldIdx(null);
                        }}
                        className="flex flex-1 items-center gap-2"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={renameFieldText}
                          onChange={(e) => setRenameFieldText(e.target.value)}
                          className="flex-1 border-b border-[#4FA3E3] bg-transparent text-sm text-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="text-xs font-medium text-[#4FA3E3] cursor-pointer"
                        >
                          OK
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setRenameFieldIdx(idx);
                          setRenameFieldText(fieldName);
                        }}
                        className="flex-1 text-left text-[14.5px] text-white hover:text-[#4FA3E3] cursor-pointer truncate"
                      >
                        {idx + 1}. {fieldName}
                      </button>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveField(idx, -1)}
                        className="p-1 text-[#9AA0A6] hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === active.fields.length - 1}
                        onClick={() => handleMoveField(idx, 1)}
                        className="p-1 text-[#9AA0A6] hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={active.fields.length <= 1}
                        onClick={() => handleRemoveField(idx)}
                        className="p-1 text-[#E05252] hover:text-[#FCA5A5] disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newFieldInput}
                  onChange={(e) => setNewFieldInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddField();
                    }
                  }}
                  placeholder="New field name (e.g. Audio, Notes)..."
                  className="flex-1 rounded-lg border border-white/15 bg-[#14171D] px-3 py-2 text-sm text-white placeholder-[#6B7280] focus:border-[#4FA3E3] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddField}
                  className="rounded-lg bg-[#20242C] px-4 py-2 text-xs font-semibold text-[#4FA3E3] hover:bg-[#2A2F3A] cursor-pointer"
                >
                  Add Field
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Add Note Type Dialog */}
      {addModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={handleCreateNoteType}
            className="w-full max-w-sm rounded-[24px] bg-[#202124] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-medium text-white">
                Add note type
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-[#9AA0A6] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">Name</label>
              <input
                type="text"
                required
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. My Custom CSS Card"
                className="w-full border-b-2 border-[#4FA3E3] bg-transparent py-1.5 text-[15px] text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9AA0A6] mb-1">
                Clone from template
              </label>
              <select
                value={cloneSourceId}
                onChange={(e) => setCloneSourceId(e.target.value)}
                className="w-full rounded-lg bg-[#16181C] px-3 py-2 text-sm text-white"
              >
                <option value="">Blank Note Type</option>
                {noteTypes.map((nt) => (
                  <option key={nt.id} value={nt.id}>
                    Clone: {nt.name}
                  </option>
                ))}
              </select>
            </div>
            {!cloneSourceId && (
              <div>
                <label className="block text-xs text-[#9AA0A6] mb-1">
                  Kind
                </label>
                <select
                  value={newKind}
                  onChange={(e) =>
                    setNewKind(e.target.value as AnkiNoteModelKind)
                  }
                  className="w-full rounded-lg bg-[#16181C] px-3 py-2 text-sm text-white"
                >
                  <option value="basic">Basic</option>
                  <option value="cloze">Cloze</option>
                  <option value="japanese">Japanese</option>
                </select>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-1.5 text-sm text-[#9AA0A6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#4FA3E3] px-5 py-1.5 text-sm font-medium text-white cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#2A2C30] px-4 py-2 text-xs text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
