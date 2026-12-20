import type { ParsedSubtitleCue } from "./subtitleParser";

const DB_NAME = "nihongo_choukai_uploads_v1";
const DB_VERSION = 1;
const STORE_NAME = "uploads";

const KEY_VIDEO = "video";
const KEY_JP_SUBS = "jp_subs";
const KEY_TR_SUBS = "tr_subs";
const KEY_PLAYER_PREFS = "player_prefs";

export interface StoredChoukaiVideo {
  blob: Blob;
  name: string;
  type: string;
  kind: "video" | "audio";
  size: number;
  aspect: number | null;
  updatedAt: number;
}

export interface StoredChoukaiJpSubs {
  name: string;
  rawText: string;
  cues: ParsedSubtitleCue[];
  updatedAt: number;
}

export interface StoredChoukaiTrSubs {
  name: string;
  rawText: string;
  updatedAt: number;
}

export interface StoredChoukaiPlayerPrefs {
  offsetMs: number;
  playbackRate: number;
  showSubtitles?: boolean;
  showTranslation: boolean;
  lastTime: number;
  updatedAt: number;
}

export interface HydratedChoukaiUploads {
  video: StoredChoukaiVideo | null;
  jpSubs: StoredChoukaiJpSubs | null;
  trSubs: StoredChoukaiTrSubs | null;
  prefs: StoredChoukaiPlayerPrefs | null;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error || new Error("Could not open Choukai storage."));
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        resolve((req.result as T | undefined) ?? null);
      };
      req.onerror = () => reject(req.error || new Error("Failed to read item."));
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
      tx.onabort = () => db.close();
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error("Failed to save item to browser storage."));
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error || new Error("Browser storage write was aborted."));
      };
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error("Failed to delete item."));
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error || new Error("Delete operation was aborted."));
      };
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

export async function loadAllChoukaiUploads(): Promise<HydratedChoukaiUploads> {
  try {
    const [video, jpSubs, trSubs, prefs] = await Promise.all([
      idbGet<StoredChoukaiVideo>(KEY_VIDEO).catch(() => null),
      idbGet<StoredChoukaiJpSubs>(KEY_JP_SUBS).catch(() => null),
      idbGet<StoredChoukaiTrSubs>(KEY_TR_SUBS).catch(() => null),
      idbGet<StoredChoukaiPlayerPrefs>(KEY_PLAYER_PREFS).catch(() => null),
    ]);
    return { video, jpSubs, trSubs, prefs };
  } catch {
    return { video: null, jpSubs: null, trSubs: null, prefs: null };
  }
}

export async function saveChoukaiVideoUpload(
  file: File | Blob,
  meta: { name: string; type: string; kind: "video" | "audio"; aspect?: number | null }
): Promise<StoredChoukaiVideo> {
  const record: StoredChoukaiVideo = {
    blob: file,
    name: meta.name,
    type: meta.type || file.type || (meta.kind === "audio" ? "audio/mpeg" : "video/mp4"),
    kind: meta.kind,
    size: file.size,
    aspect: typeof meta.aspect === "number" && Number.isFinite(meta.aspect) ? meta.aspect : null,
    updatedAt: Date.now(),
  };
  await idbSet(KEY_VIDEO, record);
  return record;
}

export async function updateChoukaiVideoAspect(aspect: number): Promise<void> {
  if (!Number.isFinite(aspect) || aspect <= 0) return;
  try {
    const existing = await idbGet<StoredChoukaiVideo>(KEY_VIDEO);
    if (!existing) return;
    if (existing.aspect && Math.abs(existing.aspect - aspect) < 0.01) return;
    await idbSet(KEY_VIDEO, { ...existing, aspect, updatedAt: Date.now() });
  } catch {
    // Ignore aspect cache errors
  }
}

export async function removeChoukaiVideoUpload(): Promise<void> {
  await idbDelete(KEY_VIDEO);
}

export async function saveChoukaiJpSubsUpload(
  record: Omit<StoredChoukaiJpSubs, "updatedAt">
): Promise<void> {
  await idbSet(KEY_JP_SUBS, { ...record, updatedAt: Date.now() });
}

export async function removeChoukaiJpSubsUpload(): Promise<void> {
  await idbDelete(KEY_JP_SUBS);
}

export async function saveChoukaiTrSubsUpload(
  record: Omit<StoredChoukaiTrSubs, "updatedAt">
): Promise<void> {
  await idbSet(KEY_TR_SUBS, { ...record, updatedAt: Date.now() });
}

export async function removeChoukaiTrSubsUpload(): Promise<void> {
  await idbDelete(KEY_TR_SUBS);
}

export async function saveChoukaiPlayerPrefs(
  prefs: Omit<StoredChoukaiPlayerPrefs, "updatedAt">
): Promise<void> {
  try {
    await idbSet(KEY_PLAYER_PREFS, { ...prefs, updatedAt: Date.now() });
  } catch {
    // Ignore preference persistence errors
  }
}
