import type { AnkiMediaItem } from "../types/anki";

const DB_NAME = "nihongo_anki_media_idb_v1";
const STORE_NAME = "media_blobs";

const objectUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open IDB"));
  });
}

export async function saveMediaBlobsToIdb(
  entries: Array<{ name: string; blob: Blob }>
): Promise<void> {
  if (entries.length === 0) return;
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    for (const entry of entries) {
      store.put(entry.blob, entry.name);
      const cached = objectUrlCache.get(entry.name);
      if (cached) {
        URL.revokeObjectURL(cached);
        objectUrlCache.delete(entry.name);
      }
    }
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error("IDB write error"));
    };
  });
}

export async function getMediaBlobFromIdb(name: string): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(name);
      req.onsuccess = () => {
        db.close();
        resolve(req.result instanceof Blob ? req.result : null);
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

export async function getMediaObjectUrlFromIdb(
  name: string
): Promise<string | null> {
  const existing = objectUrlCache.get(name);
  if (existing) return existing;
  const blob = await getMediaBlobFromIdb(name);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(name, url);
  return url;
}

export async function clearAllIdbMedia(): Promise<void> {
  for (const url of objectUrlCache.values()) {
    URL.revokeObjectURL(url);
  }
  objectUrlCache.clear();
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore IDB clear failures
  }
}

export async function resolveAnkiMediaUrl(
  filename: string,
  mediaLibrary: AnkiMediaItem[]
): Promise<string | null> {
  const clean = filename.trim();
  if (!clean) return null;
  if (
    clean.startsWith("data:") ||
    clean.startsWith("blob:") ||
    clean.startsWith("https://") ||
    clean.startsWith("http://")
  ) {
    return clean;
  }
  const found = mediaLibrary.find((m) => m.name === clean);
  if (found?.dataUrl) {
    return found.dataUrl;
  }
  return getMediaObjectUrlFromIdb(clean);
}

let activeAudioEl: HTMLAudioElement | null = null;
let playbackSessionId = 0;

export function stopAnkiAudioPlayback(): void {
  playbackSessionId += 1;
  if (activeAudioEl) {
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
}

export async function playAnkiSoundFile(
  filename: string,
  mediaLibrary: AnkiMediaItem[]
): Promise<boolean> {
  const url = await resolveAnkiMediaUrl(filename, mediaLibrary);
  if (!url) return false;
  try {
    stopAnkiAudioPlayback();
    const audio = new Audio(url);
    activeAudioEl = audio;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

export async function playAnkiSoundFileAndWait(
  filename: string,
  mediaLibrary: AnkiMediaItem[]
): Promise<boolean> {
  const url = await resolveAnkiMediaUrl(filename, mediaLibrary);
  if (!url) return false;
  try {
    stopAnkiAudioPlayback();
    const session = playbackSessionId;
    const audio = new Audio(url);
    activeAudioEl = audio;
    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (activeAudioEl === audio) activeAudioEl = null;
        resolve(ok);
      };
      audio.onended = () => done(true);
      audio.onerror = () => done(false);
      audio
        .play()
        .then(() => {
          if (playbackSessionId !== session) {
            audio.pause();
            done(false);
          }
        })
        .catch(() => done(false));
    });
  } catch {
    return false;
  }
}
