import type { AnkiStore } from "../types/anki";

const STORE_DB_NAME = "nihongo_anki_store_idb_v1";
const STORE_OBJECT_STORE = "anki_store_state";
const STORE_KEY = "primary_store";

function openStoreDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(STORE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_OBJECT_STORE)) {
        db.createObjectStore(STORE_OBJECT_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open Anki store IDB"));
  });
}

export async function saveAnkiStoreToIdb(store: AnkiStore): Promise<void> {
  try {
    const db = await openStoreDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OBJECT_STORE, "readwrite");
      tx.objectStore(STORE_OBJECT_STORE).put(store, STORE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error("Failed to write Anki store to IDB"));
      };
    });
  } catch {
    // Ignore IDB write failure in restricted contexts
  }
}

export async function loadAnkiStoreFromIdb(): Promise<AnkiStore | null> {
  try {
    const db = await openStoreDb();
    return await new Promise<AnkiStore | null>((resolve) => {
      const tx = db.transaction(STORE_OBJECT_STORE, "readonly");
      const req = tx.objectStore(STORE_OBJECT_STORE).get(STORE_KEY);
      req.onsuccess = () => {
        db.close();
        const val = req.result;
        if (val && typeof val === "object" && "dailyStats" in val) {
          resolve(val as AnkiStore);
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

export async function clearAnkiStoreFromIdb(): Promise<void> {
  try {
    const db = await openStoreDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_OBJECT_STORE, "readwrite");
      tx.objectStore(STORE_OBJECT_STORE).clear();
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
    // Ignore IDB clear failure
  }
}
