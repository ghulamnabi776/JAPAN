import type { ParsedSubtitleCue } from "./subtitleParser";

const DB_NAME = "nihongo_choukai_uploads_v1";
const DB_VERSION = 2;
const STORE_NAME = "uploads";
const SUBTITLE_CACHE_STORE = "subtitle_cache";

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

export type CachedSubtitleSource = "auto-ai" | "youtube" | "upload";

export interface CachedChoukaiSubtitleRecord {
  cacheKey: string;
  kind: "local" | "youtube";
  label: string;
  videoId?: string;
  fileName?: string;
  fileSize?: number;
  jpSubName: string;
  jpSrt: string;
  jpCues: ParsedSubtitleCue[];
  trSubName: string | null;
  trSrt: string | null;
  durationSec?: number;
  offsetMs?: number;
  lastTime?: number;
  trimmed?: boolean;
  source: CachedSubtitleSource;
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
      if (!db.objectStoreNames.contains(SUBTITLE_CACHE_STORE)) {
        db.createObjectStore(SUBTITLE_CACHE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error || new Error("Could not open Choukai storage."));
  });
}

async function idbGet<T>(key: string, storeName = STORE_NAME): Promise<T | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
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

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => {
        resolve(Array.isArray(req.result) ? (req.result as T[]) : []);
      };
      req.onerror = () => reject(req.error || new Error("Failed to list items."));
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
      tx.onabort = () => db.close();
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

async function idbSet<T>(key: string, value: T, storeName = STORE_NAME): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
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

async function idbDelete(key: string, storeName = STORE_NAME): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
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

export function getYouTubeCacheKey(videoId: string): string {
  return `yt:${String(videoId || "").trim()}`;
}

export async function computeChoukaiMediaCacheKey(
  blob: Blob,
  name?: string | null
): Promise<string> {
  const size = Number.isFinite(blob?.size) ? blob.size : 0;
  const normalizedName = String(name || "").trim().toLowerCase();
  try {
    if (typeof crypto !== "undefined" && crypto.subtle && typeof blob.slice === "function") {
      const SAMPLE_BYTES = 64 * 1024;
      const chunks: ArrayBuffer[] = [];
      if (size <= SAMPLE_BYTES * 3) {
        chunks.push(await blob.arrayBuffer());
      } else {
        const midStart = Math.max(0, Math.floor(size / 2 - SAMPLE_BYTES / 2));
        const endStart = Math.max(0, size - SAMPLE_BYTES);
        chunks.push(
          await blob.slice(0, SAMPLE_BYTES).arrayBuffer(),
          await blob.slice(midStart, midStart + SAMPLE_BYTES).arrayBuffer(),
          await blob.slice(endStart, size).arrayBuffer()
        );
      }
      const sizeBytes = new TextEncoder().encode(`size:${size}|`);
      const totalLen =
        sizeBytes.byteLength + chunks.reduce((acc, buf) => acc + buf.byteLength, 0);
      const combined = new Uint8Array(totalLen);
      let offset = 0;
      combined.set(sizeBytes, offset);
      offset += sizeBytes.byteLength;
      for (const buf of chunks) {
        combined.set(new Uint8Array(buf), offset);
        offset += buf.byteLength;
      }
      const digest = await crypto.subtle.digest("SHA-256", combined);
      const hex = Array.from(new Uint8Array(digest))
        .slice(0, 12)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      return `local:${size}:${hex}`;
    }
  } catch {
    // Fall back to metadata key if Web Crypto or slice fails
  }
  return `local-meta:${normalizedName}:${size}`;
}

export async function getCachedChoukaiSubtitles(
  cacheKey: string
): Promise<CachedChoukaiSubtitleRecord | null> {
  if (!cacheKey) return null;
  try {
    const rec = await idbGet<CachedChoukaiSubtitleRecord>(cacheKey, SUBTITLE_CACHE_STORE);
    if (!rec || !Array.isArray(rec.jpCues) || !rec.jpCues.length) return null;
    return rec;
  } catch {
    return null;
  }
}

export async function saveCachedChoukaiSubtitles(
  record: Omit<CachedChoukaiSubtitleRecord, "updatedAt">
): Promise<CachedChoukaiSubtitleRecord> {
  const fullRecord: CachedChoukaiSubtitleRecord = {
    ...record,
    updatedAt: Date.now(),
  };
  await idbSet(record.cacheKey, fullRecord, SUBTITLE_CACHE_STORE);
  return fullRecord;
}

export async function listCachedChoukaiSubtitles(): Promise<CachedChoukaiSubtitleRecord[]> {
  try {
    const list = await idbGetAll<CachedChoukaiSubtitleRecord>(SUBTITLE_CACHE_STORE);
    return list
      .filter((r) => r && r.cacheKey && Array.isArray(r.jpCues) && r.jpCues.length > 0)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

export async function deleteCachedChoukaiSubtitles(cacheKey: string): Promise<void> {
  if (!cacheKey) return;
  await idbDelete(cacheKey, SUBTITLE_CACHE_STORE);
}

export async function renameCachedChoukaiSubtitles(
  cacheKey: string,
  newLabel: string
): Promise<CachedChoukaiSubtitleRecord | null> {
  const cleaned = String(newLabel || "").trim().slice(0, 140);
  if (!cacheKey || !cleaned) return null;
  const existing = await idbGet<CachedChoukaiSubtitleRecord>(cacheKey, SUBTITLE_CACHE_STORE);
  if (!existing) return null;
  const updated: CachedChoukaiSubtitleRecord = {
    ...existing,
    label: cleaned,
  };
  await idbSet(cacheKey, updated, SUBTITLE_CACHE_STORE);
  return updated;
}

export async function findCachedChoukaiSubtitlesByMeta(
  fileName: string,
  fileSize: number
): Promise<CachedChoukaiSubtitleRecord | null> {
  const cleanName = String(fileName || "").trim().toLowerCase();
  if (!cleanName && !fileSize) return null;
  try {
    const all = await listCachedChoukaiSubtitles();
    const match = all.find((r) => {
      if (r.kind !== "local") return false;
      const rName = String(r.fileName || r.label || "").trim().toLowerCase();
      const sameSize = fileSize > 0 && Number(r.fileSize || 0) === fileSize;
      const sameName = Boolean(cleanName && rName === cleanName);
      return sameSize && sameName;
    });
    return match || null;
  } catch {
    return null;
  }
}

export async function updateCachedChoukaiSubtitleMeta(
  cacheKey: string,
  patch: Partial<Pick<CachedChoukaiSubtitleRecord, "offsetMs" | "lastTime" | "durationSec">>
): Promise<CachedChoukaiSubtitleRecord | null> {
  if (!cacheKey) return null;
  try {
    const existing = await idbGet<CachedChoukaiSubtitleRecord>(cacheKey, SUBTITLE_CACHE_STORE);
    if (!existing) return null;
    const updated: CachedChoukaiSubtitleRecord = {
      ...existing,
      ...patch,
    };
    await idbSet(cacheKey, updated, SUBTITLE_CACHE_STORE);
    return updated;
  } catch {
    return null;
  }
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
