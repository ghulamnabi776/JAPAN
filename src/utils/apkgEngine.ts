import { decompress as zstdDecompress } from "fzstd";
import JSZip from "jszip";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import sqlWasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";
import { DEFAULT_ANKI_CARD_CSS } from "../data/ankiNoteTypes";
import type {
  AnkiCard,
  AnkiCardProgress,
  AnkiDeckMeta,
  AnkiMediaItem,
  AnkiNote,
  AnkiNoteType,
  AnkiStore,
} from "../types/anki";
import {
  getMediaBlobFromIdb,
  saveMediaBlobsToIdb,
} from "./ankiMediaIdb";
import {
  buildEditableFieldsForCard,
  getDeckCards,
  getResolvedDecks,
  getTodayDateKey,
} from "./ankiStorage";
import {
  buildCardsForNote,
  extractClozeOrdinals,
  renderClozeText,
  renderMustacheTemplate,
  stripHtmlToText,
} from "./ankiTemplateEngine";

let sqlPromise: Promise<SqlJsStatic> | null = null;

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => sqlWasmUrl,
    });
  }
  return sqlPromise;
}

function isZstdBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x28 &&
    bytes[1] === 0xb5 &&
    bytes[2] === 0x2f &&
    bytes[3] === 0xfd
  );
}

function maybeDecompressZstd(bytes: Uint8Array): Uint8Array {
  if (isZstdBytes(bytes)) {
    return zstdDecompress(bytes);
  }
  return bytes;
}

function readVarint(bytes: Uint8Array, offset: number): [number, number] {
  let result = 0;
  let shift = 0;
  let pos = offset;
  while (pos < bytes.length) {
    const b = bytes[pos];
    pos += 1;
    result += (b & 0x7f) * Math.pow(2, shift);
    if ((b & 0x80) === 0) break;
    shift += 7;
  }
  return [result, pos];
}

function parseProtoRawFields(
  bytes: Uint8Array
): Map<number, Array<{ wire: number; varint?: number; data?: Uint8Array }>> {
  const fields = new Map<
    number,
    Array<{ wire: number; varint?: number; data?: Uint8Array }>
  >();
  let pos = 0;
  while (pos < bytes.length) {
    const [key, nextPos] = readVarint(bytes, pos);
    pos = nextPos;
    const fieldNum = Math.floor(key / 8);
    const wire = key & 0x07;
    if (fieldNum === 0) break;

    const list = fields.get(fieldNum) || [];
    if (wire === 0) {
      const [val, p2] = readVarint(bytes, pos);
      pos = p2;
      list.push({ wire, varint: val });
    } else if (wire === 1) {
      pos += 8;
    } else if (wire === 2) {
      const [len, p2] = readVarint(bytes, pos);
      pos = p2;
      const slice = bytes.subarray(pos, Math.min(bytes.length, pos + len));
      pos += len;
      list.push({ wire, data: slice });
    } else if (wire === 5) {
      pos += 4;
    } else {
      break;
    }
    fields.set(fieldNum, list);
  }
  return fields;
}

const utf8Decoder = new TextDecoder("utf-8", { fatal: false });

function protoString(bytes: Uint8Array | undefined): string {
  return bytes ? utf8Decoder.decode(bytes) : "";
}

function guessMimeAndKind(filename: string): {
  mimeType: string;
  kind: "image" | "audio";
} {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".mp3")) return { mimeType: "audio/mpeg", kind: "audio" };
  if (lower.endsWith(".ogg") || lower.endsWith(".oga"))
    return { mimeType: "audio/ogg", kind: "audio" };
  if (lower.endsWith(".wav")) return { mimeType: "audio/wav", kind: "audio" };
  if (lower.endsWith(".m4a")) return { mimeType: "audio/mp4", kind: "audio" };
  if (lower.endsWith(".webm")) return { mimeType: "audio/webm", kind: "audio" };
  if (lower.endsWith(".png")) return { mimeType: "image/png", kind: "image" };
  if (lower.endsWith(".webp")) return { mimeType: "image/webp", kind: "image" };
  if (lower.endsWith(".gif")) return { mimeType: "image/gif", kind: "image" };
  if (lower.endsWith(".svg"))
    return { mimeType: "image/svg+xml", kind: "image" };
  return { mimeType: "image/jpeg", kind: "image" };
}

function hasSqliteTable(db: Database, tableName: string): boolean {
  const res = db.exec(
    `SELECT name FROM sqlite_master WHERE type='table' AND name='${tableName}'`
  );
  return res.length > 0 && res[0].values.length > 0;
}

function parseMediaManifest(rawBytes: Uint8Array): Record<string, string> {
  const data = maybeDecompressZstd(rawBytes);
  const text = utf8Decoder.decode(data).trim();
  if (text.startsWith("{")) {
    try {
      const json = JSON.parse(text) as Record<string, string>;
      return json;
    } catch {
      // Fallback to protobuf MediaEntries below
    }
  }

  // Anki 23.10+ protobuf MediaEntries: repeated field 1 (MediaEntry { string name = 1; })
  const out: Record<string, string> = {};
  const top = parseProtoRawFields(data);
  const entries = top.get(1) || [];
  entries.forEach((entry, idx) => {
    if (!entry.data) return;
    const inner = parseProtoRawFields(entry.data);
    const nameBytes = inner.get(1)?.[0]?.data;
    const name = protoString(nameBytes);
    if (name) out[String(idx)] = name;
  });
  return out;
}

export interface ApkgImportResult {
  nextStore: AnkiStore;
  importedDecks: number;
  importedNotes: number;
  importedCards: number;
  importedMedia: number;
  primaryDeckId: string | null;
}

export async function importApkgIntoStore(
  store: AnkiStore,
  arrayBuffer: ArrayBuffer,
  fallbackFilename: string = "Imported Deck"
): Promise<ApkgImportResult> {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const SQL = await getSqlJs();

  const cleanFallback =
    fallbackFilename.replace(/\.(apkg|colpkg)$/i, "").trim() || "Imported Deck";

  let dbBytes: Uint8Array | null = null;
  let isV16Schema = false;

  const entry21b = zip.file("collection.anki21b");
  const entry21 = zip.file("collection.anki21");
  const entry2 = zip.file("collection.anki2");

  if (entry21b) {
    const raw = await entry21b.async("uint8array");
    dbBytes = maybeDecompressZstd(raw);
    isV16Schema = true;
  } else if (entry21) {
    dbBytes = await entry21.async("uint8array");
  } else if (entry2) {
    dbBytes = await entry2.async("uint8array");
  }

  if (!dbBytes) {
    throw new Error(
      "This .apkg / .colpkg archive does not contain an Anki collection database."
    );
  }

  const db = new SQL.Database(dbBytes);
  const now = Date.now();
  const batchPrefix = `apkg-${now}-${Math.random().toString(36).slice(2, 6)}`;

  try {
    // 1. Parse Note Types (Models) & Decks
    const modelMap = new Map<string, AnkiNoteType>();
    const rawDeckNamesByOrigId = new Map<string, string>();

    const useModernTables =
      isV16Schema &&
      hasSqliteTable(db, "notetypes") &&
      hasSqliteTable(db, "fields") &&
      hasSqliteTable(db, "templates") &&
      hasSqliteTable(db, "decks");

    let colCrtSec = Math.floor(now / 1000);

    if (useModernTables) {
      try {
        const crtRows = db.exec("SELECT crt FROM col LIMIT 1");
        if (crtRows[0]?.values?.[0]?.[0]) {
          colCrtSec = Number(crtRows[0].values[0][0]) || colCrtSec;
        }
      } catch {
        // Fallback to current timestamp if col table is omitted
      }

      const ntRows = db.exec("SELECT id, name, config FROM notetypes");
      if (ntRows[0]) {
        for (const row of ntRows[0].values) {
          const mid = String(row[0]);
          const name = String(row[1] || "Note Type");
          const cfgBytes =
            row[2] instanceof Uint8Array ? row[2] : new Uint8Array();
          const parsedCfg = parseProtoRawFields(cfgBytes);
          const kindNum = parsedCfg.get(1)?.[0]?.varint || 0;
          const css =
            protoString(parsedCfg.get(3)?.[0]?.data) || DEFAULT_ANKI_CARD_CSS;

          const fldRes = db.exec(
            `SELECT name FROM fields WHERE ntid = ${mid} ORDER BY ord ASC`
          );
          const fields = fldRes[0]
            ? fldRes[0].values.map((r) => String(r[0] || "Field"))
            : ["Front", "Back"];

          const tplRes = db.exec(
            `SELECT ord, name, config FROM templates WHERE ntid = ${mid} ORDER BY ord ASC`
          );
          const templates = tplRes[0]
            ? tplRes[0].values.map((r) => {
                const ord = Number(r[0] || 0);
                const tplName = String(r[1] || `Card ${ord + 1}`);
                const tCfg =
                  r[2] instanceof Uint8Array ? r[2] : new Uint8Array();
                const parsedTCfg = parseProtoRawFields(tCfg);
                const qfmt =
                  protoString(parsedTCfg.get(1)?.[0]?.data) || "{{Front}}";
                const afmt =
                  protoString(parsedTCfg.get(2)?.[0]?.data) ||
                  "{{FrontSide}}\n<hr id=answer>\n{{Back}}";
                return {
                  id: `${batchPrefix}-tpl-${mid}-${ord}`,
                  name: tplName,
                  qfmt,
                  afmt,
                };
              })
            : [
                {
                  id: `${batchPrefix}-tpl-${mid}-0`,
                  name: "Card 1",
                  qfmt: `{{${fields[0] || "Front"}}}`,
                  afmt: `{{FrontSide}}\n<hr id=answer>\n{{${fields[1] || fields[0] || "Back"}}}`,
                },
              ];

          modelMap.set(mid, {
            id: `${batchPrefix}-model-${mid}`,
            name,
            kind: kindNum === 1 ? "cloze" : "basic",
            fields: fields.length > 0 ? fields : ["Front", "Back"],
            templates,
            css,
            customized: true,
          });
        }
      }

      const deckRows = db.exec("SELECT id, name FROM decks");
      if (deckRows[0]) {
        for (const row of deckRows[0].values) {
          const did = String(row[0]);
          const rawName = String(row[1] || cleanFallback).replace(/\x1f/g, "::");
          rawDeckNamesByOrigId.set(did, rawName);
        }
      }
    } else {
      const colRows = db.exec("SELECT crt, models, decks FROM col LIMIT 1");
      if (!colRows[0] || colRows[0].values.length === 0) {
        throw new Error("Invalid Anki collection table.");
      }
      colCrtSec = Number(colRows[0].values[0][0] || colCrtSec);
      const modelsJson = JSON.parse(String(colRows[0].values[0][1] || "{}")) as Record<
        string,
        {
          id?: number | string;
          name?: string;
          type?: number;
          css?: string;
          flds?: Array<{ name: string; ord?: number }>;
          tmpls?: Array<{ name: string; qfmt: string; afmt: string; ord?: number }>;
        }
      >;
      const decksJson = JSON.parse(String(colRows[0].values[0][2] || "{}")) as Record<
        string,
        { id?: number | string; name?: string }
      >;

      for (const [mid, m] of Object.entries(modelsJson)) {
        const sortedFlds = [...(m.flds || [])].sort(
          (a, b) => (a.ord ?? 0) - (b.ord ?? 0)
        );
        const sortedTmpls = [...(m.tmpls || [])].sort(
          (a, b) => (a.ord ?? 0) - (b.ord ?? 0)
        );
        const fieldNames = sortedFlds.map((f) => f.name);
        const isCloze = m.type === 1;
        const isType = sortedTmpls.some((t) => /\{\{type:/i.test(t.qfmt || ""));

        modelMap.set(mid, {
          id: `${batchPrefix}-model-${mid}`,
          name: m.name || "Imported Note Type",
          kind: isCloze ? "cloze" : isType ? "basic-type" : "basic",
          fields: fieldNames.length > 0 ? fieldNames : ["Front", "Back"],
          templates:
            sortedTmpls.length > 0
              ? sortedTmpls.map((t, idx) => ({
                  id: `${batchPrefix}-tpl-${mid}-${t.ord ?? idx}`,
                  name: t.name || `Card ${idx + 1}`,
                  qfmt: t.qfmt || `{{${fieldNames[0] || "Front"}}}`,
                  afmt: t.afmt || `{{FrontSide}}\n<hr id=answer>\n{{${fieldNames[1] || "Back"}}}`,
                }))
              : [
                  {
                    id: `${batchPrefix}-tpl-${mid}-0`,
                    name: "Card 1",
                    qfmt: `{{${fieldNames[0] || "Front"}}}`,
                    afmt: `{{FrontSide}}\n<hr id=answer>\n{{${fieldNames[1] || fieldNames[0] || "Back"}}}`,
                  },
                ],
          css: m.css || DEFAULT_ANKI_CARD_CSS,
          customized: true,
        });
      }

      for (const [did, d] of Object.entries(decksJson)) {
        rawDeckNamesByOrigId.set(did, d.name || cleanFallback);
      }
    }

    // 2. Import Media files from `media` manifest into IndexedDB + lightweight mediaLibrary
    let importedMediaCount = 0;
    const newMediaItems: AnkiMediaItem[] = [];
    const existingMediaNames = new Set(store.mediaLibrary.map((m) => m.name));
    const mediaBlobsToStore: Array<{ name: string; blob: Blob }> = [];

    const mediaManifestEntry = zip.file("media");
    if (mediaManifestEntry) {
      const manifestBytes = await mediaManifestEntry.async("uint8array");
      const mediaManifest = parseMediaManifest(manifestBytes);
      for (const [zipKey, filename] of Object.entries(mediaManifest)) {
        if (!filename) continue;
        const fileEntry = zip.file(zipKey);
        if (!fileEntry) continue;
        const rawMedia = await fileEntry.async("uint8array");
        const mediaBytes = isV16Schema
          ? maybeDecompressZstd(rawMedia)
          : rawMedia;
        const { mimeType, kind } = guessMimeAndKind(filename);
        const copiedBytes = new Uint8Array(mediaBytes.length);
        copiedBytes.set(mediaBytes);
        const blob = new Blob([copiedBytes.buffer], { type: mimeType });
        mediaBlobsToStore.push({ name: filename, blob });
        importedMediaCount += 1;

        if (!existingMediaNames.has(filename)) {
          existingMediaNames.add(filename);
          newMediaItems.push({
            id: `${batchPrefix}-med-${zipKey}`,
            name: filename,
            mimeType,
            kind,
            dataUrl: "",
            isIdbStored: true,
            sizeBytes: mediaBytes.byteLength,
            createdAt: now,
          });
        }
      }
    }

    if (mediaBlobsToStore.length > 0) {
      await saveMediaBlobsToIdb(mediaBlobsToStore);
    }

    // 3. Read Notes & Cards
    const notesByOrigId = new Map<
      string,
      { mid: string; flds: string[]; tags: string[] }
    >();
    const noteRes = db.exec("SELECT id, mid, flds, tags FROM notes");
    if (noteRes[0]) {
      for (const row of noteRes[0].values) {
        const nid = String(row[0]);
        const mid = String(row[1]);
        const flds = String(row[2] || "").split("\x1f");
        const tags = String(row[3] || "")
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        notesByOrigId.set(nid, { mid, flds, tags });
      }
    }

    const cardsRes = db.exec(
      "SELECT id, nid, did, ord, type, queue, due, ivl, factor, reps, lapses FROM cards ORDER BY id ASC"
    );
    const rawCards = cardsRes[0]?.values || [];

    // Build / Reuse Decks
    const existingDecks = getResolvedDecks(store);
    const deckByNameLower = new Map<string, AnkiDeckMeta>();
    for (const d of existingDecks) {
      deckByNameLower.set(d.name.toLowerCase(), d);
    }

    const addedDecks: AnkiDeckMeta[] = [];
    const origDidToDeckMeta = new Map<string, AnkiDeckMeta>();
    const usedDeckIds = new Set<string>();

    const ensureDeckByName = (name: string): AnkiDeckMeta => {
      const normalized =
        name.trim() === "Default" && rawDeckNamesByOrigId.size > 1
          ? cleanFallback
          : name.trim() || cleanFallback;
      const key = normalized.toLowerCase();
      const existing = deckByNameLower.get(key);
      if (existing) {
        usedDeckIds.add(existing.id);
        return existing;
      }
      const created: AnkiDeckMeta = {
        id: `${batchPrefix}-deck-${addedDecks.length + 1}`,
        name: normalized,
        description: `Imported from ${cleanFallback}.apkg`,
        newPerDay: store.settings.newPerDayDefault,
        reviewsPerDay: store.settings.reviewsPerDayDefault,
        presetId: "preset-default",
        isCustom: true,
      };
      addedDecks.push(created);
      deckByNameLower.set(key, created);
      usedDeckIds.add(created.id);
      return created;
    };

    for (const [origDid, dName] of rawDeckNamesByOrigId.entries()) {
      if (dName === "Default" && rawDeckNamesByOrigId.size > 1) continue;
      origDidToDeckMeta.set(origDid, ensureDeckByName(dName));
    }

    const addedNotes: AnkiNote[] = [];
    const createdNoteIds = new Set<string>();
    const addedCards: AnkiCard[] = [];
    const nextProgress = { ...store.progressByCardId };

    const dayStartHour = store.settings?.dayStartHour ?? 4;
    const todayKey = getTodayDateKey(now, dayStartHour);

    if (rawCards.length > 0) {
      for (let i = 0; i < rawCards.length; i += 1) {
        const row = rawCards[i];
        const origCid = String(row[0]);
        const origNid = String(row[1]);
        const origDid = String(row[2]);
        const ord = Number(row[3] || 0);
        const cardType = Number(row[4] || 0); // 0=new, 1=learn, 2=review, 3=relearn
        const queue = Number(row[5] || 0); // -1=suspended, -2/-3=buried
        const due = Number(row[6] || 0);
        const ivl = Number(row[7] || 0);
        const factor = Number(row[8] || 2500);
        const reps = Number(row[9] || 0);
        const lapses = Number(row[10] || 0);

        const rawNote = notesByOrigId.get(origNid);
        if (!rawNote) continue;

        const model =
          modelMap.get(rawNote.mid) ||
          Array.from(modelMap.values())[0] ||
          store.noteTypes[0];

        const deckMeta =
          origDidToDeckMeta.get(origDid) ||
          ensureDeckByName(rawDeckNamesByOrigId.get(origDid) || cleanFallback);

        const fieldsRecord: Record<string, string> = {};
        model.fields.forEach((fName, fIdx) => {
          fieldsRecord[fName] = rawNote.flds[fIdx] ?? "";
        });
        // Preserve extra unnamed fields if any
        for (let k = model.fields.length; k < rawNote.flds.length; k += 1) {
          fieldsRecord[`Field ${k + 1}`] = rawNote.flds[k] ?? "";
        }

        const noteId = `${batchPrefix}-note-${origNid}`;
        if (!createdNoteIds.has(noteId)) {
          createdNoteIds.add(noteId);
          addedNotes.push({
            id: noteId,
            noteTypeId: model.id,
            deckId: deckMeta.id,
            fields: fieldsRecord,
            tags: rawNote.tags,
            createdAt: now + i,
            updatedAt: now + i,
          });
        }

        const cardId = `${batchPrefix}-card-${origCid}`;
        if (model.kind === "cloze") {
          const clozeOrd = ord + 1;
          const textVal =
            fieldsRecord.Text || Object.values(fieldsRecord)[0] || "";
          const extraVal = fieldsRecord["Back Extra"] || "";
          addedCards.push({
            id: cardId,
            noteId,
            noteTypeId: model.id,
            templateId: model.templates[0]?.id,
            templateName: `Cloze ${clozeOrd}`,
            clozeOrdinal: clozeOrd,
            deckId: deckMeta.id,
            front: renderClozeText(textVal, clozeOrd, false),
            meaning: extraVal
              ? `${renderClozeText(textVal, clozeOrd, true)}\n\n${extraVal}`
              : renderClozeText(textVal, clozeOrd, true),
            tags: rawNote.tags,
            fields: fieldsRecord,
            pos: `Cloze c${clozeOrd}`,
            isCustom: true,
            createdAt: now + i,
          });
        } else {
          const tpl = model.templates[ord] || model.templates[0];
          const qRendered = tpl
            ? renderMustacheTemplate(tpl.qfmt, fieldsRecord, {
                deckName: deckMeta.name,
                tags: rawNote.tags,
              })
            : "";
          const aRendered = tpl
            ? renderMustacheTemplate(tpl.afmt, fieldsRecord, {
                deckName: deckMeta.name,
                tags: rawNote.tags,
                frontSide: "",
              })
            : "";
          const typeMatch = tpl?.qfmt.match(/\{\{type:([^}]+)\}\}/);
          const typeFieldName = typeMatch ? typeMatch[1].trim() : undefined;

          addedCards.push({
            id: cardId,
            noteId,
            noteTypeId: model.id,
            templateId: tpl?.id,
            templateName: tpl?.name || `Card ${ord + 1}`,
            deckId: deckMeta.id,
            front:
              stripHtmlToText(qRendered) ||
              stripHtmlToText(Object.values(fieldsRecord)[0] || "") ||
              "(Card)",
            meaning:
              stripHtmlToText(aRendered) ||
              stripHtmlToText(Object.values(fieldsRecord)[1] || "") ||
              "",
            tags: rawNote.tags,
            fields: fieldsRecord,
            typeInAnswerField: typeFieldName
              ? stripHtmlToText(fieldsRecord[typeFieldName] || "")
              : undefined,
            pos: `${model.name} · ${tpl?.name || `Card ${ord + 1}`}`,
            isCustom: true,
            createdAt: now + i,
          });
        }

        // Preserve suspended / buried / learning / review scheduling state from .apkg / .colpkg
        const computeImportedReviewDueAt = (): number => {
          if (due >= 0 && due < 100000) {
            return colCrtSec * 1000 + due * 86400000;
          }
          return now;
        };

        if (queue === -1) {
          nextProgress[cardId] = {
            state: "suspended",
            stepIndex: 0,
            intervalDays: Math.max(0, ivl),
            ease: factor > 100 ? factor / 1000 : 2.5,
            stability: Math.max(1, ivl || 1),
            difficulty: 5,
            reps,
            lapses,
            dueAt: computeImportedReviewDueAt(),
          };
        } else if (queue === -2 || queue === -3) {
          nextProgress[cardId] = {
            state: "buried",
            stepIndex: 0,
            intervalDays: Math.max(0, ivl),
            ease: factor > 100 ? factor / 1000 : 2.5,
            stability: Math.max(1, ivl || 1),
            difficulty: 5,
            reps,
            lapses,
            dueAt: computeImportedReviewDueAt(),
            buriedUntilDateKey: todayKey,
          };
        } else if (cardType === 2 && reps > 0) {
          nextProgress[cardId] = {
            state: "review",
            stepIndex: 0,
            intervalDays: Math.max(1, ivl || 1),
            ease: factor > 100 ? factor / 1000 : 2.5,
            stability: Math.max(1, ivl || 1),
            difficulty: 5,
            reps,
            lapses,
            dueAt: computeImportedReviewDueAt(),
          };
        } else if ((cardType === 1 || cardType === 3) && due > 1000000000) {
          nextProgress[cardId] = {
            state: cardType === 3 ? "relearning" : "learning",
            stepIndex: 0,
            intervalDays: Math.max(0, ivl),
            ease: factor > 100 ? factor / 1000 : 2.5,
            stability: Math.max(1, ivl || 1),
            difficulty: 5,
            reps,
            lapses,
            dueAt: due * 1000,
          };
        }
      }
    } else {
      // Fallback: if cards table is empty, synthesize cards directly from notes
      let idx = 0;
      const defaultDeck = ensureDeckByName(cleanFallback);
      for (const [origNid, rawNote] of notesByOrigId.entries()) {
        const model =
          modelMap.get(rawNote.mid) ||
          Array.from(modelMap.values())[0] ||
          store.noteTypes[0];
        const fieldsRecord: Record<string, string> = {};
        model.fields.forEach((fName, fIdx) => {
          fieldsRecord[fName] = rawNote.flds[fIdx] ?? "";
        });
        const note: AnkiNote = {
          id: `${batchPrefix}-note-${origNid}`,
          noteTypeId: model.id,
          deckId: defaultDeck.id,
          fields: fieldsRecord,
          tags: rawNote.tags,
          createdAt: now + idx,
          updatedAt: now + idx,
        };
        addedNotes.push(note);
        addedCards.push(...buildCardsForNote(note, model, defaultDeck.name));
        idx += 1;
      }
    }

    const importedModels = Array.from(modelMap.values());
    const primaryDeckId =
      addedDecks.find((d) => !d.name.includes("::"))?.id ||
      addedDecks[0]?.id ||
      Array.from(usedDeckIds)[0] ||
      null;

    return {
      nextStore: {
        ...store,
        activeDeckId: primaryDeckId || store.activeDeckId,
        customDecks: [...store.customDecks, ...addedDecks],
        noteTypes: [...store.noteTypes, ...importedModels],
        customNotes: [...addedNotes, ...store.customNotes],
        customCards: [...addedCards, ...store.customCards],
        mediaLibrary: [...newMediaItems, ...store.mediaLibrary].slice(0, 4000),
        progressByCardId: nextProgress,
      },
      importedDecks: addedDecks.length,
      importedNotes: addedNotes.length,
      importedCards: addedCards.length,
      importedMedia: importedMediaCount,
      primaryDeckId,
    };
  } finally {
    db.close();
  }
}

export async function exportDeckAsApkg(
  store: AnkiStore,
  deck: AnkiDeckMeta
): Promise<{ blob: Blob; filename: string; cardCount: number }> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();

  const nowSec = Math.floor(Date.now() / 1000);
  const nowMs = Date.now();
  const cards = getDeckCards(store, deck.id);
  const resolvedDecks = getResolvedDecks(store);
  const deckById = new Map(resolvedDecks.map((d) => [d.id, d]));

  try {
    db.run(`
      CREATE TABLE col (
        id integer primary key,
        crt integer not null,
        mod integer not null,
        scm integer not null,
        ver integer not null,
        dty integer not null,
        usn integer not null,
        ls integer not null,
        conf text not null,
        models text not null,
        decks text not null,
        dconf text not null,
        tags text not null
      );
      CREATE TABLE notes (
        id integer primary key,
        guid text not null,
        mid integer not null,
        mod integer not null,
        usn integer not null,
        tags text not null,
        flds text not null,
        sfld integer not null,
        csum integer not null,
        flags integer not null,
        data text not null
      );
      CREATE TABLE cards (
        id integer primary key,
        nid integer not null,
        did integer not null,
        ord integer not null,
        mod integer not null,
        usn integer not null,
        type integer not null,
        queue integer not null,
        due integer not null,
        ivl integer not null,
        factor integer not null,
        reps integer not null,
        lapses integer not null,
        left integer not null,
        odue integer not null,
        odid integer not null,
        flags integer not null,
        data text not null
      );
      CREATE TABLE revlog (
        id integer primary key,
        cid integer not null,
        usn integer not null,
        ease integer not null,
        ivl integer not null,
        lastIvl integer not null,
        factor integer not null,
        time integer not null,
        type integer not null
      );
      CREATE TABLE graves (
        usn integer not null,
        oid integer not null,
        type integer not null
      );
    `);

    const noteTypeToNumId = new Map<string, number>();
    const modelsJson: Record<string, Record<string, unknown>> = {};
    store.noteTypes.forEach((nt, idx) => {
      const mid = 1700000000000 + idx;
      noteTypeToNumId.set(nt.id, mid);
      modelsJson[String(mid)] = {
        id: mid,
        name: nt.name,
        type: nt.kind === "cloze" ? 1 : 0,
        mod: nowSec,
        usn: -1,
        sortf: 0,
        did: 1700000100000,
        tmpls: nt.templates.map((t, tIdx) => ({
          name: t.name,
          ord: tIdx,
          qfmt: t.qfmt,
          afmt: t.afmt,
          bqfmt: "",
          bafmt: "",
          did: null,
          bfont: "",
          bsize: 0,
        })),
        flds: nt.fields.map((fName, fIdx) => ({
          name: fName,
          ord: fIdx,
          sticky: false,
          rtl: false,
          font: "Arial",
          size: 20,
        })),
        css: nt.css || DEFAULT_ANKI_CARD_CSS,
        latexPre: "",
        latexPost: "",
        req: nt.templates.map((_, tIdx) => [tIdx, "any", [0]]),
      };
    });

    const deckToNumId = new Map<string, number>();
    const decksJson: Record<string, Record<string, unknown>> = {
      "1": {
        id: 1,
        name: "Default",
        mod: nowSec,
        usn: 0,
        lrnToday: [0, 0],
        revToday: [0, 0],
        newToday: [0, 0],
        timeToday: [0, 0],
        collapsed: false,
        browserCollapsed: false,
        desc: "",
        dyn: 0,
        conf: 1,
      },
    };

    const ensureNumericDeckId = (dId: string): number => {
      const existing = deckToNumId.get(dId);
      if (existing) return existing;
      const numId = 1700000100000 + deckToNumId.size;
      const meta = deckById.get(dId) || deck;
      deckToNumId.set(dId, numId);
      decksJson[String(numId)] = {
        id: numId,
        name: meta.name,
        mod: nowSec,
        usn: -1,
        lrnToday: [0, 0],
        revToday: [0, 0],
        newToday: [0, 0],
        timeToday: [0, 0],
        collapsed: false,
        browserCollapsed: false,
        desc: meta.description || "",
        dyn: 0,
        conf: 1,
      };
      return numId;
    };
    ensureNumericDeckId(deck.id);

    const dconfJson = {
      "1": {
        id: 1,
        name: "Default",
        replayq: true,
        lapse: { delays: [10], mult: 0, minInt: 1, leechFails: 8, leechAction: 0 },
        rev: { perDay: 200, ease4: 1.3, fuzz: 0.05, minSpace: 1, ivlFct: 1, maxIvl: 36500, bury: true },
        timer: 0,
        maxTaken: 60,
        usn: 0,
        new: { delays: [1, 10], ints: [1, 4, 7], initialFactor: 2500, separate: true, order: 1, perDay: 20, bury: true },
        mod: 0,
        autoplay: true,
      },
    };

    const confJson = {
      nextPos: cards.length + 1,
      estTimes: true,
      activeDecks: [ensureNumericDeckId(deck.id)],
      sortType: "noteFld",
      timeLim: 0,
      sortBackwards: false,
      addToCur: true,
      curDeck: ensureNumericDeckId(deck.id),
      newBury: true,
      newSpread: 0,
      dueCounts: true,
      curModel: String(noteTypeToNumId.get(store.noteTypes[0]?.id || "") || 1700000000000),
      collapseTime: 1200,
    };

    db.run(
      `INSERT INTO col VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, '{}')`,
      [
        nowSec,
        nowMs,
        nowMs,
        JSON.stringify(confJson),
        JSON.stringify(modelsJson),
        JSON.stringify(decksJson),
        JSON.stringify(dconfJson),
      ]
    );

    const referencedMedia = new Set<string>();
    const collectMediaFromStr = (str: string) => {
      const sndRegex = /\[sound:([^\]]+)\]/gi;
      let m: RegExpExecArray | null;
      while ((m = sndRegex.exec(str)) !== null) {
        if (m[1]) referencedMedia.add(m[1].trim());
      }
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      while ((m = imgRegex.exec(str)) !== null) {
        const s = m[1].trim();
        if (s && !s.startsWith("http") && !s.startsWith("data:")) {
          referencedMedia.add(s);
        }
      }
    };

    const noteStmt = db.prepare(
      "INSERT INTO notes VALUES (?, ?, ?, ?, -1, ?, ?, ?, 0, 0, '')"
    );
    const cardStmt = db.prepare(
      "INSERT INTO cards VALUES (?, ?, ?, ?, ?, -1, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, '')"
    );

    const insertedNoteIds = new Map<string, number>();
    const customNoteById = new Map(store.customNotes.map((n) => [n.id, n]));

    cards.forEach((card, idx) => {
      const sourceNote = card.noteId ? customNoteById.get(card.noteId) : undefined;
      const noteTypeId =
        sourceNote?.noteTypeId ||
        card.noteTypeId ||
        (card.deckId === "core-2000" ? "model-core2000" : "model-japanese");
      const noteType =
        store.noteTypes.find((m) => m.id === noteTypeId) || store.noteTypes[0];
      const mid = noteTypeToNumId.get(noteType.id) || 1700000000000;
      const did = ensureNumericDeckId(card.deckId);

      const noteKey = sourceNote?.id || card.id;
      let numericNid = insertedNoteIds.get(noteKey);
      if (numericNid === undefined) {
        numericNid = nowMs + idx * 10;
        insertedNoteIds.set(noteKey, numericNid);

        const fieldRecord =
          sourceNote?.fields ||
          card.fields ||
          buildEditableFieldsForCard(card, noteType);
        const fldsArr = noteType.fields.map((f) => fieldRecord[f] ?? "");
        const fldsJoined = fldsArr.join("\x1f");
        collectMediaFromStr(fldsJoined);

        const tagStr =
          card.tags && card.tags.length > 0
            ? ` ${card.tags.join(" ")} `
            : "";

        noteStmt.run([
          numericNid,
          `nihongo-${noteKey}`.slice(0, 32),
          mid,
          nowSec,
          tagStr,
          fldsJoined,
          stripHtmlToText(fldsArr[0] || card.front),
        ]);
      }

      const ord =
        noteType.kind === "cloze"
          ? Math.max(
              0,
              (card.clozeOrdinal ||
                extractClozeOrdinals(card.fields?.Text || "")[0] ||
                1) - 1
            )
          : Math.max(
              0,
              noteType.templates.findIndex((t) => t.id === card.templateId)
            );

      const prog: AnkiCardProgress | undefined = store.progressByCardId[card.id];
      const typeNum =
        !prog || prog.state === "new"
          ? 0
          : prog.state === "learning"
            ? 1
            : prog.state === "relearning"
              ? 3
              : 2;
      const queueNum =
        prog?.state === "suspended"
          ? -1
          : prog?.state === "buried"
            ? -2
            : typeNum;

      cardStmt.run([
        nowMs + idx * 10 + 1,
        numericNid,
        did,
        ord,
        nowSec,
        typeNum,
        queueNum,
        idx + 1,
        Math.round(prog?.intervalDays || 0),
        Math.round((prog?.ease || 2.5) * 1000),
        prog?.reps || 0,
        prog?.lapses || 0,
        prog?.flag || 0,
      ]);
    });

    noteStmt.free();
    cardStmt.free();

    const exportedSqlite = db.export();
    const zip = new JSZip();
    zip.file("collection.anki2", exportedSqlite);

    // Bundle media blobs used in exported notes
    const mediaManifest: Record<string, string> = {};
    let mIdx = 0;
    for (const filename of referencedMedia) {
      const memItem = store.mediaLibrary.find((m) => m.name === filename);
      if (memItem?.dataUrl) {
        const res = await fetch(memItem.dataUrl);
        const blob = await res.blob();
        zip.file(String(mIdx), blob);
        mediaManifest[String(mIdx)] = filename;
        mIdx += 1;
        continue;
      }
      const idbBlob = await getMediaBlobFromIdb(filename);
      if (idbBlob) {
        zip.file(String(mIdx), idbBlob);
        mediaManifest[String(mIdx)] = filename;
        mIdx += 1;
      }
    }
    zip.file("media", JSON.stringify(mediaManifest));

    const blob = await zip.generateAsync({ type: "blob" });
    const safeDeckName = deck.name.replace(/[^a-z0-9_\-\u3040-\u9faf]+/gi, "_");
    return {
      blob,
      filename: `${safeDeckName || "anki_deck"}.apkg`,
      cardCount: cards.length,
    };
  } finally {
    db.close();
  }
}
