import type { AnkiStore } from "../types/anki";
import { loadAnkiStoreFromIdb, saveAnkiStoreToIdb } from "./ankiStoreIdb";
import { loadAnkiStore, normalizeAnkiStore, saveAnkiStore } from "./ankiStorage";

const WEB_BACKUP_DB_NAME = "nihongo_web_progress_idb_v1";
const WEB_BACKUP_STORE = "web_storage_snapshot";
const WEB_BACKUP_KEY = "primary_web_snapshot";

interface WebProgressIdbRecord {
  updatedAt: number;
  entries: Record<string, string>;
}

const EXCLUDED_KEYS = new Set([
  "nihongo_anki_srs_v1",
  "nihongo_anki_srs_idb_only_v1",
  "nihongo_online_word_cache_v1",
  "nihongo_online_kanji_cache_v1",
]);

const TRACKED_PREFIXES = [
  "nihongo_",
  "bunpou_",
  "ka_off_",
  "core2000_",
  "dokkai_",
];

export function isTrackedWebStorageKey(key: string): boolean {
  if (!key || EXCLUDED_KEYS.has(key)) return false;
  return TRACKED_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function openWebBackupDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(WEB_BACKUP_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(WEB_BACKUP_STORE)) {
        db.createObjectStore(WEB_BACKUP_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error || new Error("Failed to open web progress backup DB"));
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.storage &&
      typeof navigator.storage.persist === "function"
    ) {
      const already =
        typeof navigator.storage.persisted === "function"
          ? await navigator.storage.persisted()
          : false;
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported storage persistence API
  }
  return false;
}

export function collectWebLocalStorageSnapshot(): Record<string, string> {
  const entries: Record<string, string> = {};
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return entries;
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !isTrackedWebStorageKey(k)) continue;
      const v = localStorage.getItem(k);
      if (typeof v === "string") {
        entries[k] = v;
      }
    }
  } catch {
    // Ignore localStorage access errors
  }
  return entries;
}

async function readIdbSnapshot(): Promise<WebProgressIdbRecord | null> {
  try {
    const db = await openWebBackupDb();
    return await new Promise<WebProgressIdbRecord | null>((resolve) => {
      const tx = db.transaction(WEB_BACKUP_STORE, "readonly");
      const req = tx.objectStore(WEB_BACKUP_STORE).get(WEB_BACKUP_KEY);
      req.onsuccess = () => {
        db.close();
        const val = req.result;
        if (
          val &&
          typeof val === "object" &&
          "entries" in val &&
          val.entries &&
          typeof val.entries === "object"
        ) {
          resolve(val as WebProgressIdbRecord);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

async function writeIdbSnapshot(
  entries: Record<string, string>
): Promise<void> {
  if (Object.keys(entries).length === 0) return;
  try {
    const db = await openWebBackupDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(WEB_BACKUP_STORE, "readwrite");
      const record: WebProgressIdbRecord = {
        updatedAt: Date.now(),
        entries,
      };
      tx.objectStore(WEB_BACKUP_STORE).put(record, WEB_BACKUP_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error("Failed to write web progress backup"));
      };
    });
  } catch {
    // Ignore IDB errors in restricted contexts
  }
}

let hasHydratedMissingKeys = false;
let syncTimer: number | null = null;
let lastWrittenSignature = "";

function computeSnapshotSignature(entries: Record<string, string>): string {
  const keys = Object.keys(entries).sort();
  let sig = `${keys.length}|`;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = entries[k];
    sig += `${k}:${v.length}:${v.slice(0, 12)}:${v.slice(-12)};`;
  }
  return sig;
}

export async function flushProgressSnapshotToIdbNow(force = false): Promise<void> {
  if (!hasHydratedMissingKeys) return;
  const entries = collectWebLocalStorageSnapshot();
  const sig = computeSnapshotSignature(entries);
  if (!force && sig === lastWrittenSignature) return;
  lastWrittenSignature = sig;
  await writeIdbSnapshot(entries);
}

export function scheduleProgressIdbSync(): void {
  if (typeof window === "undefined") return;
  if (syncTimer !== null) {
    window.clearTimeout(syncTimer);
  }
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    void flushProgressSnapshotToIdbNow();
  }, 600);
}

export async function hydrateMissingLocalStorageFromIdb(): Promise<{
  recoveredCount: number;
  recoveredKeys: string[];
}> {
  const recoveredKeys: string[] = [];
  try {
    const snapshot = await readIdbSnapshot();
    if (snapshot?.entries) {
      for (const [key, value] of Object.entries(snapshot.entries)) {
        if (!isTrackedWebStorageKey(key) || typeof value !== "string") continue;
        try {
          if (localStorage.getItem(key) === null) {
            localStorage.setItem(key, value);
            recoveredKeys.push(key);
          }
        } catch {
          // Ignore individual key quota errors
        }
      }
    }
  } catch {
    // Ignore hydration error
  } finally {
    hasHydratedMissingKeys = true;
  }

  // Merge current live state back into IDB snapshot right after hydration
  await flushProgressSnapshotToIdbNow();

  if (recoveredKeys.length > 0 && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("nihongo-web-progress-restored"));
    window.dispatchEvent(new Event("storage"));
  }

  return {
    recoveredCount: recoveredKeys.length,
    recoveredKeys,
  };
}

export async function exportAnkiStoreForBackup(): Promise<AnkiStore> {
  const now = Date.now();
  try {
    const idbRaw = await loadAnkiStoreFromIdb();
    if (idbRaw) {
      return normalizeAnkiStore(idbRaw, now);
    }
  } catch {
    // Fallback to localStorage
  }
  return loadAnkiStore(now);
}

export async function restoreFullWebSnapshot(params: {
  webStorageSnapshot?: Record<string, unknown>;
  ankiStore?: unknown;
}): Promise<{ restoredKeysCount: number; restoredAnki: boolean }> {
  let restoredKeysCount = 0;
  let restoredAnki = false;

  if (
    params.webStorageSnapshot &&
    typeof params.webStorageSnapshot === "object"
  ) {
    for (const [key, rawVal] of Object.entries(params.webStorageSnapshot)) {
      if (!isTrackedWebStorageKey(key) || typeof rawVal !== "string") continue;
      try {
        localStorage.setItem(key, rawVal);
        restoredKeysCount += 1;
      } catch {
        // Ignore quota issue for single key
      }
    }
  }

  if (params.ankiStore && typeof params.ankiStore === "object") {
    const normalized = normalizeAnkiStore(
      params.ankiStore as Partial<AnkiStore>,
      Date.now()
    );
    saveAnkiStore(normalized);
    await saveAnkiStoreToIdb(normalized);
    restoredAnki = true;
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("nihongo-anki-store-updated", { detail: normalized })
      );
    }
  }

  hasHydratedMissingKeys = true;
  await flushProgressSnapshotToIdbNow();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("nihongo-personal-dict-updated"));
    window.dispatchEvent(new CustomEvent("nihongo-web-progress-restored"));
    window.dispatchEvent(new Event("storage"));
  }

  return { restoredKeysCount, restoredAnki };
}
