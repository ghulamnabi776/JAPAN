import type {
  AnkiCard,
  AnkiCardProgress,
  AnkiDeckMeta,
  AnkiNote,
  AnkiNoteType,
} from "../types/anki";

const CLOZE_REGEX = /\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g;

export function extractClozeOrdinals(text: string): number[] {
  const ordinals = new Set<number>();
  const raw = String(text || "");
  CLOZE_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CLOZE_REGEX.exec(raw)) !== null) {
    const n = Number.parseInt(m[1], 10);
    if (n > 0) ordinals.add(n);
  }
  return Array.from(ordinals).sort((a, b) => a - b);
}

export function renderClozeText(
  text: string,
  targetOrdinal: number,
  revealAnswer: boolean
): string {
  return String(text || "").replace(
    /\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g,
    (_full, ordStr: string, ans: string, hint?: string) => {
      const ord = Number.parseInt(ordStr, 10);
      if (ord !== targetOrdinal) {
        return ans;
      }
      if (revealAnswer) {
        return `<span class="cloze">${ans}</span>`;
      }
      const blank = hint ? `[${hint}]` : "[...]";
      return `<span class="cloze">${blank}</span>`;
    }
  );
}

export function stripClozeSyntax(text: string): string {
  return String(text || "").replace(
    /\{\{c\d+::([\s\S]*?)(?:::[\s\S]*?)?\}\}/g,
    "$1"
  );
}

export function stripHtmlToText(html: string): string {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(div|p|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

export interface RichTextSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  cloze?: boolean;
  color?: string;
}

/**
 * Safely parses basic Anki HTML formatting (<b>, <i>, <u>, <span style="color:...">,
 * <span class="cloze">, <br>) into structured tokens for safe JSX rendering without innerHTML.
 */
export function tokenizeAnkiRichText(raw: string): RichTextSegment[] {
  const normalized = String(raw || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(div|p|li)>/gi, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

  const tokenRegex = /(<\/?(?:b|strong|i|em|u|span)(?:\s+[^>]*)?>|<[^>]+>)/gi;
  const parts = normalized.split(tokenRegex);

  let bold = false;
  let italic = false;
  let underline = false;
  const spanStack: Array<{ cloze?: boolean; color?: string }> = [];

  const segments: RichTextSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    const lower = part.toLowerCase();
    if (lower.startsWith("<") && lower.endsWith(">")) {
      if (lower === "<b>" || lower === "<strong>") bold = true;
      else if (lower === "</b>" || lower === "</strong>") bold = false;
      else if (lower === "<i>" || lower === "<em>") italic = true;
      else if (lower === "</i>" || lower === "</em>") italic = false;
      else if (lower === "<u>") underline = true;
      else if (lower === "</u>") underline = false;
      else if (lower.startsWith("<span")) {
        const isCloze = /class\s*=\s*["'][^"']*cloze/i.test(part);
        const colorMatch = part.match(/color\s*:\s*(#[0-9a-fA-F]{3,8}|[a-zA-Z]+)/i);
        spanStack.push({
          cloze: isCloze,
          color: colorMatch ? colorMatch[1] : undefined,
        });
      } else if (lower === "</span>") {
        spanStack.pop();
      }
      continue;
    }

    const activeCloze = spanStack.some((s) => s.cloze);
    const activeColor = [...spanStack].reverse().find((s) => s.color)?.color;
    segments.push({
      text: part,
      bold,
      italic,
      underline,
      cloze: activeCloze,
      color: activeColor,
    });
  }

  return segments;
}

function stripToKanjiOnly(val: string): string {
  return val.replace(/\s*\[[^\]\n]+\]/g, "");
}

function stripToKanaOnly(val: string): string {
  return val.replace(/([^\s\[\]<>]+?)\[([^\]\n]+)\]/g, "$2");
}

export function renderMustacheTemplate(
  template: string,
  fields: Record<string, string>,
  extras: {
    deckName?: string;
    tags?: string[];
    clozeOrdinal?: number;
    revealCloze?: boolean;
    frontSide?: string;
  } = {}
): string {
  let out = String(template || "");

  if (extras.frontSide !== undefined) {
    out = out.replace(/\{\{FrontSide\}\}/g, extras.frontSide);
  }

  // Conditional positive/negative sections (iterate inside-out up to 4 passes for nested conditions)
  for (let pass = 0; pass < 4; pass += 1) {
    const before = out;
    out = out.replace(
      /\{\{#([^{}]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g,
      (_m, name: string, inner: string) => {
        const val = (fields[name.trim()] || "").trim();
        return val ? inner : "";
      }
    );
    out = out.replace(
      /\{\{\^([^{}]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g,
      (_m, name: string, inner: string) => {
        const val = (fields[name.trim()] || "").trim();
        return !val ? inner : "";
      }
    );
    if (out === before) break;
  }

  // Special tokens
  out = out.replace(/\{\{Tags\}\}/g, (extras.tags || []).join(" "));
  out = out.replace(/\{\{Deck\}\}/g, extras.deckName || "");
  out = out.replace(/\{\{Subdeck\}\}/g, (extras.deckName || "").split("::").pop() || "");
  out = out.replace(/\{\{Type\}\}/g, "");
  out = out.replace(/\{\{Card\}\}/g, "");

  // Cloze token {{cloze:Field}}
  out = out.replace(/\{\{cloze:([^}]+)\}\}/g, (_m, fieldName: string) => {
    const rawVal = fields[fieldName.trim()] || "";
    return renderClozeText(
      rawVal,
      extras.clozeOrdinal || 1,
      Boolean(extras.revealCloze)
    );
  });

  // Type-answer token removed in HTML body (handled interactively by Reviewer)
  out = out.replace(/\{\{type:([^}]+)\}\}/g, "");

  // Filter tokens: {{furigana:Field}}, {{kanji:Field}}, {{kana:Field}}, {{text:Field}}, {{hint:Field}}
  out = out.replace(/\{\{(furigana|kanji|kana|text|hint):([^}]+)\}\}/gi, (_m, filter: string, rawName: string) => {
    const fName = rawName.trim().split(":").pop() || rawName.trim();
    const rawVal = fields[fName] || "";
    const fLower = filter.toLowerCase();
    if (fLower === "kanji") return stripToKanjiOnly(rawVal);
    if (fLower === "kana") return stripToKanaOnly(rawVal);
    if (fLower === "text") return stripHtmlToText(rawVal);
    if (fLower === "hint") {
      if (!rawVal.trim()) return "";
      return `<div class="anki-hint">${rawVal}</div>`;
    }
    // furigana: handled natively by AnkiHtmlRenderer ruby parser
    return rawVal;
  });

  // Plain fields {{Field}}
  out = out.replace(/\{\{([^}]+)\}\}/g, (_m, fieldName: string) => {
    return fields[fieldName.trim()] || "";
  });

  return out.trim();
}

export function buildCardsForNote(
  note: AnkiNote,
  noteType: AnkiNoteType,
  deckName: string
): AnkiCard[] {
  const tags = note.tags || [];

  if (noteType.kind === "cloze") {
    const textField = note.fields.Text || Object.values(note.fields)[0] || "";
    const extraField = note.fields["Back Extra"] || "";
    const ordinals = extractClozeOrdinals(textField);
    const activeOrds = ordinals.length > 0 ? ordinals : [1];
    return activeOrds.map((ord) => ({
      id: `${note.id}__c${ord}`,
      noteId: note.id,
      noteTypeId: noteType.id,
      templateId: noteType.templates[0]?.id || "tpl-cloze",
      templateName: `Cloze ${ord}`,
      clozeOrdinal: ord,
      deckId: note.deckId,
      front: renderClozeText(textField, ord, false).trim(),
      meaning: (extraField
        ? `${renderClozeText(textField, ord, true)}\n\n${extraField}`
        : renderClozeText(textField, ord, true)
      ).trim(),
      tags,
      fields: note.fields,
      mediaIds: note.mediaIds,
      pos: `Cloze c${ord}`,
      isCustom: true,
      createdAt: note.createdAt,
    }));
  }

  return noteType.templates.map((tpl, idx) => {
    const qRendered = renderMustacheTemplate(tpl.qfmt, note.fields, {
      deckName,
      tags,
    }).trim();
    const aRendered = renderMustacheTemplate(tpl.afmt, note.fields, {
      deckName,
      tags,
      frontSide: "",
    })
      .replace(/<hr[^>]*>/gi, "")
      .trim();

    const typeMatch = tpl.qfmt.match(/\{\{type:([^}]+)\}\}/);
    const typeFieldName = typeMatch ? typeMatch[1].trim() : undefined;

    return {
      id: `${note.id}__t${idx + 1}`,
      noteId: note.id,
      noteTypeId: noteType.id,
      templateId: tpl.id,
      templateName: tpl.name,
      deckId: note.deckId,
      front:
        qRendered ||
        (note.fields.Front || Object.values(note.fields)[0] || "").trim(),
      reading: note.fields.Reading
        ? stripHtmlToText(note.fields.Reading)
        : undefined,
      meaning:
        aRendered ||
        (note.fields.Back || Object.values(note.fields)[1] || "").trim(),
      urduMeaning: note.fields.Urdu
        ? stripHtmlToText(note.fields.Urdu)
        : undefined,
      sindhiMeaning: note.fields.Sindhi
        ? stripHtmlToText(note.fields.Sindhi)
        : undefined,
      exampleJp: note.fields.Example
        ? stripHtmlToText(note.fields.Example)
        : undefined,
      exampleEn: note.fields.ExampleTranslation
        ? stripHtmlToText(note.fields.ExampleTranslation)
        : undefined,
      tags,
      fields: note.fields,
      mediaIds: note.mediaIds,
      typeInAnswerField: typeFieldName
        ? stripHtmlToText(note.fields[typeFieldName] || "")
        : undefined,
      pos: `${noteType.name} · ${tpl.name}`,
      isCustom: true,
      createdAt: note.createdAt,
    };
  });
}

export interface TypeDiffSegment {
  char: string;
  status: "correct" | "wrong" | "missing";
}

export function diffTypedAnswer(
  typed: string,
  expected: string
): { isExact: boolean; segments: TypeDiffSegment[] } {
  const a = typed.trim();
  const b = expected.trim();
  const isExact = a.toLowerCase() === b.toLowerCase();
  const maxLen = Math.max(a.length, b.length);
  const segments: TypeDiffSegment[] = [];

  for (let i = 0; i < maxLen; i += 1) {
    const chA = a[i];
    const chB = b[i];
    if (chA !== undefined && chB !== undefined) {
      segments.push({
        char: chA,
        status: chA.toLowerCase() === chB.toLowerCase() ? "correct" : "wrong",
      });
    } else if (chB !== undefined) {
      segments.push({ char: chB, status: "missing" });
    } else if (chA !== undefined) {
      segments.push({ char: chA, status: "wrong" });
    }
  }
  return { isExact, segments };
}

/**
 * Full Anki Card Browser Search Parser:
 * Supports:
 * - deck:"Core 2000" / deck:JLPT
 * - tag:verb / -tag:hard
 * - is:new / is:learn / is:review / is:due / is:suspended / is:buried / is:marked
 * - flag:1 .. flag:7
 * - prop:ivl>=10 / prop:lapses>=2 / prop:ease<2.1
 * - note:Cloze
 * - Free text across front, reading, romaji, meaning, urdu, example
 */
export function filterCardsByAnkiQuery(
  cards: AnkiCard[],
  query: string,
  getProgress: (cardId: string) => AnkiCardProgress,
  deckById: Record<string, AnkiDeckMeta>,
  now: number = Date.now()
): AnkiCard[] {
  const trimmed = query.trim();
  if (!trimmed) return cards;

  // Tokenize respecting quotes: e.g. deck:"Core 2000" is:due
  const tokens: string[] = [];
  const tokenRegex = /-?[a-zA-Z]+:"[^"]+"|-?\S+/g;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(trimmed)) !== null) {
    tokens.push(match[0]);
  }
  if (tokens.length === 0) return cards;

  return cards.filter((card) => {
    const p = getProgress(card.id);
    const deckName = (deckById[card.deckId]?.name || "").toLowerCase();
    const tags = (card.tags || []).map((t) => t.toLowerCase());

    return tokens.every((rawToken) => {
      const negated = rawToken.startsWith("-");
      const token = negated ? rawToken.slice(1) : rawToken;
      const lower = token.toLowerCase();

      let matched = true;

      if (lower.startsWith("deck:")) {
        const val = lower.slice(5).replace(/^"|"$/g, "").replace(/\*$/g, "");
        matched = deckName === val || deckName.startsWith(`${val}::`) || deckName.includes(val);
      } else if (lower.startsWith("tag:")) {
        const val = lower.slice(4).replace(/^"|"$/g, "");
        matched = tags.some((t) => t === val || t.includes(val));
      } else if (lower === "is:new") {
        matched = p.state === "new";
      } else if (lower === "is:learn") {
        matched = p.state === "learning" || p.state === "relearning";
      } else if (lower === "is:review") {
        matched = p.state === "review";
      } else if (lower === "is:due") {
        matched =
          p.state === "learning" ||
          p.state === "relearning" ||
          (p.state === "review" && p.dueAt <= now);
      } else if (lower === "is:suspended") {
        matched = p.state === "suspended";
      } else if (lower === "is:buried") {
        matched = p.state === "buried";
      } else if (lower === "is:marked") {
        matched = Boolean(p.marked);
      } else if (lower.startsWith("flag:")) {
        const f = Number.parseInt(lower.slice(5), 10);
        matched = (p.flag || 0) === f;
      } else if (lower.startsWith("note:")) {
        const val = lower.slice(5).replace(/^"|"$/g, "");
        matched = (card.pos || card.noteTypeId || "").toLowerCase().includes(val);
      } else if (lower.startsWith("prop:")) {
        const expr = lower.slice(5);
        const propMatch = expr.match(/^(ivl|lapses|reps|ease)(>=|<=|>|<|=)(\d+(?:\.\d+)?)$/);
        if (propMatch) {
          const [, key, op, numStr] = propMatch;
          const target = Number.parseFloat(numStr);
          const actual =
            key === "ivl"
              ? p.intervalDays
              : key === "lapses"
                ? p.lapses
                : key === "reps"
                  ? p.reps
                  : p.ease;
          if (op === ">=") matched = actual >= target;
          else if (op === "<=") matched = actual <= target;
          else if (op === ">") matched = actual > target;
          else if (op === "<") matched = actual < target;
          else matched = Math.abs(actual - target) < 0.001;
        }
      } else {
        matched =
          card.front.toLowerCase().includes(lower) ||
          (card.reading || "").toLowerCase().includes(lower) ||
          (card.romaji || "").toLowerCase().includes(lower) ||
          card.meaning.toLowerCase().includes(lower) ||
          (card.urduMeaning || "").includes(lower) ||
          (card.exampleJp || "").toLowerCase().includes(lower) ||
          tags.some((t) => t.includes(lower));
      }

      return negated ? !matched : matched;
    });
  });
}

export interface ParsedAnkiImportNote {
  deckName: string;
  noteTypeHint: string;
  fields: string[];
  tags: string[];
}

export interface ParsedAnkiPlainTextResult {
  defaultDeckName: string;
  defaultNoteTypeHint: string;
  notes: ParsedAnkiImportNote[];
}

/**
 * Parses official Anki Plain-Text / TSV / CSV exports:
 * Supports `#separator:tab|comma|semicolon|pipe`, `#deck:Name`,
 * `#notetype:Basic|Cloze|...`, `#tags column:N`, `#deck column:N`,
 * plus simple 2-to-5 column TSV/CSV files.
 */
export function parseAnkiPlainTextImport(
  rawText: string,
  fallbackDeckName: string = "Imported Deck"
): ParsedAnkiPlainTextResult {
  const lines = String(rawText || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .split("\n");

  let separator: string | null = null;
  let defaultDeckName = fallbackDeckName;
  let defaultNoteTypeHint = "";
  let guidColumnIndex: number | null = null; // 0-based
  let tagsColumnIndex: number | null = null; // 0-based
  let deckColumnIndex: number | null = null; // 0-based
  let notetypeColumnIndex: number | null = null; // 0-based

  const dataLines: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("#")) {
      const lower = trimmed.toLowerCase();
      if (lower.startsWith("#separator:")) {
        const spec = trimmed.slice(11).trim().toLowerCase();
        if (spec === "tab" || spec === "\\t") separator = "\t";
        else if (spec === "comma") separator = ",";
        else if (spec === "semicolon") separator = ";";
        else if (spec === "pipe") separator = "|";
        else if (spec === "space") separator = " ";
        else if (spec.length > 0) separator = spec;
      } else if (lower.startsWith("#deck:")) {
        defaultDeckName = trimmed.slice(6).trim() || fallbackDeckName;
      } else if (lower.startsWith("#notetype:")) {
        defaultNoteTypeHint = trimmed.slice(10).trim();
      } else if (lower.startsWith("#guid column:")) {
        const n = Number.parseInt(trimmed.slice(13).trim(), 10);
        if (n > 0) guidColumnIndex = n - 1;
      } else if (lower.startsWith("#tags column:")) {
        const n = Number.parseInt(trimmed.slice(13).trim(), 10);
        if (n > 0) tagsColumnIndex = n - 1;
      } else if (lower.startsWith("#deck column:")) {
        const n = Number.parseInt(trimmed.slice(13).trim(), 10);
        if (n > 0) deckColumnIndex = n - 1;
      } else if (lower.startsWith("#notetype column:")) {
        const n = Number.parseInt(trimmed.slice(17).trim(), 10);
        if (n > 0) notetypeColumnIndex = n - 1;
      } else if (lower.startsWith("#html:") || lower.startsWith("#columns:")) {
        // Modern Anki 2.1.54+ metadata directives; safely ignore header line
      }
      continue;
    }

    dataLines.push(rawLine);
  }

  if (!separator && dataLines.length > 0) {
    const first = dataLines[0];
    if (first.includes("\t")) separator = "\t";
    else if (first.includes(";")) separator = ";";
    else if (first.includes("|")) separator = "|";
    else separator = ",";
  }
  const sep = separator || "\t";

  const splitRow = (line: string): string[] => {
    if (sep !== ",") {
      return line.split(sep).map((cell) => cell.trim());
    }
    const cols: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cols.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  };

  const notes: ParsedAnkiImportNote[] = [];

  for (const line of dataLines) {
    const cols = splitRow(line);
    if (cols.length === 0 || cols.every((c) => !c)) continue;

    let rowDeck = defaultDeckName;
    let rowNoteType = defaultNoteTypeHint;
    let rowTags: string[] = [];

    const fieldCols: string[] = [];
    for (let idx = 0; idx < cols.length; idx += 1) {
      if (idx === guidColumnIndex) {
        continue;
      } else if (idx === tagsColumnIndex) {
        rowTags = cols[idx]
          .split(/\s+/)
          .map((t) => t.trim())
          .filter(Boolean);
      } else if (idx === deckColumnIndex) {
        if (cols[idx]) rowDeck = cols[idx];
      } else if (idx === notetypeColumnIndex) {
        if (cols[idx]) rowNoteType = cols[idx];
      } else {
        fieldCols.push(cols[idx]);
      }
    }

    if (fieldCols.every((f) => !f)) continue;

    // Auto-detect Cloze syntax if no noteTypeHint specified
    if (!rowNoteType && /\{\{c\d+::[\s\S]+?\}\}/.test(fieldCols[0] || "")) {
      rowNoteType = "Cloze";
    }

    notes.push({
      deckName: rowDeck,
      noteTypeHint: rowNoteType,
      fields: fieldCols,
      tags: rowTags,
    });
  }

  return {
    defaultDeckName,
    defaultNoteTypeHint,
    notes,
  };
}

